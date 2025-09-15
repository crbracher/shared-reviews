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
 * @fileoverview Service links - links to services that are used by the
 * application. You will need to add these links to get a working extension.
 * Note that you should secure the permissions to use the services you are
 * referencing.
 * YOU HAVE TO UPDATE THESE LINKS TO POINT TO YOUR OWN SERVICES
 */

/**
 * url for getting advisor data. Expects to pass in:
 * id: the advisor id
 * ts: the last timestamp of the advisor data
 * incr: true if the incremental data is needed
 * force: true if the data should be fetched even if it is current (TS is
 *   current)
 */
export const GET_ADVISOR_URL =
  'https://us-central1-innernet-432123.cloudfunctions.net/data-fetch';

/**
 * url for checking if any advisors need updates. Expects to pass in:
 * tsArr: an array of advisor ids and their last timestamps: [{id, ts, incr_ts}]
 *        where id is the advisor id, ts is the last timestamp of the advisor
 *        data, incr_ts is the last timestamp of the incremental data (possibly 0
 *        if there is no incremental data and all data is in the base).
 * force: true if the data should be fetched even if it is current (TS is
 *   current)
 */
export const GET_NEEDED_UPDATES_URL =
  'https://us-central1-innernet-432123.cloudfunctions.net/data-check';

/**
 * url for requesting a check for needed updates. Note that this is not a
 * blocking call. Don't wait for the result.
 * Expects to pass in:
 * id: the advisor id
 */
export const REQUEST_CHECK_URL =
  'https://us-central1-innernet-432123.cloudfunctions.net/request-check';

/** url for WEB_APP script which inserts a review into the sheet.
 * See SheetUpdate.ts for details on the expected format of the data.
 * TODO- this web app only works inside google. Switch to public one before
 *   true open source release:
 *   https://script.google.com/macros/s/AKfycbyEp5Lbp5hej1TU6ZcKV7FjO1677_2_w0J4uXpTGY_EPnNYnwNflmqnswRCRweXrbi_/exec
 */
export const WEB_APP_URL =
  'https://script.google.com/a/macros/google.com/s/AKfycbzZhoFSvAIr_RHKeisstR1REOlkA-FqnBeZttG02Bg/dev';

/** url for WEB_APP script which refreshes the output fields for the given sheet.
 * Doesn't require any args. Fully updates the sheet wiping out any incremental data.
 * Updates to latest state of reviews and profile, removing any deleted reviews from
 * output.
 * TODO- this web app only works inside google. Switch to public one before
 *   true open source release:
 * 'https://script.google.com/macros/s/AKfycbyC0xbeIZhGwLXc6fAGlJiiXuk8ftjGAzqVPoy0M6U/dev';
 */
export const WEB_APP_REFRESH_URL =
  'https://script.google.com/a/macros/google.com/s/AKfycbyZ-YDD2Zsdi6qj7XhYmQ3iVVMai7ZSygk8_8Y4yvE/dev';
