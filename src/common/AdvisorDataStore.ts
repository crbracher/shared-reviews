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
 * @fileoverview stripped down collection of data for AdvisorData used for
 * storage
 */

import {AdvisorData} from './AdvisorData';
import {AdvisorDataInt} from './AdvisorDataInt';
import {BaseInfoImp} from './BaseInfoImp';
import {ReviewImp} from './ReviewImp';
import {SchemaTransformInt} from './SchemaTransformInt';

/**
 * stripped down version of AdvisorData used for storage
 */
export class AdvisorDataStore implements AdvisorDataInt {
  baseInfo = new BaseInfoImp(null);
  reviews: ReviewImp[] = [];
  transforms: SchemaTransformInt[] = [];

  constructor(input: AdvisorDataInt | AdvisorData | null = null) {
    if (input) {
      if (input instanceof AdvisorData) {
        this.assign(input);
      } else {
        this.assignInt(input);
      }
    }
  }

  assign(advisorData: AdvisorData) {
    this.baseInfo = new BaseInfoImp(advisorData.getBaseInfo());
    this.reviews.length = 0;
    for (const review of advisorData.getReviewList()) {
      const reviewImp = new ReviewImp();
      reviewImp.assign(review);
      this.reviews.push(reviewImp);
    }
    this.transforms = advisorData.getTransforms();
  }

  assignInt(advisorData: AdvisorDataInt) {
    this.baseInfo = new BaseInfoImp(advisorData.baseInfo);
    this.reviews.length = 0;
    // order reviews from newest to oldest as well as other considerations
    const sortedReviews = (advisorData.reviews ?? []).sort(ReviewImp.compare);
    for (const review of sortedReviews) {
      const reviewImp = new ReviewImp();
      reviewImp.assign(review);
      this.reviews.push(reviewImp);
    }
    this.transforms = advisorData.transforms ?? [];
  }
}
