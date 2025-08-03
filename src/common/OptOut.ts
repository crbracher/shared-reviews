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
 * @fileoverview manages opting out of google analytics on activity
 */

import {SYNCED, log} from './Common';
import {getSystem} from './UseSystem';

const OPT_OUT_KEY = 'advisor_opt_out';

/**
 * check whether the advisor opted out out analytics
 */
export async function checkOptOut(): Promise<boolean> {
  let retVal = true;
  const call = await getSystem().fetch(OPT_OUT_KEY, SYNCED);
  if (call.error !== '') {
    retVal = call.value as boolean;
  }
  return retVal;
}

/**
 * opt out of analytics
 */
export async function doOptOut() {
  log('user opting out for analytics');
  await getSystem().store(OPT_OUT_KEY, true, SYNCED);
}

/**
 * opt in to analytics
 */
export async function doOptIn() {
  log('user opting in for analytics');
  await getSystem().store(OPT_OUT_KEY, false, SYNCED);
}
