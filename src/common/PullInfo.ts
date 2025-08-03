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
 * @fileoverview Interface for managing pull results from a DataStore
 */

/** pull info specific to an advisor */
export declare interface PullInfo {
  // score of the match
  startIndex: number;

  // max number of entries to consider
  maxEntries: number;

  // max number of results to pull
  numResults: number;

  // oldest time of the results considered so far as a unix timestamp (milliseconds)
  currentTime: number;

  // age of this pull info (overall current time - this.currentTime)
  age: number;

  // advisor id
  id: string;

  // have we pulled all the results for this advisor?
  exhausted: boolean;
}
