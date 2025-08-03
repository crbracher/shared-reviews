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
 * @fileoverview Implements interface for Review
 */

import {
  DebugLevel,
  copyBool,
  copyNum,
  copyUpTo,
  copyUpToArr,
  getSiteTokenPrefix,
  log,
  makeToken,
  normalizeKey,
  normalizeSchemaKey,
  normalizeUrl,
} from './Common';
import {
  MAX_DISPLAY_NAME_LEN,
  MAX_LONG_TEXT_LEN,
  MAX_MINI_TEXT,
  MAX_REVIEW_TITLE_LEN,
  MAX_TEXT_LEN,
  MAX_URL_LEN,
} from './Constants';
import {GeoCoordinates} from './GeoCoordinates';
import {Review} from './Review';
import {ReviewLoc} from './ReviewLoc';
import {MatchType, ReviewLocImp} from './ReviewLocImp';
import {Snippet, copySnippet} from './Snippet';

function mapUpsertCounter(
  map: Map<string, number>,
  key: string,
  value: number,
) {
  if (map.has(key)) {
    map.set(key, map.get(key)! + value);
  } else {
    map.set(key, value);
  }
}

/**
 * implements the Review and extends it to hash the values that correspond to
 * the conditions in its keys.
 */
export class ReviewImp implements Review {
  // these keys represent the clauses in the keys and sites variables below.
  // For example, for a Product with keys = ['brand.name=apple,google, sku=1234567890',
  //                                         'gtin=1234567890'],
  // we would add indexKeys with values:
  // [IndexKey(0, [makeToken(product.brand.name=apple), makeToken(product.sku=1234567890)]),
  //  IndexKey(0, [makeToken(product.brand.name=google),makeToken(product.sku=1234567890)]),
  //  IndexKey(1,[makeToken(product.gtin=1234567890)])]
  // the slot points back to the clause that generated the IndexKey which lets
  // us quickly find the clause that matches a given value.
  private indexTypeKeys: IndexKey[] = [];
  private indexSiteKeys: IndexKey[] = [];

  // this is only set on initial pull from advisors. Thereafter, the locs field
  // is set with the normalized ReviewLocImp objects.
  inputGeoCoords?: GeoCoordinates[];

  // optional snippets for this review
  snippet?: Snippet;

  // get all the tokens for indexing the review (used for AdvisorData)
  getTokens() {
    const tokens = new Set<string>();
    for (const indexKey of this.indexTypeKeys) {
      for (const key of indexKey.keys) {
        tokens.add(key);
      }
      for (const list of indexKey.lists) {
        for (const key of list) {
          tokens.add(key);
        }
      }
    }
    for (const indexKey of this.indexSiteKeys) {
      for (const key of indexKey.keys) {
        tokens.add(key);
      }
    }
    return [...tokens];
  }

  getTypeIndexKeys(): IndexKey[] {
    return this.indexTypeKeys;
  }
  getSiteIndexKeys(): IndexKey[] {
    return this.indexSiteKeys;
  }

  // an input clause could include many variants, e.g. "product.sku=1234567890, 1234567891".
  // if we match, we want to return a clause that only includes the variant that
  // matched.
  clauseReducers = new Map<string, Reducer>();

  // used for order reviews in the AdvisorMgr.getReviews() for feeds
  static compare(a: Review, b: Review): number {
    const aTimestamp = a.dt;
    const bTimestamp = b.dt;
    if (aTimestamp !== bTimestamp) {
      // return newest date first
      if (aTimestamp > bTimestamp) {
        return -1;
      } else {
        return 1;
      }
    }
    if (a.rating !== b.rating) {
      if (a.rating > b.rating) {
        return -1;
      } else {
        return 1;
      }
    }
    const aTitle = (a.title ?? '').toLowerCase();
    const bTitle = (b.title ?? '').toLowerCase();
    if (aTitle !== bTitle) {
      return aTitle.localeCompare(bTitle);
    }
    const aContent = (a.content ?? '').toLowerCase();
    const bContent = (b.content ?? '').toLowerCase();
    if (aContent !== bContent) {
      return aContent.localeCompare(bContent);
    }
    return 0;
  }

  constructor(
    public title = '', // title of review
    public content = '', // contents of review in mark-up
    public rating = 0.0, // rating, floating point number 0.0->5.0
    public dt = 0, // date-time for review
    public type = '', // schema.org type
    public keys: string[] = [], // keys from schema.org type that are matched
    public sites: string[] = [], // sites and sub-domains where the review applies
    public kw: string[] = [], // keywords that apply to review (to bridge to other items)
    public akw: string[] = [], // anti-keywords that apply
    public typesOnSite = false,
    public v = 'v2', // version this review is compatible with
    public locs: ReviewLocImp[] = [], // optional list of locations for which this review pertains.
  ) {
    this.normalize();
  }

  assign(review: Review) {
    log('ReviewImp assign: ' + JSON.stringify(review), DebugLevel.DETAIL);
    this.title = copyUpTo(review.title, MAX_REVIEW_TITLE_LEN);
    this.content = copyUpTo(review.content, MAX_LONG_TEXT_LEN);
    this.rating = copyNum(review.rating);
    this.dt = copyNum(review.dt);
    this.type = copyUpTo(review.type, MAX_TEXT_LEN);
    this.keys = copyUpToArr(review.keys, MAX_LONG_TEXT_LEN);
    this.sites = copyUpToArr(review.sites, MAX_URL_LEN);
    this.typesOnSite = copyBool(review.typesOnSite);
    this.kw = copyUpToArr(review.kw, MAX_DISPLAY_NAME_LEN);
    this.akw = copyUpToArr(review.akw, MAX_DISPLAY_NAME_LEN);
    this.v = copyUpTo(review.v, MAX_MINI_TEXT);
    for (const loc of review.locs ?? []) {
      this.locs.push(new ReviewLocImp(loc));
    }
    // note that inputGeoCoords is not set, so drops out. Only ReviewLocImp
    // objects are used internally
    for (const geoCoords of review.inputGeoCoords ?? []) {
      log(
        'ReviewImp assign: adding geoCoords: ' + JSON.stringify(geoCoords),
        DebugLevel.DETAIL,
      );
      const rLocImp = new ReviewLocImp();
      rLocImp.assign(geoCoords);
      this.locs.push(rLocImp);
    }
    if (review.snippet) {
      this.snippet = copySnippet(review.snippet);
    }
    this.normalize();
  }

  // if a review has no keys to match or no rating, it has no use
  isUseless() {
    const empty = this.keys.length === 0 && this.sites.length === 0;
    const noContent = this.rating === undefined;
    return empty || noContent;
  }

  // Keys are expected to be well formatted hashes generated by makeToken().
  // For schema tokens, the type is prefixed, so the token to match would be
  // 'product.brand.name=apple' for example.
  // For site tokens, the type is 'site', so the token to match would be
  // 'site=www.google.com' for example. Note that sites are not clauses, just
  // the site being listed.
  // @param keyReq this key must be present in the matched IndexKey. This idea
  //                is to allow the incoming set of keys to drive the order
  //                of multiple matching reviews consistently. So, for example,
  //                if we have an incoming set of keys with:
  //                ['product.sku.name=some_sku', 'product.gtin=some gtin'],
  //                we will return the sku match rather than the gtin match
  //                since that is what is passed in first.
  // @param keys the set of keys.
  // @output string if a match (string is the clause that describes the match),
  // null if no match
  matches(keyReq: string, keys: Set<string>): string | null {
    for (const indexKey of this.indexTypeKeys) {
      if (indexKey.matchesReq(keyReq, keys)) {
        // if slot is past the end of the keys, we have a type only clause
        // this is a bit tricky, but the keys lines up with the indexKeys and
        // wanted those to match those of the initial review.
        // Note that we return the title for the clause here since otherwise
        // the ReviewSummaries would all collapse into a single entry.
        // If the same entry is present in multiple reviews with different names,
        // that will be shown as multiple results.
        let clause = this.keys[indexKey.slot] ?? `${this.title}`;
        // for type clauses with multiple values, we may have a reducer to
        // reduce the clause to a single value. Note that this does not apply
        // to site clauses.
        if (indexKey.lists.length > 0) {
          const reducer =
            this.clauseReducers.get(clause) ?? new Reducer([], []);
          const replacement = indexKey.makeSpecific(keys, reducer.reducerLists);
          if (replacement.length > 0) {
            const blended = reducer.inflate(replacement);
            if (blended !== '') {
              clause = blended;
            }
          }
        }
        if (!this.typesOnSite) {
          return clause;
        } else {
          // must also match the site (note required key is already checked)
          for (const indexSiteKey of this.indexSiteKeys) {
            if (indexSiteKey.matches(keys)) {
              clause += '; ' + this.sites[indexSiteKey.slot];
              return clause;
            }
          }
        }
      }
    }
    for (const indexSiteKey of this.indexSiteKeys) {
      if (indexSiteKey.matchesReq(keyReq, keys)) {
        const clause = this.sites[indexSiteKey.slot];
        return clause;
      }
    }
    return null;
  }

  // get all userReadable tokens from the review
  getCloudTokens(
    userTokens: Map<string, number>,
    locTokens: Map<string, number>,
  ) {
    for (const loc of this.locs) {
      if (loc.countries !== null) {
        const prefix =
          (ReviewLocImp.LOC_PREFIX.get(MatchType.COUNTRY) ?? '') + '=';
        for (const country of loc.countries) {
          mapUpsertCounter(locTokens, prefix + country.trim(), 1);
        }
      }
      if (loc.regions !== null) {
        const prefix =
          (ReviewLocImp.LOC_PREFIX.get(MatchType.REGION) ?? '') + '=';
        for (const region of loc.regions) {
          mapUpsertCounter(locTokens, prefix + region.trim(), 1);
        }
      }
      if (loc.localities !== null) {
        const prefix =
          (ReviewLocImp.LOC_PREFIX.get(MatchType.LOCALITY) ?? '') + '=';
        for (const locality of loc.localities) {
          mapUpsertCounter(locTokens, prefix + locality.trim(), 1);
        }
      }
    }
    mapUpsertCounter(userTokens, 'type=' + this.type.toLowerCase(), 1);
    for (const key of this.keys) {
      const clauses = key.split(';');
      for (const clause of clauses) {
        mapUpsertCounter(userTokens, clause.trim(), 1);
      }
    }
    for (const site of this.sites) {
      mapUpsertCounter(userTokens, 'site=' + site.trim(), 1);
    }
    for (const kw of this.kw) {
      mapUpsertCounter(userTokens, kw, 1);
    }
  }

  // checks if a review matches a location
  matchesLocation(
    reviewloc: ReviewLoc,
    matchType: MatchType,
    rangeInMiles: number,
  ): boolean {
    for (const loc of this.locs) {
      if (loc.consistent(reviewloc, matchType, rangeInMiles)) {
        return true;
      }
    }
    return false;
  }

  // normalizes a review
  private normalize() {
    this.type = this.type.toLowerCase();
    if (this.keys && this.keys !== undefined) {
      this.keys = this.keys.map((key) => normalizeSchemaKey(key));
    }
    if (this.sites && this.sites !== undefined) {
      this.sites = this.sites.map((site) => normalizeUrl(site));
    }
    if (this.kw && this.kw !== undefined) {
      this.kw = this.kw.map((kw) => normalizeKey(kw)).sort();
    }
    if (this.akw && this.akw !== undefined) {
      this.akw = this.akw.map((akw) => normalizeKey(akw)).sort();
    }
    this.v = this.v.trim();

    this.computeIndexKeys();
  }

  // note that clauses don't have the type prefix though that is used for the
  // tokens. That is because for the user understandable clause the type is
  // already captured in the type variable, so repeating is redundant.
  // Should only be called by the AdvisorData as it indexes the reviews.
  private computeIndexKeys() {
    this.indexTypeKeys = [];
    this.indexSiteKeys = [];
    let slot = 0;

    for (const key of this.keys) {
      // we will create an IndexKey for each key in the ReviewImp
      const indexKey = new IndexKey(slot);
      // if the key has a clauses with multiple values, we will add a Reducer,
      // which will be used to reduce the clause to a specific value that
      // matches the incoming set of keys. For example, if we have a key
      // 'product.sku=1234567890, 1234567891', and the incoming set of keys
      // includes 'product.sku=1234567890', we will add a Reducer to reduce the
      // clause to 'product.sku=1234567890'.
      const reducerLists: ReducerList[] = [];
      const blendedClauses: string[] = [];
      slot++;
      const clauses = key.split(';');
      for (const clause of clauses) {
        const keyValues = clause.split('=', 2);
        if (keyValues.length !== 2) {
          log(
            'computeIndexKeys: skipping bad key: "' +
              key +
              '" in review: ' +
              this.title,
            DebugLevel.ERROR,
          );
          continue;
        }
        const keyName = normalizeKey(keyValues[0]);
        const values = keyValues[1].split(',');
        if (values.length === 1) {
          let tokenStr = keyName + '=' + normalizeKey(values[0]);
          blendedClauses.push(tokenStr); // set this since the value is specific (skip type)
          tokenStr = tokenStr; // but add type back for the token
          log(
            'ReviewImp computeIndexKeys: adding token: ' +
              tokenStr +
              ' at slot: ' +
              indexKey.slot.toString(),
            DebugLevel.DETAIL,
          );
          const token = makeToken(tokenStr);
          indexKey.keys.push(token);
        } else {
          const list = [];
          const subClauses = [];
          for (const value of values) {
            let tokenStr = keyName + '=' + normalizeKey(value);
            subClauses.push(tokenStr); // written clauses don't have the type for now
            tokenStr = tokenStr;
            log(
              'adding token: ' +
                tokenStr +
                ' at slot: ' +
                indexKey.slot.toString() +
                ' to list',
              DebugLevel.DETAIL,
            );
            const token = makeToken(tokenStr);
            list.push(token);
          }
          blendedClauses.push(''); // placeholder for the reducer. Filled with inflate
          indexKey.lists.push(list);
          reducerLists.push(new ReducerList(subClauses));
        }
      }
      if (indexKey.keys.length > 0) {
        this.indexTypeKeys.push(indexKey);
      }
      if (reducerLists.length > 0) {
        this.clauseReducers.set(key, new Reducer(reducerLists, blendedClauses));
      }
    }
    // go after lined up slots above
    if (this.type.length > 0) {
      // special case for type, we will add a token for the type itself
      const tokenStr = normalizeSchemaKey('type=' + this.type);
      const indexKey = new IndexKey(slot);
      const token = makeToken(tokenStr);
      indexKey.keys.push(token);
      this.indexTypeKeys.push(indexKey);
    }
    const siteTokenPrefix = getSiteTokenPrefix();
    slot = 0;
    for (const site of this.sites) {
      const indexKey = new IndexKey(slot);
      slot++;
      const tokenStr = siteTokenPrefix + normalizeUrl(site);
      log(
        'adding token: ' + tokenStr + ' at slot: ' + indexKey.slot.toString(),
        DebugLevel.DETAIL,
      );
      const token = makeToken(tokenStr);
      indexKey.keys.push(token);
      this.indexSiteKeys.push(indexKey);
    }
    if (this.indexTypeKeys.length === 0) {
      // if we don't have any type keys, its just sites
      // will OVERRIDE typesOnSite if otherwise set
      this.typesOnSite = false;
    }
  }
}

/**
 * represents a set of keys that are used to index a review.
 * The keys are the makeToken hashes of the key values.
 */
export class IndexKey {
  // usual case, separate clauses with single value: 'brand.name=apple; sku=1234567890'
  keys: string[] = [];

  // multi-value clauses: 'brand.name=apple; sku=1234567890, 1234567891'
  // the apple clause will go into this.keys, and the 1234567890, 1234567891
  // will go into this.lists as a single array with the makeToken hashes of
  // the values.
  lists: string[][] = [];

  // points to the clause that generated this IndexKey
  constructor(public slot: number) {}

  // is every key in this index key in the set of keys?
  // Also: require that the keyReq is present
  matchesReq(keyReq: string, keys: Set<string>): boolean {
    let foundReqKey = false;
    for (const key of this.keys) {
      if (key === keyReq) {
        foundReqKey = true;
      }
      if (!keys.has(key)) {
        return false;
      }
    }
    for (const list of this.lists) {
      let foundListKey = false;
      for (const key of list) {
        if (key === keyReq) {
          foundReqKey = true;
          if (foundListKey) {
            break; // no need to check the rest of the list
          }
        }
        if (keys.has(key)) {
          foundListKey = true;
          if (foundReqKey) {
            break; // no need to check the rest of the list
          }
        }
      }
      if (!foundListKey) {
        return false;
      }
    }
    return foundReqKey;
  }

  // is every key in this index key in the set of keys?
  // Note: version without a required key
  matches(keys: Set<string>): boolean {
    for (const key of this.keys) {
      if (!keys.has(key)) {
        return false;
      }
    }
    for (const list of this.lists) {
      let foundListKey = false;
      for (const key of list) {
        if (keys.has(key)) {
          foundListKey = true;
          break; // no need to check the rest of the list
        }
      }
      if (!foundListKey) {
        return false;
      }
    }
    return true;
  }

  // if this is a multi-value clause, and the keys passed in match,
  // return a clause that only includes the values that matched.
  // Otherwise return ''
  makeSpecific(keys: Set<string>, reducerLists: ReducerList[]): string[] {
    if (reducerLists.length !== this.lists.length) {
      log(
        'error in makeSpecific: reducerLists.length !== this.lists.length',
        DebugLevel.ERROR,
      );
      return [];
    }
    const subClauses: string[] = [];
    for (let i = 0; i < reducerLists.length; i++) {
      const list = this.lists[i];
      const clauses = reducerLists[i];
      if (clauses.clauseStrs.length !== list.length) {
        log('error in makeSpecific: bad reducer list', DebugLevel.ERROR);
        return [];
      }
      let found = false;
      for (let j = 0; j < list.length; j++) {
        if (keys.has(list[j])) {
          subClauses.push(clauses.clauseStrs[j] ?? '');
          found = true;
          break;
        }
      }
      if (!found) {
        log('error in makeSpecific: no match found for list', DebugLevel.ERROR);
        return [];
      }
    }
    return subClauses;
  }
}

// a list of string values that matches the tokens in an IndexKey.list
// Must be the same length as the list in the IndexKey and in the same order
class ReducerList {
  constructor(public clauseStrs: string[]) {}
}

// use this to reduce a clause to a single value. The blended clause is inflated
// with the values that match the reducer list.
class Reducer {
  constructor(
    public reducerLists: ReducerList[],
    public blendedClauses: string[],
  ) {}

  inflate(subClauses: string[]) {
    let curSlot = 0;
    const finalClauses: string[] = [];
    for (const subClause of this.blendedClauses) {
      if (subClause === '') {
        finalClauses.push(subClauses[curSlot++] ?? '');
      } else {
        finalClauses.push(subClause);
      }
    }
    return finalClauses.join('; ');
  }
}
