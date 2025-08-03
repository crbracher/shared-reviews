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

/**
 * An extended review which includes the baseInfo from the advisor that provided
 * it
 */
export declare interface ReviewExtBase {
  review: Review; // the review itself
  baseInfo: BaseInfo; // the advisor that provided the review
}

/**
 * An extended review which includes the baseInfo from the advisor that provided
 * it as well as the condition that was matched in the review.
 */
export declare interface ReviewExt extends ReviewExtBase {
  sortKey: number; // which orderedKey triggered the match
  clause: string; // which clause in the review matched (first)
}
