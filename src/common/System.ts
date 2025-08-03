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
 * @fileoverview generic treatment of system compatible with chrome extensions
 */

import {Request} from './Request';
import {Response} from './Response';

/**
 * Interface for System with the understanding that basic operations could
 * change across browsers and android apps
 */
export interface System {
  // local storage here refers to storage which is local to the device and will
  // not be synced across devices by account. Applies to chrome, may not apply
  // to other systems. Chrome has more local storage than sync-ed storage.
  store(
    key: string,
    // tslint:disable-next-line:no-any
    value: any,
    local: boolean,
  ): Promise<{stored: boolean; error: string}>;

  // fetches the value without the key. Returns null if nothing is
  // found
  fetch(key: string, local: boolean): Promise<{value: unknown; error: string}>;

  // drops value. Returned whether dropped if the implementing system makes
  // that possible
  drop(key: string, local: boolean): Promise<{error: string}>;

  // returns -1 if there is no limit
  maxSyncRecSize(local: boolean): number;

  // number of bytes associated with storing the noted key
  bytesInUse(key: string, local: boolean): Promise<number>;

  // total number of bytes stored local or synced
  totalBytesInUse(local: boolean): Promise<number>;

  // the last error and whether there is an error
  lastError(): string;
  hasError(): boolean;

  // send a message
  sendMsg(request: Request): Promise<Response>;

  // only executes functions of a given name
  sendFunc(funcName: string, args: unknown[]): void;

  // gets the fully qualified path to a url given a relative path
  getURL(path: string): string;
}
