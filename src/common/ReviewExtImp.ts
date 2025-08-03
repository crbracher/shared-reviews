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
 * @fileoverview An extended review which include the baseInfo from the
 * advisor that provided it
 */

import {BaseInfo} from './BaseInfo';
import {Review} from './Review';
import {ReviewExt, ReviewExtBase} from './ReviewExt';
import {ReviewImp} from './ReviewImp';

/**
 * An extended review which includes the baseInfo from the advisor that provided
 * it as well as the condition that was matched in the review.
 */
export class ReviewExtImp implements ReviewExt {
  constructor(
    readonly sortKey: number, // which orderedKey triggered the match
    readonly clause: string, // which clause in the review matched (first)
    readonly review: Review, // the review itself
    readonly baseInfo: BaseInfo, // the advisor that provided the review
  ) {}

  // needed as an initialized in some angular code
  static makeEmptyReviewExt(): ReviewExt {
    return {
      sortKey: 0,
      clause: '',
      review: {rating: 0, content: '', title: '', dt: 0, type: '', keys: []},
      baseInfo: {id: '', n: '', iconData: {}, a: ''},
    };
  }

  static compare(a: ReviewExtBase, b: ReviewExtBase): number {
    const reviewComp = ReviewImp.compare(a.review, b.review);
    if (reviewComp !== 0) {
      return reviewComp;
    }
    if (a.baseInfo.id !== b.baseInfo.id) {
      if (a.baseInfo.id < b.baseInfo.id) {
        return -1;
      }
      return 1;
    }
    return 0;
  }
}
