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
 * @fileoverview Adapts System for the chrome environment
 */

/// <reference types="@types/chrome" />

import {DebugLevel, log} from './Common';
import {Request} from './Request';
import {Response} from './Response';
import {SendFunc} from './SendFunc';
import {System} from './System';

/**
 * Adapts System for the chrome environment
 */
export class ChromeSystem implements System {
  maxSyncRecSize(local: boolean): number {
    if (local) {
      return 0; // no limit
    }
    // limit on sync-ed storage
    return 8192;
  }
  async bytesInUse(key: string, local: boolean): Promise<number> {
    if (local) {
      return chrome.storage.local.getBytesInUse(key);
    } else {
      return chrome.storage.sync.getBytesInUse(key);
    }
  }
  async totalBytesInUse(local: boolean): Promise<number> {
    if (local) {
      return chrome.storage.local.getBytesInUse(null);
    } else {
      return chrome.storage.sync.getBytesInUse(null);
    }
  }

  async store(
    key: string,
    // tslint:disable-next-line:no-any
    value: any,
    local: boolean,
  ): Promise<{stored: boolean; error: string}> {
    log(
      "storing:'" +
        key +
        "' val:'" +
        JSON.stringify(value) +
        "' in:" +
        (local ? 'local' : 'sync'),
      DebugLevel.STORAGE,
    );
    const retVal = {stored: false, error: ''};
    const goodType =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      typeof value === 'object';
    if (!goodType) {
      retVal.error = 'invalid type';
      return retVal;
    }
    if (local) {
      await chrome.storage.local.set({[key]: value});
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
      } else {
        retVal.stored = true;
      }
    } else {
      await chrome.storage.sync.set({[key]: value});
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
      } else {
        retVal.stored = true;
      }
    }
    if (retVal.stored) {
      log(
        `stored ${key} with value ${value} in ${local ? 'local' : 'sync'}`,
        DebugLevel.INFO,
      );
    } else {
      log(
        `failed store ${key} with value ${value} in ${
          local ? 'local' : 'sync'
        } with error ${retVal.error}`,
        DebugLevel.INFO,
      );
    }
    return retVal;
  }

  async fetch(
    key: string,
    local: boolean,
  ): Promise<{
    value: undefined | object | string | number | boolean;
    error: string;
  }> {
    log(
      "fetching:'" + key + "' in:" + (local ? 'local' : 'sync'),
      DebugLevel.INFO,
    );
    const retVal = {value: undefined, error: ''};
    if (local) {
      const items = await chrome.storage.local.get(key);
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
        log(
          `failed fetch ${key} with error ${retVal.error} in local`,
          DebugLevel.STORAGE,
        );
      } else {
        retVal.value = items[key] ?? {};
        log(
          `fetched ${key} with value ${JSON.stringify(
            retVal.value,
          )} type: ${typeof retVal.value} in local`,
          DebugLevel.STORAGE,
        );
      }
    } else {
      const items = await chrome.storage.sync.get(key);
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
        log(
          `failed fetch ${key} with error ${
            retVal.error
          } in sync, got ${JSON.stringify(items)}`,
          DebugLevel.STORAGE,
        );
      } else {
        retVal.value = items[key] ?? {};
        log(
          `fetched ${key} with value ${JSON.stringify(
            retVal.value,
          )} type: ${typeof retVal.value} in sync`,
          DebugLevel.STORAGE,
        );
      }
    }
    return retVal;
  }
  async drop(key: string, local: boolean): Promise<{error: string}> {
    log(
      "dropping:'" + key + "' in:" + (local ? 'local' : 'sync'),
      DebugLevel.MAJOR,
    );
    const retVal = {error: ''};
    if (local) {
      await chrome.storage.local.remove(key);
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
      }
    } else {
      await chrome.storage.sync.remove(key);
      if (chrome.runtime.lastError) {
        retVal.error = chrome.runtime.lastError as string;
      }
    }
    return retVal;
  }

  lastError(): string {
    return JSON.stringify(chrome.runtime.lastError);
  }

  hasError(): boolean {
    return chrome.runtime.lastError != null;
  }

  async sendMsg(request: Request): Promise<Response> {
    const response: Response = await chrome.runtime.sendMessage(request);
    if (response) {
      log(
        `${request.command} got response: ${JSON.stringify(response)}`,
        DebugLevel.INFO,
      );
    } else {
      console.log(`command: ${request.command}  got empty response`);
    }
    return response;
  }

  // only executes functions of a given name
  sendFunc(funcName: string, args: undefined[]): void {
    const msg = new SendFunc();
    msg.command = funcName;
    msg.args = args;
    chrome.runtime.sendMessage(msg, (response) => {
      if (response) {
        log(
          JSON.stringify(msg) + ', got response: ' + JSON.stringify(response),
          DebugLevel.MINOR,
        );
      } else {
        console.log(JSON.stringify(msg) + ', got empty response');
      }
    });
  }

  getURL(path: string): string {
    return chrome.runtime.getURL(path);
  }
}
