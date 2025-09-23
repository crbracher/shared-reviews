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
 * @fileoverview fetch advisor data from spreadsheets
 */

import {DebugLevel, log} from './Common';
import {WEB_APP_REFRESH_URL} from './ServiceLinks';

/**
 * http responses for spreadsheets
 */
export declare interface AppRefreshResponse {
  fldErrors?: number;
  missingPages?: boolean;
  completed?: boolean;
  profileErrors?: number;
  outputErrors?: boolean;
  noConsent?: boolean;
  payloadTrim?: string;
  missingFlds?: string[];
  noPermission?: boolean;
  baseJSONTs?: number;
  error?: string;
}

// make an error response
function makeBlankError(): AppRefreshResponse {
  const response = {
    "fldErrors":0,
    "missingPages":false,
    "completed":false,
    "profileErrors":0,
    "outputErrors":false,
    "noConsent":false,
    "payloadTrim":"",
    "missingFlds":[],
    "noPermission":false,
    "baseJSONTs":0
  };
  return response;
}

function makeAPIError(code: number, message: string, url: string, sheetId: string) {
  let response = makeBlankError();
  response.error = `${code}: ${message}`;
  log(`error refreshing ${url} for id: ${sheetId}: ${JSON.stringify(response)}`, DebugLevel.ERROR);
  return response;
}

// helper function to fetch data from a url.
// tslint:disable-next-line:no-any
async function api(url: string, id: string): Promise<AppRefreshResponse> {
  const data = {sheetId: id};
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(data),
  }).then(async (response) => {
    if (!response.ok) {
      return makeAPIError(response.status, response.statusText, url, id);
    }
    const jsonObj = await response.json();
    if (jsonObj === null) {
      return makeAPIError(404, 'missing required content', url, id);
    }
    if (typeof jsonObj !== 'object') {
      return makeAPIError(500, 'malformed required content', url, id);
    }
    const appResponse = jsonObj as AppRefreshResponse;
    log(
      `sheet refresh response: ${JSON.stringify(appResponse)}`,
      DebugLevel.DETAIL,
    );
    return appResponse;
  });
}

/** Sends a review to an owned sheet for update.
 */
export async function refreshSheet(
  sheetId: string
): Promise<AppRefreshResponse> {
  const url = WEB_APP_REFRESH_URL;
  if (url === null) {
    return makeAPIError(
      500,
      'no url configured for WEB_APP_REFRESH_URL. Fix in ServiceLinks.ts',
      '',
      sheetId
    );
  }
  try {
    const response = await api(url, sheetId);
    return response;
  } catch (e: unknown) {
    if (e instanceof Error) {
      return makeAPIError(500, e.message + ' in refreshSheet', url, sheetId);
    }
  }
  return makeAPIError(500, 'unknown error in refreshSheet', url, sheetId);
}
