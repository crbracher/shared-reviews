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
 * @fileoverview Interface Querying an AdvisorMgr for filtered feed results
 */

import {PullInfo} from './PullInfo';
import {ReviewExtBase} from './ReviewExt';
import {ReviewLoc} from './ReviewLoc';

/** pull feed data from an advisorMgr */
export declare interface FeedQuery {
  // could be empty, in which case we return the most recent results that match
  // the reviewloc. Otherwise, these are the Common.makeToken() formatted keys that we
  // want to match against.
  // Ordering doesn't matter. Results are returned in time order without any
  // boost to reviews having higher relevence (at least for now). The below
  // in a possible example, though would need Common.makeToken() applied to
  // each entry.
  //             [
  //               'site=apple.com',           // example of a site clause
  //               'brand.name=apple',
  //               'site=cloud.google.com',    // example of a site clause
  //               'gtin=1234567890',
  //               'hot deal',            // example of a keyword (no prefix)
  //               'name=charles dickens',
  //               'sku=1234567890',
  //               'top pick',            // example of a keyword (no prefix)
  //               'type=newspaperarticle',
  //               'type=musicvideo',
  //             ]
  queryKeys: string[];

  // how many results to return (note that we can get more, but only the results
  // up to this count are guaranteed to be the ones in the right order)
  numResults: number;

  // page size for the results. If going from past numResults to new numResults,
  // we can use the pageSize to determine how many results to return.
  pageSize: number;

  // location filter to match against, which can be empty if not filtering by location.
  reviewloc: ReviewLoc;
  // applied to the location filter
  rangeInMiles: number;

  // empty on first call, but for subsequent calls, helps move to the new results.
  pullInfo: PullInfo[];

  // empty on the first call, but for subsequent calls, holds the past results
  results: ReviewExtBase[];

  // indicates when all the results have been returned.
  exhausted: boolean;

  // empty on the first call, but later holds the terms in the word cloud that
  // the user can select along with the count of the number of times that term
  // has been seen in the results.
  wordCloud: {[key: string]: number};

  // same but with the terms for locations
  locWordCloud: {[key: string]: number};
}
