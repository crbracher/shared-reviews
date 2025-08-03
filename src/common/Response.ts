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
 * @fileoverview Contents for chrome sendMessage response
 */

import {DebugLevel, log} from './Common';

/**
 * interface for Response
 */
export declare interface ResponseInt {
  payload: object; // must be an interface with "declare" keyword!!
  text: string;
  pType: string;
  error: string;
}

/**
 * contents for chrome sendMessage response
 */
export class Response {
  // we might get either text or object as a response payload
  private readonly payload: object = {};
  private readonly text: string = '';
  private readonly pType: string = '';

  constructor(
    inputVal: object | string,
    readonly error = '',
  ) {
    if (typeof inputVal === 'object') {
      this.payload = inputVal;
      this.pType = 'object';
    } else if (typeof inputVal === 'string') {
      this.text = inputVal;
      this.pType = 'string';
    } else {
      throw new Error(
        `error parsing serialized response, expected object, got ${typeof inputVal}`,
      );
    }
  }

  isText(): boolean {
    return this.pType === 'string';
  }

  getPayload(): object {
    if (this.error !== '') {
      throw new Error(this.error);
    } else if (this.pType !== 'object') {
      throw new Error(
        `error accessing response, expected object, got ${this.pType}`,
      );
    }
    return this.payload;
  }

  getText(): string {
    if (this.error !== '') {
      throw new Error(this.error);
    } else if (this.pType !== 'string') {
      throw new Error(
        `error accessing response, expected string, got ${this.pType}`,
      );
    }
    return this.text;
  }

  getError(): string {
    return this.error;
  }

  serialize(): ResponseInt {
    return {
      'payload': this.payload,
      'text': this.text,
      'pType': this.pType,
      'error': this.error,
    };
  }

  static fromSerialized(response: ResponseInt): Response {
    if (typeof response !== 'object') {
      throw new Error(
        `error parsing serialized response, expected object, got ${typeof response}`,
      );
    }
    log(
      `Response.fromSerialized getting response ${JSON.stringify(
        response,
      )} with keys: ${Object.keys(response)} 
      } and payload: ${response.payload}`,
      DebugLevel.DETAIL,
    );
    if (response.pType === 'string') {
      return new Response(response.text, response.error);
    }
    return new Response(response.payload, response.error);
  }
}
