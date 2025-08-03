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
 * @fileoverview Interface which captures information for a fetch error
 */

/**
 * http error responses for spreadsheets
 */
export declare interface FetchError {
  code: number;
  message: string;
  status: string;
}

/** checks if is a FetchError */
// tslint:disable-next-line:no-any
export function isFetchError(response: any) {
  if (
    typeof response === 'object' &&
    Object.keys(response).includes('code') &&
    Object.keys(response).includes('message') &&
    Object.keys(response).includes('status')
  ) {
    return true;
  }
  return false;
}
