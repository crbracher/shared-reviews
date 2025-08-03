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
 * @fileoverview used for testing System
 */

import {Request} from './Request';
import {Response} from './Response';
import {System} from './System';

/**
 * SystemTest is used for testing code. A standin for the proper Chrome class.
 * Might not be necessary.
 */
export class SystemTest implements System {
  // local and sync storage
  // tslint:disable-next-line:no-any
  private readonly localStorage: Map<string, any>;
  // tslint:disable-next-line:no-any
  private readonly storage: Map<string, any>;

  // last error (if any)
  private readonly lastErr: string;

  /**
   * totalSyncStorage - total storage for sync (non-local) case in bytes
   * maxRecSize size limit of any given record (either local or sync-ed)
   */
  constructor(
    private readonly maxRecSize: number = 8 * 1024,
    private readonly totalSyncStorage = 100 * 8 * 1024,
  ) {
    this.storage = new Map();
    this.localStorage = new Map();
    this.lastErr = '';
  }

  // local storage here refers to storage which is local to the device and will
  // not be synced across devices by account. Applies to chrome, may not apply
  // to other systems. Chrome has more local storage than sync-ed storage.
  async store(
    key: string,
    // tslint:disable-next-line:no-any
    value: any,
    local: boolean,
  ): Promise<{stored: boolean; error: string}> {
    const retVal = {
      stored: false,
      error: '',
    };
    const sizeEstimate = key.length + JSON.stringify(value).length;
    // don't apply size limit to local storage for now.
    if (!local && sizeEstimate > this.maxRecSize) {
      retVal.error = 'record too big';
      return retVal;
    }
    if (local) {
      // no limits on local total storage
      this.localStorage.set(key, value);
    } else {
      let total = 0;
      this.storage.forEach((value: unknown, key: string) => {
        total += key.length + JSON.stringify(value).length;
      });
      if (total + sizeEstimate > this.totalSyncStorage) {
        retVal.error = 'ran out of sync storage';
        return retVal;
      }
      this.storage.set(key, value);
    }
    retVal.stored = true;
    return retVal;
  }

  async fetch(
    key: string,
    local: boolean,
  ): Promise<{value: unknown; error: string}> {
    const field: unknown = null;
    const retVal = {
      value: field,
      error: '',
    };
    if (local) {
      if (this.localStorage.has(key)) {
        retVal.value = this.localStorage.get(key);
      }
    } else {
      if (this.storage.has(key)) {
        retVal.value = this.storage.get(key);
      }
    }
    return retVal;
  }

  async drop(key: string, local: boolean): Promise<{error: string}> {
    const retVal = {
      error: '',
    };
    if (local) {
      if (this.localStorage.has(key)) {
        this.localStorage.delete(key);
      }
    } else {
      if (this.storage.has(key)) {
        this.storage.delete(key);
      }
    }
    return retVal;
  }

  maxSyncRecSize(local: boolean) {
    if (local) return this.maxRecSize;
    return -1;
  }

  async bytesInUse(key: string, local: boolean): Promise<number> {
    let used = 0;
    if (local) {
      const value = this.storage.get(key);
      if (value) used = key.length + JSON.stringify(value).length;
    } else {
      const value = this.localStorage.get(key);
      if (value) used = key.length + JSON.stringify(value).length;
    }
    return used;
  }
  async totalBytesInUse(local: boolean): Promise<number> {
    let total = 0;
    if (local) {
      this.storage.forEach((value: unknown, key: string) => {
        total += key.length + JSON.stringify(value).length;
      });
    } else {
      this.localStorage.forEach((value: unknown, key: string) => {
        total += key.length + JSON.stringify(value).length;
      });
    }
    return total;
  }

  // the last error and whether there is an error
  lastError(): string {
    return this.lastErr;
  }

  hasError(): boolean {
    return this.lastErr.length > 0;
  }

  // send a message
  async sendMsg(request: Request): Promise<Response> {
    return new Response({'hi': 'there'});
  }

  // only executes functions of a given name
  sendFunc(funcName: string, args: unknown[]) {}

  getURL(path: string): string {
    // TODO no go idea on this atm
    return '';
  }
}
