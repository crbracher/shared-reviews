/**
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * @fileoverview Manages the AdvisorData, using AdvisorBuilders to construct and
 * delete them as needed.
 */

import {MinPriorityQueue, IGetCompareValue} from '@datastructures-js/priority-queue'
import {AdvisorData} from './AdvisorData';
import {AdvisorDataInt} from './AdvisorDataInt';
import {AdvisorDataStore} from './AdvisorDataStore';
import {AdvisorKeys} from './AdvisorKeys';
import {BaseInfo} from './BaseInfo';
import {DebugLevel, LOCAL, SYNCED, getTimestamp, log} from './Common';
import {FeedQuery} from './FeedQuery';
import {FetchError} from './FetchError';
import {httpFetchAdvisors, requestCheck} from './HttpFetcher';
import {PullInfo} from './PullInfo';
import {ReviewExtImp} from './ReviewExtImp';
import {ReviewSummary} from './ReviewSummary';
import {ReviewSummaryImp} from './ReviewSummaryImp';
import {HierarchyMaps, buildMaps} from './SchemaHierarchy';
import {SchemaTransformInt, cloneTransform} from './SchemaTransformInt';
import {getDefaultTransforms} from './SchemaTransformIntDefaults';
import {refreshSheet} from '../common/SheetRefresh';
import {System} from './System';

/**
 * whether to match settings when updating an advisor
 */
export const DO_MATCH_SETTINGS = true;

/**
 * whether to match settings when updating an advisor
 */
export const DO_NOT_MATCH_SETTINGS = false;

/**
 * Container class for the advisors added by the user.
 * Aggregates calls for getting reviews and keyword alternatives.
 */
export class AdvisorMgr {
  // the advisors being managed
  private readonly advisors = new Map<string, AdvisorData>();

  // transforms for schema.org types
  private readonly transforms = new Map<string, SchemaTransformInt>();

  // hierarchy maps for schema.org types
  private readonly hierarchyMaps: HierarchyMaps;

  // keys for storage
  private static readonly activeAdvisorsKeys = '_aak';

  // system being used by this AdvisorMgr. Passed to other classes
  // note, must call init before using the AdvisorMgr or will not be
  // synced with storage
  constructor(private readonly system: System) {
    this.setDefaultTransforms();

    // get the schema hierarchy maps
    this.hierarchyMaps = buildMaps();
  }

  // use this to initialize the AdvisorMgr (required)
  async init(): Promise<boolean> {
    return this.loadAdvisors();
  }

  // provide a set of default transforms to make the extension functional
  setDefaultTransforms() {
    const transforms = getDefaultTransforms();
    for (const transform of transforms) {
      this.transforms.set(transform.type, transform);
    }
  }

  // load all the advisors. Done once upon start up
  private async loadAdvisors(): Promise<boolean> {
    log('loading advisors', DebugLevel.INFO);
    const advisorKeys = await this.getAdvisorKeys();

    log(
      'initializing with advisors: ' + JSON.stringify(advisorKeys),
      DebugLevel.INFO,
    );
    if (advisorKeys instanceof AdvisorKeys) {
      log('advisorKeys is an AdvisorKeys', DebugLevel.INFO);
    } else {
      log('advisorKeys is not an AdvisorKeys', DebugLevel.INFO);
    }
    const keys = advisorKeys.getKeys();
    for (const key of keys) {
      const advisorStored = await this.fetchAdvisorData(key);
      if (advisorStored !== null) {
        const numReviews = advisorStored.reviews.length;
        const numTransforms =
          advisorStored.transforms !== undefined &&
          advisorStored.transforms !== null
            ? advisorStored.transforms.length
            : 0;
        log(
          `initializing advisor: ${JSON.stringify(advisorStored.baseInfo)} with ${numReviews} reviews and ${numTransforms} transforms`,
          DebugLevel.INFO,
        );
        const advisor = new AdvisorData(advisorStored);
        this.advisors.set(advisor.getBaseInfo().id, advisor);
      } else {
        log('initializing failed load of advisor: ' + key, DebugLevel.INFO);
      }
    }
    this.checkAllTransforms();
    return true;
  }

  private async storeAdvisorKeys() {
    const keys = new AdvisorKeys();
    for (const [key] of this.advisors.entries()) {
      keys.addKey(key);
    }
    const storedKeys = await this.system.store(
      AdvisorMgr.activeAdvisorsKeys,
      keys,
      SYNCED,
    );
    if (!storedKeys.stored) {
      log(
        `failed on storeAdvisorKeys with error ${storedKeys.error}`,
        DebugLevel.ERROR,
      );
    }
  }

  // gets the list of active keys
  private async getAdvisorKeys(): Promise<AdvisorKeys> {
    const result = await this.system.fetch(
      AdvisorMgr.activeAdvisorsKeys,
      SYNCED,
    );

    if (result.error === '' && typeof result.value === 'object') {
      log(`getAdvisorKeys found: ${JSON.stringify(result)}`, DebugLevel.INFO);
      let advisorKeys = new AdvisorKeys();
      if (result.value !== null) {
        advisorKeys = AdvisorKeys.fromSerialized(result.value);
      }
      if (advisorKeys instanceof AdvisorKeys) {
        log(
          `advisorKeys is an AdvisorKeys in getAdvisorKeys: ${JSON.stringify(
            advisorKeys,
          )}`,
          DebugLevel.INFO,
        );
      } else {
        log(
          'advisorKeys is not an AdvisorKeys in getAdvisorKeys',
          DebugLevel.INFO,
        );
      }
      return advisorKeys;
    }
    log(
      `getAdvisorKeys found: ${JSON.stringify(result)}, but wrong type`,
      DebugLevel.INFO,
    );
    if (result.error !== '') {
      console.log('error reading active advisor keys: ' + result.error);
    }
    return new AdvisorKeys();
  }

  // pulls the state of an advisor out of the system
  private async fetchAdvisorData(
    key: string,
  ): Promise<AdvisorDataStore | null> {
    let retVal: AdvisorDataStore | null = null;
    const advisorFetch = await this.system.fetch(key, LOCAL);
    if (advisorFetch.error === '' && typeof advisorFetch.value === 'object') {
      retVal = advisorFetch.value as AdvisorDataStore;
      try {
        const age = (new Date().getTime() - (retVal.baseInfo.ts ?? 0)) / 1000;
        log(
          'pulling advisor data: ' +
            key +
            ' age: ' +
            age.toString() +
            ' seconds',
          DebugLevel.INFO,
        );
      } catch (e: unknown) {
        retVal = null;
        if (e instanceof Error) {
          log(
            'failed to get age of advisor data: "' + key + '" ' + e.message,
            DebugLevel.ERROR,
          );
        } else {
          log(
            'failed to get age of advisor data: "' +
              key +
              '" ' +
              JSON.stringify(e),
            DebugLevel.ERROR,
          );
        }
      }
    } else {
      console.log(
        `failed on advisor pull for advisor ${key}: error: ${
          advisorFetch.error
        }, got: ${JSON.stringify(advisorFetch.value)}`,
      );
    }
    return retVal;
  }

  // returns the system, which sets the system most everywhere
  getSystem(): System {
    return this.system;
  }

  // list advisor ids
  listAdvisorIds(): string[] {
    const advisorIds: string[] = [];
    for (const [advisorId] of this.advisors.entries()) {
      advisorIds.push(advisorId);
    }
    return advisorIds;
  }

  // list advisors
  listAdvisors(): AdvisorDataStore[] {
    const advisors: AdvisorDataStore[] = [];
    for (const [, advisor] of this.advisors.entries()) {
      advisors.push(new AdvisorDataStore(advisor));
    }
    return advisors;
  }

  // get specific schema transforms
  getSchemaTransforms(types: string[]): SchemaTransformInt[] {
    const transformList: SchemaTransformInt[] = [];
    for (const type of types) {
      if (this.transforms.has(type)) {
        const transform = this.transforms.get(type) as SchemaTransformInt;
        if (transform) {
          transformList.push(transform);
        }
      } else {
        // look down the hierarchy for a match
        const derivedTypes = this.getBaseTransform(type);
        if (derivedTypes) {
          transformList.push(derivedTypes);
        }
      }
    }
    return transformList;
  }

  // look down the first level of the hierarchy for a match
  private getBaseTransform(requestedType: string): SchemaTransformInt | null {
    // look down the hierarchy for a match
    const derivedTypes = this.hierarchyMaps.reverseMap.get(requestedType) ?? [];
    for (const derivedType of derivedTypes) {
      if (this.transforms.has(derivedType)) {
        const transform = this.transforms.get(
          derivedType,
        ) as SchemaTransformInt;
        if (transform) {
          return cloneTransform(transform, requestedType);
        }
      }
    }
    return this.getDeeperBaseTransform(derivedTypes, requestedType);
  }

  // descend evenly down the hierarchy for a match
  private getDeeperBaseTransform(
    types: string[],
    requestedType: string,
  ): SchemaTransformInt | null {
    const deeperTypes: string[] = [];
    for (const type of types) {
      const derivedTypes = this.hierarchyMaps.reverseMap.get(type) ?? [];
      for (const derivedType of derivedTypes) {
        if (!deeperTypes.includes(derivedType)) {
          deeperTypes.push(derivedType);
        }
      }
    }
    for (const type of deeperTypes) {
      const transform = this.transforms.get(type) as SchemaTransformInt;
      if (transform) {
        return cloneTransform(transform, requestedType);
      }
    }
    if (deeperTypes.length) {
      return this.getDeeperBaseTransform(deeperTypes, requestedType);
    }
    return null;
  }

  // list schema transforms
  listSchemaTransforms(): SchemaTransformInt[] {
    const transformList: SchemaTransformInt[] = [];
    for (const [, transform] of this.transforms.entries()) {
      transformList.push(transform);
    }
    return transformList;
  }

  // do we have this advisor?
  hasAdvisor(advisorId: string): boolean {
    return this.advisors.has(advisorId);
  }

  // list baseInfos
  listBaseInfos(): BaseInfo[] {
    const baseInfos: BaseInfo[] = [];
    for (const [, advisor] of this.advisors.entries()) {
      baseInfos.push(advisor.getBaseInfo());
    }
    return baseInfos;
  }

  // get advisor
  getAdvisor(advisorId: string): AdvisorDataInt | null {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        const advisorDataInt: AdvisorDataInt = {
          baseInfo: advisor.getBaseInfo(),
          reviews: advisor.getReviewList(),
          transforms: advisor.getTransforms(),
        };
        return advisorDataInt;
      }
    }
    return null;
  }

  // gets the base info for an advisor
  getBaseInfo(advisorId: string): BaseInfo | null {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        return advisor.getBaseInfo();
      }
    }
    return null;
  }

  // pull out the BaseInfos for the advisors that are owned by the user
  getOwnedAdvisors(): BaseInfo[] {
    const baseInfos: BaseInfo[] = [];
    for (const [, advisor] of this.advisors.entries()) {
      if (advisor.getBaseInfo().me) {
        baseInfos.push(advisor.getBaseInfo());
      }
    }
    return baseInfos;
  }

  // make certain configurable settings match what the user set
  // called when we successfully fetch an advisor
  // Needs to match copied fields in BaseInfoImp.wipeNonExternalFields
  private matchSettings(advisorData: AdvisorDataInt, advisor: AdvisorData) {
    advisorData.baseInfo.checkTs = getTimestamp();
    // last good ts is the same as check ts since we have a good update
    advisorData.baseInfo.lastGoodTs = advisorData.baseInfo.checkTs;
    advisorData.baseInfo.lastError = undefined;
    advisorData.baseInfo.autoSync = advisor.getBaseInfo().autoSync ?? false;
    advisorData.baseInfo.r = advisor.getBaseInfo().r ?? 0;
    advisorData.baseInfo.me = advisor.getBaseInfo().me ?? false;
  }

  // update advisor sync setting
  async updateAdvisorSync(
    advisorId: string,
    option: boolean,
  ): Promise<boolean> {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        // update in memory
        advisor.setAutoSync(option);
        const dataStore = new AdvisorDataStore(advisor);
        const updated = await this.upsertAdvisor(
          dataStore,
          DO_NOT_MATCH_SETTINGS,
        );
        if (!updated) {
          log('failed to update advisor rating', DebugLevel.ERROR);
        }
        return updated;
      }
    }
    return false;
  }

  // update advisor isMine setting
  async updateAdvisorIsMine(
    advisorId: string,
    option: boolean,
  ): Promise<boolean> {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        // update in memory
        advisor.setIsMine(option);
        const dataStore = new AdvisorDataStore(advisor);
        const updated = await this.upsertAdvisor(
          dataStore,
          DO_NOT_MATCH_SETTINGS,
        );
        if (!updated) {
          log('failed to update advisor rating', DebugLevel.ERROR);
        }
        return updated;
      }
    }
    return false;
  }

  // update advisor rating
  async updateAdvisorRating(
    advisorId: string,
    rating: number,
  ): Promise<boolean> {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        // update in memory
        advisor.setRating(rating);
        const dataStore = new AdvisorDataStore(advisor);
        const updated = await this.upsertAdvisor(
          dataStore,
          DO_NOT_MATCH_SETTINGS,
        );
        if (!updated) {
          log('failed to update advisor rating', DebugLevel.ERROR);
        }
        return updated;
      }
    }
    return false;
  }

  // only updates the error in the surface layer. Does not persist it. Another
  // pull will update the error again.
  setFetchError(advisorId: string, fetchError: FetchError) {
    if (this.advisors.has(advisorId)) {
      const advisor = this.advisors.get(advisorId) as AdvisorData;
      if (advisor) {
        advisor.badUpdate(fetchError);
      }
    }
  }

  // refreshes an advisor
  // returns true if successful
  async refreshAdvisor(advisorId: string): Promise<boolean | FetchError> {
    if (this.advisors.has(advisorId)) {
      // check to see if we should directly refresh the sheet
      {
        const advisor = this.advisors.get(advisorId) as AdvisorData;
        if (advisor && advisor.getBaseInfo().me === true) {
          const response = await refreshSheet(advisorId);
          if (response.completed) {
            // TODO get returned JSON time to check against what we refresh to
            // make sure we have the latest version locally and that our latest changes
            // are visible to others via requestCheck
            await requestCheck(advisorId);
          } else if (response.noPermission) {
            // TODO check other problematic conditions
            return {
                    code: 403,
                    message: "No permission on sheet",
                    status: "No access to sheet",
                   };
          }
        }
      }
      const timeoutInMin = 2;
      const response = await httpFetchAdvisors(
        [advisorId],
        this,
        timeoutInMin,
      );
      if (response === false) {
        // refresh not needed or failed, check for errors
        const advisor = this.advisors.get(advisorId) as AdvisorData;
        if (advisor.getBaseInfo().lastError !== undefined) {
          return advisor.getBaseInfo().lastError as FetchError;
        }
        return false;
      }
      return true;
    }
    return false;
  }

  // deletes an advisor
  // returns true if advisor was found
  async deleteAdvisor(advisorId: string): Promise<boolean> {
    if (this.advisors.has(advisorId)) {
      let dropped = await this.system.drop(advisorId, LOCAL);
      if (dropped.error !== '') {
        log(
          advisorId + ' failed to drop local advisor data: ' + dropped.error,
          DebugLevel.ERROR,
        );
      }
      dropped = await this.system.drop(advisorId, SYNCED);
      if (dropped.error !== '') {
        log(
          advisorId + ' failed to drop local advisor data: ' + dropped.error,
          DebugLevel.ERROR,
        );
      }
      this.advisors.delete(advisorId);
      this.checkAllTransforms();

      // update active keys
      await this.storeAdvisorKeys();

      return true;
    }
    return false;
  }

  // upserts an advisor.
  // returns true if successful
  // If doMatchSettings is true, then the settings in the advisor will be
  // matched to the user settings previously set (used on refresh).
  async upsertAdvisor(
    advData: AdvisorDataInt,
    doMatchSettings: boolean,
  ): Promise<boolean> {
    if (AdvisorData.isOk(advData)) {
      if (doMatchSettings) {
        const advisor = this.advisors.get(advData.baseInfo.id) as AdvisorData;
        if (advisor) {
          this.matchSettings(advData, advisor);
        }
      }
      try {
        const advisor = new AdvisorDataStore();
        advisor.assignInt(advData);
        // sync base info of advisor. Other browsers will get synced
        // and load their own local copies of the advisor reviews
        const stored = await this.system.store(
          advisor.baseInfo.id,
          advisor.baseInfo,
          SYNCED,
        );
        if (!stored.stored) {
          const error =
            'failed on syncing baseInfo upsert for advisor ' +
            advData.baseInfo.id +
            ' ' +
            stored.error;
          log(error, DebugLevel.ERROR);
          return false;
        }
        // store advisor reviews locally
        const storedAll = await this.system.store(
          advisor.baseInfo.id,
          advisor,
          LOCAL,
        );
        if (!storedAll.stored) {
          const error =
            'failed on syncing reviews upsert for advisor ' +
            advisor.baseInfo.id +
            ' ' +
            storedAll.error;
          log(error, DebugLevel.ERROR);
          return false;
        }

        // pull the data from storage for consistency
        const advisorData = await this.fetchAdvisorData(advisor.baseInfo.id);
        if (advisorData !== null) {
          this.advisors.set(
            advisorData.baseInfo.id,
            new AdvisorData(advisorData),
          );
          // have to check all transforms since we may have upserted an existing
          // advisor with a reduced rating
          this.checkAllTransforms();
          // update active keys
          await this.storeAdvisorKeys();

          return true;
        } else {
          const error =
            'failed on pulling upsert for advisor ' + advisor.baseInfo.id;
          log(error, DebugLevel.ERROR);
        }
      } catch (e: unknown) {
        let error = 'failed on upsert for advisor ' + advData.baseInfo.id;
        if (e instanceof Error) {
          error += ' ' + e.message;
        }
        log(error, DebugLevel.ERROR);
      }
    }
    return false;
  }

  static isBetterTransform(
    transform: SchemaTransformInt,
    current: SchemaTransformInt,
  ): boolean {
    if ((transform.rating ?? 0) > (current.rating ?? 0)) {
      return true;
    } else if ((transform.rating ?? 0) === (current.rating ?? 0)) {
      // just a tie-breaker. Having a higher advisor id not really important
      if ((transform.advisor ?? '') > (current.advisor ?? '')) {
        return true;
      }
    }
    return false;
  }

  checkTransforms(advisor: AdvisorData) {
    const transforms: SchemaTransformInt[] = advisor.getTransforms() ?? [];
    if (transforms.length > 0) {
      log(
        `found ${transforms.length} transforms for advisor ${advisor.getBaseInfo().id}`,
        DebugLevel.DETAIL,
      );
      for (const transform of transforms) {
        const transformCopy = {...transform};
        transformCopy.advisor = advisor.getBaseInfo().id;
        transformCopy.rating = advisor.getBaseInfo().r;
        log(`transform: ${JSON.stringify(transformCopy)}`, DebugLevel.DETAIL);
        if (this.transforms.has(transform.type)) {
          const current = this.transforms.get(transform.type);
          if (
            current !== undefined &&
            AdvisorMgr.isBetterTransform(transformCopy, current)
          ) {
            this.transforms.set(transform.type, transform);
            log(
              `taking better transform: ${JSON.stringify(transformCopy)}`,
              DebugLevel.DETAIL,
            );
          } else {
            this.transforms.set(transform.type, transform);
            log(
              `taking transform: ${JSON.stringify(transformCopy)}`,
              DebugLevel.DETAIL,
            );
          }
        } else {
          this.transforms.set(transform.type, transform);
          log(
            `taking transform: ${JSON.stringify(transformCopy)}`,
            DebugLevel.DETAIL,
          );
        }
      }
    }
  }

  checkAllTransforms() {
    this.transforms.clear();
    this.setDefaultTransforms();
    for (const [, advisor] of this.advisors.entries()) {
      this.checkTransforms(advisor);
    }
  }

  // gets the reviews from advisors
  // @param orderedKeys - list of tokens that match the keys in the advisor
  //                reviews. These match the keys in the schema.org types
  //                or the site and are used to match the reviews to the types.
  //                The order of the keys can dicate the context by which a
  //                review is returned. Once a review is matched to a key, the
  //                same review will not surface again. For example, a review
  //                with keys=["brand.name=shoeb1; sku=12345", "gtin=0900199222222"],
  //                will return in context: "brand.name=shoeb1; sku=12345" if the
  //                orderedKeys are [makeToken("product.brand.name=shoeb1"),
  //                                 makeToken("product.sku=12345"),
  //                                 makeToken("product.gtin=0900199222222"]
  //                but will return in context: "gtin=0900199222222" if the
  //                orderedKeys are [makeToken("product.gtin=0900199222222",
  //                                 makeToken("product.brand.name=shoeb1"),
  //                                 makeToken("product.sku=12345")]
  // @return - list of ReviewSummary objects which contain the reviews for
  //            each advisor that matched the keys.
  getReviews(orderedKeys: string[]): ReviewSummary[] {
    const sortedKeys = new Set<string>(orderedKeys);
    const reviewSummaries = new Map<string, ReviewSummaryImp>();
    for (const [, advisor] of this.advisors.entries()) {
      const reviews = advisor.getReviews(orderedKeys, sortedKeys);
      for (const [clause, review] of reviews) {
        const comboKey = ReviewSummaryImp.getComboKey(
          review.review.type,
          review.clause,
        );
        if (reviewSummaries.has(comboKey)) {
          const reviewSummary = reviewSummaries.get(comboKey);
          if (reviewSummary) {
            log(
              `adding review to summary for ${comboKey} for advisor ${
                advisor.getBaseInfo().id
              }`,
              DebugLevel.DETAIL,
            );
            reviewSummary.add(review);
          } else {
            log(
              `failed to add review to summary for ${comboKey} for advisor ${
                advisor.getBaseInfo().id
              }`,
              DebugLevel.ERROR,
            );
          }
        } else {
          log(
            `creating new summary for ${comboKey} for advisor ${
              advisor.getBaseInfo().id
            }`,
            DebugLevel.DETAIL,
          );
          const summary = new ReviewSummaryImp(clause, review);
          reviewSummaries.set(comboKey, summary);
        }
      }
    }
    const sortedSummaries = [...reviewSummaries.values()].sort((s1, s2) => {
      if (s1.sortKey < s2.sortKey) {
        return -1;
      }
      if (s1.sortKey > s2.sortKey) {
        return 1;
      }
      return 0;
    });

    return sortedSummaries;
  }

  static FQ_NUM_RESULTS_DIVISOR = 10;
  static FQ_NUM_RESULTS_MAX = 10;
  static FQ_MAX_ENTRIES_DIVISOR = 5;
  static FQ_MAX_ENTRIES_MAX = 20;

  // Pull feed data from advisors. Note that the response contains the data
  // which is also the input for the next query if we are paging through the data
  pullFeedData(feedQuery: FeedQuery): FeedQuery {
    // if the first pass, fill in the pullInfos for each advisor.
    if (feedQuery.pullInfo.length === 0) {
      feedQuery.exhausted = false;
      if (feedQuery.pageSize <= 0) {
        feedQuery.pageSize = Math.max(feedQuery.numResults, 1);
      }
      const currentTime = Date.now();
      for (const advisor of this.advisors.values()) {
        const pullInfo: PullInfo = {
          id: advisor.getBaseInfo().id,
          numResults: Math.min(
            feedQuery.pageSize / AdvisorMgr.FQ_NUM_RESULTS_DIVISOR,
            AdvisorMgr.FQ_NUM_RESULTS_MAX,
          ),
          maxEntries: Math.min(
            feedQuery.pageSize / AdvisorMgr.FQ_MAX_ENTRIES_DIVISOR,
            AdvisorMgr.FQ_MAX_ENTRIES_MAX,
          ),
          startIndex: 0,
          currentTime: advisor.lastReviewTimestamp(),
          age: (currentTime - advisor.lastReviewTimestamp()),
          exhausted: false,
        };
        feedQuery.pullInfo.push(pullInfo);
      }
    } else {
      // check the pullInfos for each advisor
      for (const pullInfo of feedQuery.pullInfo) {
        const advisor = this.advisors.get(pullInfo.id);
        if (advisor === undefined) {
          // can't find the advisor, so mark it as exhausted
          log(
            `AdvisorMgr:pullFeedData: failed to find advisor ${pullInfo.id}`,
            DebugLevel.ERROR,
          );
          pullInfo.exhausted = true;
          continue;
        }
        advisor.checkPullInfo(pullInfo);
      }
    }
    // initialize priority queue of pullInfos
    const getPullTime: IGetCompareValue<PullInfo> = (pullInfo) => pullInfo.age;
    const currentTime = Date.now();
    const pQueue = new MinPriorityQueue<PullInfo>();
    for (const pullInfo of feedQuery.pullInfo) {
      if (!pullInfo.exhausted) {
        pullInfo.age = currentTime - pullInfo.currentTime;
        log(
          `AdvisorMgr:pullFeedData: enqueueing advisor ${pullInfo.id} with score ${pullInfo.age} and pull time: ${pullInfo.currentTime}`,
          DebugLevel.DETAIL,
        );
        pQueue.enqueue(pullInfo);
      }
    }

    // initialize the word cloud maps from past results (if any)
    const userTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(feedQuery.wordCloud)) {
      userTokens.set(token, count);
    }
    const locTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(feedQuery.locWordCloud)) {
      locTokens.set(token, count);
    }

    // Are we done?
    // Would mean that
    //   * we exhausted all the advisors
    //   * the numResults-th result is newer than anything left in the advisors.
    //     Which means that we have numResults results and the
    //     timestamp of the numResults-th result is newer than anything left
    //     in the advisors.
    feedQuery.exhausted = true;
    while (!pQueue.isEmpty()) {
      // get the best advisor to pull from
      const activePull = pQueue.dequeue();
      if (activePull === null || activePull.exhausted) {
        // shouldn't happen, but just in case
        continue;
      }
      // still have something
      feedQuery.exhausted = false;

      // check timestamp of the nth result (the target result). Might indicate
      // that we are done.
      let targetTimestamp = 0;
      if (
        feedQuery.results.length >= feedQuery.numResults &&
        feedQuery.results.length > 0
      ) {
        targetTimestamp = feedQuery.results[feedQuery.numResults - 1].review.dt;
      }
      // are we done?
      if (
        activePull.currentTime < targetTimestamp ||
        activePull.currentTime === 0
      ) {
        // our best pull candidate is older than the target timestamp for the nth result, so we are done
        // with this advisor and thus the query (since this was the advisor with the most recent results)
        break;
      }
      // mine the most promising advisor if not done
      const advisor = this.advisors.get(activePull.id);
      if (advisor === undefined) {
        // can't find the advisor, so mark it as exhausted
        activePull.exhausted = true;
        // maybe exhausted
        feedQuery.exhausted = pQueue.isEmpty();
        continue;
      }
      // pullInfo updated in this call to reflect the current state of the
      // advisor
      const results = advisor.pullResults(
        feedQuery.queryKeys,
        feedQuery.reviewloc,
        feedQuery.rangeInMiles,
        activePull,
        userTokens,
        locTokens,
      );

      // add this advisor back to the priority queue if it is not exhausted.
      if (!activePull.exhausted) {
        activePull.age = currentTime - activePull.currentTime;
        pQueue.enqueue(activePull);
      } else {
        // maybe exhausted
        feedQuery.exhausted = pQueue.isEmpty();
      }
      // Note that we might be adding on more results than we need. If so, we can
      // use them on the next pass
      // TODO might be able to avoid larger sort if just adding incrementally
      // to results
      feedQuery.results.push(...results);
      // sort from most recent to oldest
      feedQuery.results = feedQuery.results.sort(ReviewExtImp.compare);
    }
    for (const [token, count] of userTokens.entries()) {
      feedQuery.wordCloud[token] = count;
    }
    for (const [token, count] of locTokens.entries()) {
      feedQuery.locWordCloud[token] = count;
    }
    return feedQuery;
  }
}
