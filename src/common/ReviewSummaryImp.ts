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

import {normalizeSchemaKey} from './Common';
import {ReviewExt} from './ReviewExt';
import {ReviewSummary} from './ReviewSummary';

/**
 * ReviewSummary is a combined review that brings together the reviews of
 * multiple advisors
 */
export class ReviewSummaryImp implements ReviewSummary {
  // list of the advisor reviews included in this review summary for the same
  // thing, which could be a brand or item depending on the type
  reviews: ReviewExt[] = [];

  // the overall rating for this ReviewSummary
  rating = 0;

  // type of the review summary. This is the type of the schema.org type.
  // For example, Product, NewsArticle, etc. Harvested from the first review
  // added to the summary.
  type = '';

  // the sortKey for the summary, harvested from the first ReviewExt added
  sortKey = -1;

  constructor(
    // key field from the schema.org type. For example, for a brand, this would
    // be the brand.name=shoeb1 (or some such).
    readonly clause: string,
    review: ReviewExt,
  ) {
    this.type = this.type.toLowerCase();
    this.clause = normalizeSchemaKey(this.clause);
    this.reviews.push(review);
    this.rating = review.review.rating;
    this.type = review.review.type;
    this.sortKey = review.sortKey;
  }

  // combo key combines the type and key for this summary
  static getComboKey(type: string, clause: string): string {
    return type + '::' + clause;
  }

  // adds a review to the summary
  add(review: ReviewExt) {
    this.reviews.push(review);

    // keep sorted so that the reviews from the most trusted advisors come first
    this.reviews = this.reviews.sort((r1, r2) => {
      const r1Rating = r1.baseInfo.r ?? 0;
      const r2Rating = r2.baseInfo.r ?? 0;
      if (r1Rating > r2Rating) {
        return -1;
      }
      if (r1Rating < r2Rating) {
        return 1;
      }
      return 0;
    });

    this.rating = 0.0;
    let sum = 0;
    for (const review of this.reviews) {
      if ((review.baseInfo.r ?? 0) === 0) {
        continue;
      }
      this.rating += review.review.rating * (review.baseInfo.r ?? 0);
      sum += review.baseInfo.r ?? 0;
    }
    if (sum > 0) {
      this.rating /= sum;
    }
  }
}
