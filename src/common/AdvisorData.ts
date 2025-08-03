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

import {AdvisorDataInt} from './AdvisorDataInt';
import {AdvisorDataStore} from './AdvisorDataStore';
import {BaseInfo} from './BaseInfo';
import {BaseInfoImp} from './BaseInfoImp';
import {
  ADVISOR_VERSION,
  DebugLevel,
  getTimestamp,
  log,
  makeToken,
} from './Common';
import {FetchError} from './FetchError';
import {PullInfo} from './PullInfo';
import {Review} from './Review';
import {ReviewExt, ReviewExtBase} from './ReviewExt';
import {ReviewExtImp} from './ReviewExtImp';
import {ReviewImp} from './ReviewImp';
import {ReviewLoc} from './ReviewLoc';
import {MatchType, ReviewLocImp} from './ReviewLocImp';
import {SchemaTransformInt} from './SchemaTransformInt';
import {System} from './System';

const LOCAL = true;

/** AdvisorData manages the data for an individual advisor, building an index
 * of their reviews which can be checked against the webpage result in question
 */
export class AdvisorData {
  // basic info for advisor
  private readonly baseInfo: BaseInfo;

  // used to match reviews against schema.org type keys and against site
  // requirements. Multiple reviews can match the same key. Say in one the site
  // is a requirement. In another, an article on that site for a specific
  // author could have a review (essentially a review of the author).
  private readonly index = new Map<string, number[]>();

  // supplemental index for keywords. This is used for user queries as opposed
  // to matching reviews to schema.org types and sites. Map keys are tokenized
  // keywords made with Common.makeToken()
  private readonly keywordIndex = new Map<string, number[]>();

  // supplemental index for anti-keywords. This is used for user queries as opposed
  // to matching reviews to schema.org types and sites. Map keys are tokenized
  // anti-keywords made with Common.makeToken()
  private readonly antiKeywordIndex = new Map<string, number[]>();

  // storage_user_data or storage_data. Note that this is time ordered during
  // the input process with the most recent review first.
  private readonly reviews: ReviewImp[] = [];

  // storage of transforms
  private readonly transforms: SchemaTransformInt[] = [];

  // how much used for storing this data
  private bytesInUse = 0;

  private readonly version = ADVISOR_VERSION;

  // accessors

  // key for this advisor
  id(): string {
    return this.baseInfo.id;
  }

  numReviews(): number {
    return this.reviews.length;
  }

  // get basic info for this advisor
  getBaseInfo(): BaseInfo {
    const baseInfo = new BaseInfoImp(this.baseInfo);
    baseInfo.nr = this.reviews.length;
    return baseInfo;
  }

  getTransforms(): SchemaTransformInt[] {
    return this.transforms;
  }

  setRating(rating: number) {
    this.baseInfo.r = rating;
  }

  setAutoSync(option: boolean) {
    this.baseInfo.autoSync = option;
  }

  setIsMine(option: boolean) {
    this.baseInfo.me = option;
  }

  getReviewList(): Review[] {
    return this.reviews;
  }

  getKeywordTokens(): string[] {
    return [...this.keywordIndex.keys()];
  }

  getAntiKeywordTokens(): string[] {
    return [...this.antiKeywordIndex.keys()];
  }

  // set the last error and update the check timestamp
  badUpdate(error: FetchError | null) {
    this.baseInfo.lastError = error ? error : undefined;
    this.baseInfo.checkTs = getTimestamp();
  }

  // set the last time the advisor was updated
  setLastUpdate(ts: number) {
    // do not clear the last error. Only on successful update of new data
    // should that be cleared.
    this.baseInfo.checkTs = ts;
  }

  // time of the most recent review
  lastReviewTimestamp(): number {
    if (this.reviews.length === 0) return 0;
    return this.reviews[0].dt;
  }

  // is an AdvisorDataInt well formed?
  static isOk(advisorData: AdvisorDataInt): boolean {
    // TODO lookout for conditions where we would not want to replace an
    // advisor, say due to an incomplete download
    return advisorData.baseInfo.id.length > 0;
  }

  // instantiate Advisor data
  constructor(advisorData: AdvisorDataStore) {
    this.baseInfo = new BaseInfoImp(advisorData.baseInfo);
    this.transforms = advisorData.transforms ?? [];
    log(
      'constructor AdvisorData transforms ' + JSON.stringify(this.transforms),
    );
    const reviews = advisorData.reviews ?? [];
    for (let i = 0; i < reviews.length; i++) {
      this.addReview(reviews[i]);
    }
  }

  // get a dev/debug summary of an advisor
  summary(): string {
    const facts = [];
    facts.push(JSON.stringify(this.baseInfo));
    facts.push('num_reviews: ' + this.reviews.length.toString());
    facts.push('num_transforms: ' + this.transforms.length.toString());
    facts.push('bytes: ' + this.bytesInUse.toString());
    return facts.join(', ');
  }

  // adds a review to the index
  private addReview(review: Review): boolean {
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    if (reviewImp.isUseless()) {
      log(
        `skipping useless review: ${JSON.stringify(review)}`,
        DebugLevel.DETAIL,
      );
      return false;
    }

    this.reviews.push(reviewImp);
    const slot = this.reviews.length - 1;

    // set up index
    const tokens = reviewImp.getTokens();
    for (const token of tokens) {
      if (!this.index.has(token)) {
        this.index.set(token, [slot]);
      } else {
        const current = this.index.get(token) ?? [];
        if (current && !current.includes(slot)) {
          current.push(slot);
        }
      }
    }
    // keywords in supplemental index
    for (const keyword of reviewImp.kw) {
      const token = makeToken(keyword);
      if (!this.keywordIndex.has(token)) {
        this.keywordIndex.set(token, [slot]);
      } else {
        const current = this.keywordIndex.get(token) ?? [];
        if (current && !current.includes(slot)) {
          current.push(slot);
        }
      }
      log(
        `adding keyword: ${keyword} with token: ${token} at slot: ${slot}`,
        DebugLevel.DEEP,
      );
    }
    // anti-keywords in supplemental index
    for (const akw of reviewImp.akw) {
      const token = makeToken(akw);
      if (!this.antiKeywordIndex.has(token)) {
        this.antiKeywordIndex.set(token, [slot]);
      } else {
        const current = this.antiKeywordIndex.get(token) ?? [];
        if (current && !current.includes(slot)) {
          current.push(slot);
        }
      }
    }

    log(
      'addReview advisor:' +
        this.id() +
        ' slot:' +
        slot.toString() +
        ' review:' +
        JSON.stringify(review),
      DebugLevel.DEEP,
    );
    return true;
  }

  // find how much space this is taking up
  async getBytesInUse(system: System) {
    this.bytesInUse = await system.bytesInUse(this.id(), LOCAL);
  }

  // last time the feed was updated
  lastFetch(): number {
    return this.baseInfo.ts ?? 0;
  }

  // gets the reviews - if any - for these keys
  // note that keys are expected to be well formatted hashes generated by
  // Common.makeToken()
  // with the same format used in building them in the reviews.
  // we pass in the same keys in orderKeys and sortedKeys.
  // orderedKeys indicates the preference of the schematransformation in checking
  // keys. SortedKeys are used to verify all the needed keys are present in the review.
  getReviews(
    orderedKeys: string[],
    sortedKeys: Set<string>,
  ): Map<string, ReviewExt> {
    // keep track of reviews returned. Only return by the first key found
    // to avoid repeatition
    const usedSlots = new Set<number>();
    // skip repeated input keys
    const usedKeys = new Set<string>();
    const usedClauses = new Set<string>();
    const reviews = new Map<string, ReviewExtImp>();
    for (let i = 0; i < orderedKeys.length; i++) {
      log(
        'getReviews: checking key: ' +
          orderedKeys[i] +
          ' at index: ' +
          i.toString(),
        DebugLevel.DETAIL,
      );
      const key = orderedKeys[i];
      if (usedKeys.has(key)) continue;
      usedKeys.add(key);
      if (this.index.has(key)) {
        const slots = this.index.get(key) ?? [];
        for (const slot of slots) {
          const clause = this.reviews[slot].matches(key, sortedKeys);
          if (clause !== null) {
            if (usedSlots.has(slot)) continue; // already returned this review
            usedSlots.add(slot);
            if (usedClauses.has(clause)) continue; // already found result for this clause
            usedClauses.add(clause);
            // index by clause to merge with reviews from other advisors
            log(
              'getReviews adding review: ' +
                JSON.stringify(this.reviews[slot]) +
                ' for clause: ' +
                clause +
                ' with sortKey: ' +
                i.toString(),
              DebugLevel.DETAIL,
            );
            reviews.set(
              clause,
              new ReviewExtImp(i, clause, this.reviews[slot], this.baseInfo),
            );
          }
        }
      }
    }
    return reviews;
  }

  // find matches for a query
  private findMatches(
    queryKeys: string[],
    pullInfo: PullInfo,
    useIndex: Map<string, number[]>,
    matches: Set<number>,
  ) {
    for (const key of queryKeys) {
      log(
        `AdvisorData ${this.id()}: findMatches: checking key: ${key}`,
        DebugLevel.DETAIL,
      );
      if (useIndex.has(key)) {
        const slots = useIndex.get(key) ?? [];
        for (const slot of slots) {
          if (slot >= pullInfo.startIndex) {
            log(
              `AdvisorData ${this.id()}: findMatches: taking key: ${key}`,
              DebugLevel.DETAIL,
            );
            matches.add(slot);
          }
        }
      }
    }
  }

  // make sure pullInfo is set up correctly
  checkPullInfo(pullInfo: PullInfo) {
    if (
      !pullInfo.exhausted &&
      pullInfo.startIndex < this.reviews.length &&
      (pullInfo.currentTime === null || pullInfo.currentTime === 0)
    ) {
      pullInfo.currentTime = this.reviews[pullInfo.startIndex].dt;
      log(
        `AdvisorData ${this.id()}: checkPullInfo: setting null currentTime to: ${pullInfo.currentTime}`,
        DebugLevel.DETAIL,
      );
    }
  }

  // pulls query results from the time ordered list of reviews
  // queryKeys are expected to be well formatted hashes generated by
  // Common.makeToken()
  // Note that the results are returned in a time ordered fashion, with the most
  // recent results first.
  pullResults(
    queryKeys: string[],
    reviewloc: ReviewLoc,
    rangeInMiles: number,
    pullInfo: PullInfo,
    userTokens: Map<string, number>,
    locTokens: Map<string, number>,
  ): ReviewExtBase[] {
    this.checkPullInfo(pullInfo);
    const results: ReviewExtBase[] = [];
    const matchType = ReviewLocImp.getMatchType(reviewloc);
    log(
      `AdvisorData ${this.id()}: pullResults: ${queryKeys.length} queryKeys, matchType: ${matchType}, rangeInMiles: ${rangeInMiles}. pullInfo: ${JSON.stringify(pullInfo)}, rloc: ${JSON.stringify(reviewloc)}`,
      DebugLevel.DETAIL,
    );

    let offset = 0;
    let slots: number[] = [];
    if (queryKeys.length === 0) {
      log(
        `AdvisorData ${this.id()}: considering all reviews`,
        DebugLevel.DETAIL,
      );
      slots = [...this.reviews.keys()];
      // skip those we have already seen
      offset = pullInfo.startIndex;
    } else {
      // find candidate matches (note that this also skips those we have already seen)
      const matches = new Set<number>();
      const antiMatches = new Set<number>();
      this.findMatches(queryKeys, pullInfo, this.index, matches);
      log(
        `AdvisorData ${this.id()}: found ${matches.size} matches`,
        DebugLevel.DETAIL,
      );
      this.findMatches(queryKeys, pullInfo, this.keywordIndex, matches);
      log(
        `AdvisorData ${this.id()}: found ${matches.size} matches after keyword check`,
        DebugLevel.DETAIL,
      );
      this.findMatches(queryKeys, pullInfo, this.antiKeywordIndex, antiMatches);
      antiMatches.forEach((slot) => {
        matches.delete(slot);
      });
      log(
        `AdvisorData ${this.id()}: found ${matches.size} matches after anti-keyword check`,
        DebugLevel.DETAIL,
      );
      slots = [...matches].sort((a, b) => a - b);
    }
    let numChecked = 0;
    let maxIndexChecked = 0;
    for (let i = offset; i < slots.length; i++) {
      log(
        `AdvisorData ${this.id()}: checking slot ${slots[i]} as ith: ${i}`,
        DebugLevel.DETAIL,
      );
      const useIndex = slots[i];
      maxIndexChecked = useIndex;
      numChecked++;
      // check the location (if one is set)
      if (
        useIndex < this.reviews.length &&
        (matchType === MatchType.NONE ||
          this.reviews[useIndex].matchesLocation(
            reviewloc,
            matchType,
            rangeInMiles,
          ))
      ) {
        const currentTimestamp = this.reviews[useIndex].dt;
        if (
          pullInfo.currentTime === 0 ||
          currentTimestamp > pullInfo.currentTime
        ) {
          // don't take results without timestamps or ones which are out of order
          // (could mean that the advisor updated since the last pull)
          log(
            `AdvisorData ${this.id()}: skipping slot ${useIndex} as ith: ${i}, since it is out of order: ${currentTimestamp} > ${pullInfo.currentTime}`,
            DebugLevel.DETAIL,
          );
          continue;
        }
        log(
          `AdvisorData ${this.id()}: taking slot ${useIndex} as ith: ${i}, numResults: ${results.length}`,
          DebugLevel.DETAIL,
        );
        const result: ReviewExtBase = {
          review: this.reviews[useIndex],
          baseInfo: this.baseInfo,
        };
        // the tokens from this result to add to the aggregated word cloud
        this.reviews[useIndex].getCloudTokens(userTokens, locTokens);
        results.push(result);
      }
      if (results.length >= pullInfo.numResults) {
        break;
      }
      if (numChecked >= pullInfo.maxEntries) {
        break;
      }
    }
    // update pullInfo to reflect current state of the search
    if (
      numChecked >= slots.length ||
      maxIndexChecked >= this.reviews.length - 1
    ) {
      pullInfo.exhausted = true;
      pullInfo.startIndex = this.reviews.length;
      pullInfo.currentTime = 0;
    } else {
      pullInfo.exhausted = false;
      pullInfo.startIndex = maxIndexChecked + 1;
      pullInfo.currentTime = this.reviews[pullInfo.startIndex].dt;
      if (pullInfo.currentTime === 0) {
        // could happen, but then this is essentially exhausted. Happens when ill-formed reviews are encountered.
        // Can also require a reload of the Advisor if the review sorting algo has changed
        pullInfo.exhausted = true;
        log(
          `AdvisorData ${this.id()}: pullResults: setting null currentTime to: ${pullInfo.currentTime} at slot: ${pullInfo.startIndex} for review: ${JSON.stringify(this.reviews[pullInfo.startIndex])}`,
          DebugLevel.MINOR,
        );
      }
    }
    return results;
  }
}
