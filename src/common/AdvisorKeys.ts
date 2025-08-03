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
 * @fileoverview Used for storing the keys of active advisors
 */

import {DebugLevel, log} from './Common';

/**
 * Contains a list of active keys. Used for storage
 */
export class AdvisorKeys {
  constructor(readonly keys: string[] = []) {}

  getKeys(): string[] {
    return this.keys;
  }

  addKey(key: string) {
    if (this.keys.indexOf(key) === -1) {
      this.keys.push(key);
    }
  }

  dropKey(key: string) {
    const index = this.keys.indexOf(key);
    if (index !== -1) {
      this.keys.splice(index, 1);
    }
  }

  // used internally for serialization
  private toObject() {
    return {
      keys: this.keys,
    };
  }

  serialize() {
    return JSON.stringify(this.toObject());
  }

  static fromSerialized(serialized: string | object) {
    try {
      let asString = '';
      if (typeof serialized === 'string') {
        asString = serialized;
      } else {
        asString = JSON.stringify(serialized);
      }
      const asObj = (JSON.parse(asString) as ReturnType<
        AdvisorKeys['toObject']
      >) ?? {keys: []};
      return new AdvisorKeys(asObj.keys);
    } catch (e: unknown) {
      if (e instanceof Error) {
        log(
          'failed to deserialize advisor keys: "' + e.message + '"',
          DebugLevel.ERROR,
        );
      } else {
        log(
          'failed to deserialize advisor keys: "' + JSON.stringify(e) + '"',
          DebugLevel.ERROR,
        );
      }
    }
    return new AdvisorKeys();
  }
}
