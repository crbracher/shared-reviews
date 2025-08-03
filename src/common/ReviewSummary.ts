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
 * @fileoverview a combined review that brings together the reviews of
 * multiple advisors
 */

import {ReviewExt} from './ReviewExt';

/**
 * ReviewSummary is a combined review that brings together the reviews of
 * multiple advisors
 */
export declare interface ReviewSummary {
  // list of the advisor reviews included in this review summary for the same
  // thing, which could be a brand or item depending on the type
  reviews: ReviewExt[];

  // the overall rating for this ReviewSummary (between 0.0-5.0)
  rating: number;

  // type of the review summary. This is the type of the schema.org type.
  // For example, Product, NewsArticle, etc. Harvested from the first review
  // added to the summary.
  type: string;

  // the clause or key that matched the review. For example, for a brand, this
  // would be the brand.name=shoeb1 (or some such).
  clause: string;

  // the sortKey for the summary, harvested from the first ReviewExt added
  // indicates which orderedKey triggered the match. Earlier keys are weighted
  // more heavily
  sortKey: number;
}
