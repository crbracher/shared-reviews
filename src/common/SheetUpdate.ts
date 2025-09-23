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
import {flattenGeoCoordinatesForSheet} from './GeoCoordinates';
import {Review} from './Review';
import {WEB_APP_URL} from './ServiceLinks';

/**
 * http responses for spreadsheets
 */
declare interface AppResponse {
  addedRow: boolean;
  numFieldsSet: number;
  error: string;
}

// make an error response
function makeError(code: number, message: string, url = '') {
  const response: AppResponse = {
    addedRow: false,
    numFieldsSet: 0,
    error: `${code}: ${message}`,
  };
  log(`error fetching ${url}: ${JSON.stringify(response)}`, DebugLevel.ERROR);
  return response;
}

// helper function to fetch data from a url.
// tslint:disable-next-line:no-any
async function api(url: string, data: any): Promise<AppResponse> {
  return fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(data),
  }).then(async (response) => {
    if (!response.ok) {
      return makeError(response.status, response.statusText, url);
    }
    const jsonObj = await response.json();
    if (jsonObj === null) {
      return makeError(404, 'missing required content', url);
    }
    if (typeof jsonObj !== 'object') {
      return makeError(500, 'malformed required content', url);
    }
    const appResponse = jsonObj as AppResponse;
    log(
      `sheet update response: ${JSON.stringify(appResponse)}`,
      DebugLevel.DETAIL,
    );
    return appResponse;
  });
}

/** build a JSON object to send a review to a sheet. Note that the
 * fields match the required fields in the spreadsheet.
 */
export function buildReviewJSON(sheetId: string, review: Review) {
  // tslint:disable-next-line:no-any
  const jsonObject: any = {'sheetId': sheetId};
  if (review.title !== '') {
    jsonObject['title'] = review.title;
  }
  if (review.content !== '') {
    jsonObject['content'] = review.content;
  }
  if (review.rating !== undefined) {
    jsonObject['rating'] = review.rating.toString();
  }
  if (review.dt !== 0) {
    jsonObject['datetime'] = review.dt;
  }
  if (review.sites !== undefined && review.sites.length > 0) {
    jsonObject['sites'] = review.sites.join(',');
  }
  if (review.kw !== undefined && review.kw.length > 0) {
    jsonObject['keywords'] = review.kw.join(',');
  }
  if (review.type !== '') {
    jsonObject['type'] = review.type;
  }
  if (review.typesOnSite !== undefined && review.typesOnSite) {
    jsonObject['keyforsite'] = 'true';
  }
  if (review.keys.length > 0) {
    jsonObject['keys'] = review.keys.join(' || ');
  }
  if (review.inputGeoCoords !== undefined && review.inputGeoCoords.length > 0) {
    const locations = [];
    for (const geoCoords of review.inputGeoCoords) {
      locations.push(flattenGeoCoordinatesForSheet(geoCoords));
    }
    jsonObject['locations'] = locations.join(';');
  }
  if (review.snippet !== undefined && review.snippet !== null) {
    if (review.snippet.image && review.snippet.image.url !== '') {
      jsonObject['image'] = review.snippet.image.url;
      if (review.snippet.image.caption && review.snippet.image.caption !== '') {
        jsonObject['imagecaption'] = review.snippet.image.caption;
      }
      if (review.snippet.image.height !== undefined) {
        jsonObject['imageheight'] = review.snippet.image.height.toString();
      }
      if (review.snippet.image.width !== undefined) {
        jsonObject['imagewidth'] = review.snippet.image.width.toString();
      }
    }
    if (review.snippet.textPairs && review.snippet.textPairs.length > 0) {
      const textPairs = [];
      for (const textPair of review.snippet.textPairs) {
        const textPairString =
          textPair.key.replaceAll(',', ' ') +
          ':' +
          textPair.value.replaceAll(',', ' ');
        textPairs.push(encodeURI(textPairString));
      }
      jsonObject['textpairs'] = textPairs.join(',');
    }
  }
  log(
    `sendReview jsonObject: ${JSON.stringify(jsonObject)}`,
    DebugLevel.DETAIL,
  );
  return jsonObject;
}

/** Sends a review to an owned sheet for update.
 */
export async function sendReview(
  sheetId: string,
  review: Review,
): Promise<AppResponse> {
  const url = WEB_APP_URL;
  if (url === null) {
    return makeError(
      500,
      'no url configured for WEB_APP_URL. Fix in ServiceLinks.ts',
      '',
    );
  }
  const jsonObject = buildReviewJSON(sheetId, review);
  try {
    const response = await api(url, jsonObject);
    /* could cause issues if the local state is different than what everyone
      else is seeing
    if (response.addedRow) {
      // write this to the advisor data
    }
    */
    return response;
  } catch (e: unknown) {
    if (e instanceof Error) {
      return makeError(500, e.message + ' in sendReview', url);
    }
  }
  return makeError(500, 'unknown error in sendReview', url);
}
