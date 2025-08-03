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
 * @fileoverview interface for AdvisorData, needed for json parsing
 */

import {BaseInfo} from './BaseInfo';
import {Review} from './Review';
import {SchemaTransformInt} from './SchemaTransformInt';

/**
 * interface for advisor data that we pull from outside sources
 */
export declare interface AdvisorDataInt {
  baseInfo: BaseInfo;
  reviews: Review[];
  transforms?: SchemaTransformInt[];
}
