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
 * @fileoverview Message that contains an array of reviews as well as the
 * relevant offset information
 */

import {Review} from './Review';

/**
 * Message that contains an array of reviews as well as the
 * relevant offset information
 */
export class ReviewMsg {
  // reviews
  reviews: Review[] = new Array<Review>();

  // offset - in case we want to pull more
  offset = 0;

  // next offset, in case we want to pull more
  nextOffset = 0;

  // previous offset, in case we want to go back
  prevOffset = 0;

  // the total number of records
  numRecs = 0;
}
