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
 * As long as you are using the package as an unpacked chrome extension, these
 * links will work. However, if you load your own chrome extension to the web store
 * these links will not work for your extension which will have a different identity
 * and not match the expected identity from the OAuth credentials.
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
 */
export const WEB_APP_URL =
   'https://script.google.com/macros/s/AKfycbyW8ZAxZsoCe2baSHegKEPqZOE1F2JuZOnbUogk2IjB7_bloSXzsOZTw75BvrvUu9qW/exec';

/** url for WEB_APP script which refreshes the output fields for the given sheet.
 * Doesn't require any args. Fully updates the sheet wiping out any incremental data.
 * Updates to latest state of reviews and profile, removing any deleted reviews from
 * output.
 */
export const WEB_APP_REFRESH_URL =
   'https://script.google.com/macros/s/AKfycbxPlfKi3gJYGGbtexCFH1G8ZeSeGKb0Foho5nEmlgkQx_erYWQg2_wn_T3tD_C3s_kR/exec';
