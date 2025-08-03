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
 * @fileoverview Contents for chrome sendMessage payload
 */

import {DebugLevel, log} from './Common';

/**
 * interface for chrome sendMessage payload
 */
export declare interface RequestInt {
  command: string;
  payload: object; // must be an interface with "declare" keyword, or data will
  // be broken
  // text can be used for passing an id or something of the sort. Don't use it for anything more than a single token
  text: string;
}

/**
 * constents for chrome sendMessage payload
 */
export class Request {
  readonly payload: object = {};
  text = '';

  constructor(
    readonly command: string,
    tmpPayload: object = {},
    tmpText = '',
  ) {
    log(
      `Request constructor with: ${JSON.stringify(
        tmpPayload,
      )} with type ${typeof tmpPayload}`,
      DebugLevel.DETAIL,
    );
    this.payload = tmpPayload;
    this.text = tmpText;
  }

  serialize(): RequestInt {
    return {
      'command': this.command,
      'payload': this.payload,
      'text': this.text,
    };
  }

  static fromSerialized(request: RequestInt) {
    if (typeof request !== 'object') {
      throw new Error(
        `error parsing serialized request, expected object, got ${typeof request}`,
      );
    }
    log(
      `Request.fromSerialized getting ${JSON.stringify(request)}`,
      DebugLevel.DETAIL,
    );
    return new Request(request.command, request.payload, request.text);
  }
}
