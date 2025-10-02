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

import {AdvisorDataInt} from './AdvisorDataInt';
import {AdvisorMgr} from './AdvisorMgr';
import {BaseInfo} from './BaseInfo';
import {BaseInfoImp} from './BaseInfoImp';
import {DebugLevel, emptyAdvisorDataInt, log} from './Common';
import {FetchError, isFetchError} from './FetchError';
import {
  GET_ADVISOR_URL,
  GET_NEEDED_UPDATES_URL,
  REQUEST_CHECK_URL,
} from './ServiceLinks';

/**
 * http responses for spreadsheets
 */
export declare interface NeededUpdate {
  id?: string;
  ts?: number;
  incr_ts?: number;
  err?: string;
  code?: number;
  remove_consent?: boolean;
}

declare interface CheckDataResponse {
  tsArr: NeededUpdate[];
}

function makeError(code: number, message: string, url = ''): FetchError {
  const error: FetchError = {
    code,
    message,
    status: `${code}: ${message}`,
  };
  log(`error fetching ${url}: ${JSON.stringify(error)}`, DebugLevel.ERROR);
  return error;
}

/** api fetch: same as basic fetch, but sets POST and content type header.
 */
export async function apiFetch(
  url: string,
  body = {},
  methodIn: 'GET' | 'POST' = 'POST',
  headersIn: {[key: string]: string} = {},
): Promise<Response> {
  log(`apiFetch: ${url} body: ${JSON.stringify(body)}`, DebugLevel.DETAIL);
  headersIn['Content-Type'] = 'application/json';
  const response = await fetch(url, {
    method: methodIn,
    headers: headersIn,
    body: JSON.stringify(body),
  });
  return response;
}

/** fetches the advisor data from the spreadsheet via http. Checks the last timestamp
 * to see if the data has changed.
 * takes and returns error for any error reported.
 */
export async function getAdvisor(
  idIn: string,
  tsIn = -1,
  isIncr = false,
  doForce = false,
): Promise<AdvisorDataInt | FetchError> {
  const request = {
    id: idIn,
    ts: tsIn,
    incr: isIncr,
    force: (doForce = false),
  };
  // Make sure GET_ADVISOR_URL is set in ServiceLinks.ts
  const url = GET_ADVISOR_URL;
  if (url === null) {
    return makeError(
      500,
      'no url configured for GET_ADVISOR_URL. Fix in ServiceLinks.ts',
      '',
    );
  }
  try {
    const response = await apiFetch(url, request);
    if (!response.ok) {
      return makeError(response.status, response.statusText, url);
    }
    const json = await response.json();
    if (isFetchError(json)) {
      log(
        `get advisor json is fetch error: ${JSON.stringify(json)}`,
        DebugLevel.ERROR,
      );
      return json as FetchError;
    }

    const advisor = json as AdvisorDataInt;
    // make sure internally set fields are not passed in from the outside advisor
    advisor.baseInfo = BaseInfoImp.wipeNonExternalFields(advisor.baseInfo);
    log('advisor data: ' + JSON.stringify(advisor), DebugLevel.DETAIL);
    return advisor;
  } catch (e: unknown) {
    if (e instanceof Error) {
      return makeError(500, e.message + ' in getAdvisor', url);
    }
  }
  return makeError(500, 'unknown error in getAdvisor', url);
}

/** fetches the any needed updates from these advisors. */
export async function getNeededUpdates(
  baseInfos: BaseInfo[],
  doForce = false,
): Promise<NeededUpdate[]> {
  const retVal: NeededUpdate[] = [];

  // we will share the last base and incr ts for each advisor. The service will
  // return the list of advisors that need an update.
  const useTsArray: NeededUpdate[] = [];
  for (const baseInfo of baseInfos) {
    const useId = baseInfo.id ?? "";
    if (useId === "") {
      // remove any blank ids. No value to processing these
      continue;
    }
    useTsArray.push({
      id: useId,
      ts: baseInfo.ts,
      incr_ts: baseInfo.incrTs ?? 0,
    });
  }
  const request = {tsArr: useTsArray, force: doForce};

  // Make sure GET_NEEDED_UPDATES_URL is set in ServiceLinks.ts
  const url = GET_NEEDED_UPDATES_URL;
  if (url === null) {
    log(
      'getNeededUpdates: no url configured for GET_NEEDED_UPDATES_URL. Fix in ServiceLinks.ts',
      DebugLevel.ERROR,
    );
    return retVal;
  }
  try {
    const response = await apiFetch(url, request);

    if (!response.ok) {
      log(
        `response not ok: ${response.status} ${response.statusText}`,
        DebugLevel.ERROR,
      );
      return retVal;
    }

    const result = (await response.json()) as CheckDataResponse;
    log(
      `getNeededUpdates received: ${JSON.stringify(result)}`,
      DebugLevel.DETAIL,
    );
    for (const resultItem of result.tsArr) {
      // check to see if the sheet is showing as unreachable. In that case, mark it as lacking
      // consent and clear out its contents
      const hadError = resultItem.err && resultItem.err !== "";
      if (hadError && resultItem.ts === -1 && resultItem.incr_ts === -1) {
        // user may have deleted sheet or removed access
        resultItem.remove_consent = true;
      } else {
        // no signal here to remove consent. If user did that via the sheet contents,
        // that will still be executed
        resultItem.remove_consent = false;
      }
      retVal.push(resultItem);
    }
    log(
      `getNeededUpdates returning: ${JSON.stringify(retVal)}`,
      DebugLevel.DETAIL,
    );
  } catch (e: unknown) {
    if (e instanceof Error) {
      log(`error in getNeededUpdates: ${e.message}`, DebugLevel.ERROR);
    } else {
      log(`unknown error in getNeededUpdates`, DebugLevel.ERROR);
    }
  }
  return retVal;
}

/**
 * checks the listed advisors for needed updates. If any are needed, fetches the
 * data for them and updates the advisorMgr.
 * doForce will force a fetch even if the data is current.
 * timeoutInMin limits how long the process runs before returning. May return
 * before all advisors are checked.
 */
export async function httpFetchAdvisors(
  advisorIds: string[],
  advisorMgr: AdvisorMgr,
  timeoutInMin: number,
  doForce = false,
): Promise<boolean> {
  let updateCount = 0;
  const targetTS = Date.now() + timeoutInMin * 60 * 1000;
  try {
    const baseInfos: BaseInfo[] = [];
    const infoMap = new Map<string, BaseInfo>();
    for (const advisorId of advisorIds) {
      const baseInfo = advisorMgr.getBaseInfo(advisorId);
      if (baseInfo === null) {
        continue;
      }
      baseInfos.push(baseInfo);
      infoMap.set(baseInfo.id, baseInfo);
    }
    // find which if any of the advisors need an update
    const neededUpdates = await getNeededUpdates(baseInfos, doForce);
    log(`neededUpdates: ${JSON.stringify(neededUpdates)}`, DebugLevel.DETAIL);

    for (const neededUpdate of neededUpdates) {
      if (neededUpdate.remove_consent === true) {
        // indications that we should drop the content due to lack of consent
        const emptyAdvisor = emptyAdvisorDataInt();
        emptyAdvisor.baseInfo.id = neededUpdate.id ?? "";
        emptyAdvisor.baseInfo.consent = false;
        const curBaseInfo = advisorMgr.getBaseInfo(neededUpdate.id ?? '');
        if (curBaseInfo !== null) {
          let useName = curBaseInfo.n ?? "UNKNOWN";
          const wipedToken = " - [WIPED]";
          if (!useName.includes(wipedToken)) {
            useName += wipedToken;
          }
          emptyAdvisor.baseInfo.n = useName;
        }
        const DO_MATCH_SETTINGS = true;
        const success = await advisorMgr.upsertAdvisor(
          emptyAdvisor,
          DO_MATCH_SETTINGS,
        );
        if (success) {
          updateCount++;
        } else {
          log(
            `http fetch for clear of consent for advisor ${emptyAdvisor.baseInfo.id} failed to update`,
            DebugLevel.ERROR,
          );
        }
        // TODO replace continue with better flow control
        continue;
      } else if (neededUpdate.err !== undefined) {
        log(
          `http fetch for advisor ${neededUpdate.id} error: ${neededUpdate.err}`,
          DebugLevel.ERROR,
        );
        if (advisorMgr.hasAdvisor(neededUpdate.id ?? '')) {
          advisorMgr.setFetchError(neededUpdate.id ?? '', {
            code: neededUpdate.code ?? 0,
            message: neededUpdate.err ?? '',
            status: neededUpdate.err ?? '',
          });
        }
        // TODO replace continue with better flow control
        continue;
      }
      // check if the advisor is still present
      if (!advisorMgr.hasAdvisor(neededUpdate.id ?? '')) {
        continue;
      }
      const id = neededUpdate.id ?? '';
      const baseInfo = advisorMgr.getBaseInfo(neededUpdate.id ?? '');
      if (baseInfo === null) {
        continue;
      }
      let baseAdvisor = null;
      let incrAdvisor = null;

      const needBaseUpdate =
        neededUpdate.ts !== undefined && neededUpdate.ts > (baseInfo.ts ?? 0);
      const needIncrUpdate =
        neededUpdate.incr_ts !== undefined &&
        neededUpdate.incr_ts > (baseInfo.incrTs ?? 0);

      if (needBaseUpdate) {
        const result = await getAdvisor(id, neededUpdate.ts ?? 0, false);
        if (isFetchError(result)) {
          log(
            `http fetch for advisor ${id} error: ${JSON.stringify(result)}`,
            DebugLevel.ERROR,
          );
          advisorMgr.setFetchError(id, result as FetchError);
        } else {
          baseAdvisor = result as AdvisorDataInt;
        }
      } else {
        baseAdvisor = advisorMgr.getAdvisor(id) as AdvisorDataInt;
      }
      if (needIncrUpdate) {
        const result = await getAdvisor(id, neededUpdate.incr_ts ?? 0, true);
        if (isFetchError(result)) {
          log(
            `http fetch for advisor ${id} error: ${JSON.stringify(result)}`,
            DebugLevel.ERROR,
          );
          advisorMgr.setFetchError(id, result as FetchError);
        } else {
          incrAdvisor = result as AdvisorDataInt;
        }
      }
      if (baseAdvisor !== null) {
        const advisor = combine(baseAdvisor, incrAdvisor);
        // match settings with previous non-external settings for this advisor
        const DO_MATCH_SETTINGS = true;
        const success = await advisorMgr.upsertAdvisor(
          advisor,
          DO_MATCH_SETTINGS,
        );
        if (success) {
          updateCount++;
        } else {
          log(
            `http fetch for incr advisor ${id} failed to update`,
            DebugLevel.ERROR,
          );
        }
      }
      if (Date.now() > targetTS) {
        log(
          `http fetch for advisors timed out after ${timeoutInMin} minutes with ${updateCount} updates`,
          DebugLevel.ERROR,
        );
        return false;
      }
    }
    log(
      `http fetch for advisor completed with ${updateCount} updates`,
      DebugLevel.DETAIL,
    );
    return true;
  } catch (e: unknown) {
    if (e instanceof Error) {
      log(`http fetch for advisors error: ${e.message}`, DebugLevel.ERROR);
    }
  }
  return false;
}

function combine(
  baseAdvisor: AdvisorDataInt,
  incrAdvisor: AdvisorDataInt | null,
): AdvisorDataInt {
  const advisor = baseAdvisor;
  if (incrAdvisor !== null) {
    advisor.baseInfo = incrAdvisor.baseInfo;
    advisor.baseInfo.incrTs = incrAdvisor.baseInfo.incrTs;
    // drop reviews newer than the base advisor
    advisor.reviews = advisor.reviews.filter((review) => {
      return review.dt <= (baseAdvisor.baseInfo.ts ?? 0);
    });
    advisor.reviews = advisor.reviews.concat(incrAdvisor.reviews);
    advisor.transforms = incrAdvisor.transforms;
  }
  return advisor;
}

declare interface RequestCheckResponse {
  success: boolean;
}

/** request check for needed updates (happen on next call to getNeededUpdates).
 * Note that some use cases won't wait for this call (it would slow adding
 * reviews quite a bit). But when the user refreshes their sheet, we will block.
 */
export async function requestCheck(idIn: string): Promise<void> {
  let success = false;

  const request = {id: idIn};

  // Make sure REQUEST_CHECK_URL is set in ServiceLinks.ts
  const url = REQUEST_CHECK_URL;
  if (url === null) {
    log(
      'requestCheck: no url configured for REQUEST_CHECK_URL. Fix in ServiceLinks.ts',
      DebugLevel.ERROR,
    );
  }
  try {
    const response = await apiFetch(url, request);

    if (!response.ok) {
      log(
        `response not ok: ${response.status} ${response.statusText}`,
        DebugLevel.ERROR,
      );
    }

    const result = (await response.json()) as RequestCheckResponse;
    log(`requestCheck received: ${JSON.stringify(result)}`, DebugLevel.DETAIL);
    success = result.success;
    log(`requestCheck found: ${success}`, DebugLevel.DETAIL);
  } catch (e: unknown) {
    if (e instanceof Error) {
      log(`error in requestCheck: ${e.message}`, DebugLevel.ERROR);
    } else {
      log(`unknown error in requestCheck`, DebugLevel.ERROR);
    }
  }
}
