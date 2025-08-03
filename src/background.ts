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

/// <reference types="@types/chrome" />

import {AdvisorDataInt} from './common/AdvisorDataInt';
import {AdvisorMgr, DO_NOT_MATCH_SETTINGS} from './common/AdvisorMgr';
import {BaseInfo} from './common/BaseInfo';
import {ChromeSystem} from './common/ChromeSystem';
import {
  DebugLevel,
  getAdvisorId,
  log,
  makeToken,
  normalizeSchemaKey,
  ratingColorRGBA,
  setDebugLevel,
  sleep,
  tokenizeUrl,
} from './common/Common';
import {FeedQuery} from './common/FeedQuery';
import {FetchError, isFetchError} from './common/FetchError';
import {httpFetchAdvisors, requestCheck} from './common/HttpFetcher';
import {PageChanged} from './common/PageChanged';
import {PageInfo} from './common/PageInfo';
import {Request} from './common/Request';
import {Response} from './common/Response';
import {ReviewSummary} from './common/ReviewSummary';
import {ReviewSummaryImp} from './common/ReviewSummaryImp';
import {TabData} from './common/TabData';

const tabDataMap = new Map<number, TabData>();

function initAdvisorMgr() {
  const system = new ChromeSystem();

  // set level of logging
  setDebugLevel(DebugLevel.DETAIL);

  const advisorMgr = new AdvisorMgr(system);
  advisorMgr.init();
  return advisorMgr;
}

const advisorMgr = initAdvisorMgr();

const PERIOD_IN_MINUTES = 5;
async function initAlarms() {
  // clear all alarms
  await chrome.alarms.clearAll();

  // set recurring alarm to check for new advisors
  await chrome.alarms.create('newAdvisors', {
    // give some time for the browser to come up before checking for new advisors
    delayInMinutes: 1,
    periodInMinutes: PERIOD_IN_MINUTES,
  });
}
initAlarms();

async function processMessage(
  // tslint:disable-next-line:no-any
  message: any,
  sender: chrome.runtime.MessageSender,
  // tslint:disable-next-line:no-any
  sendResponse: (response?: any) => void,
) {
  // max length of log contents
  const LOG_LEN = 600;
  try {
    const request = Request.fromSerialized(message);
    let tabId = -1;
    if (
      sender !== null &&
      sender !== undefined &&
      sender.tab !== null &&
      sender.tab !== undefined
    ) {
      tabId = sender.tab.id ?? -1;
    }
    log(
      `processMessage with command: ${JSON.stringify(request).substring(
        0,
        LOG_LEN,
      )} from ${JSON.stringify(sender)}`,
      DebugLevel.DETAIL,
    );
    switch (request.command) {
      case 'PROCESS_PAGE_INFO': {
        const pageInfo = request.payload as PageInfo;
        log(`getting pageInfo: ${JSON.stringify(pageInfo)}`, DebugLevel.DETAIL);
        const processed = await processPageInfo(pageInfo, tabId);
        sendResponse(new Response(`${processed}`).serialize());
        break;
      }
      case 'GET_REVIEWS_FOR_TAB': {
        // reset the tabId to the current tabId
        tabId = await getCurrentTabId();
        const tabData = tabDataMap.get(tabId);
        if (tabData) {
          log(
            `getting tabData: ${JSON.stringify(tabData.reviews)} for tabId: ${tabId}`,
            DebugLevel.DETAIL,
          );
          sendResponse(new Response(tabData.reviews).serialize());
        } else {
          log(`no tabData found for tabId: ${tabId}`, DebugLevel.DETAIL);
          sendResponse(new Response('false').serialize());
        }
        break;
      }
      case 'GET_FEED': {
        const feedQuery = request.payload as FeedQuery;
        const feedQueryOut = advisorMgr.pullFeedData(feedQuery);
        log(
          `getting feed: ${JSON.stringify(feedQueryOut)} for feedQuery: ${JSON.stringify(feedQuery)}`,
          DebugLevel.DETAIL,
        );
        sendResponse(new Response(feedQueryOut).serialize());
        break;
      }
      case 'REDIRECT_TAB': {
        // redirect the tabId to a new url
        const newUrl = request.text;
        tabId = await getCurrentTabId();
        const newTab = await chrome.tabs.update(tabId, {url: newUrl});
        let success = false;
        if (newTab && newTab.url === newUrl) {
          success = true;
        }
        sendResponse(new Response(success.toString()).serialize());
        break;
      }
      case 'GET_SCHEMA_TRANSFORMS': {
        const types = request.text.split(',');
        const transforms = advisorMgr.getSchemaTransforms(types);
        log(
          `getSchemaTransforms: for types: ${types.join(',')} => ${JSON.stringify(transforms)}`,
          DebugLevel.DETAIL,
        );
        sendResponse(new Response(transforms).serialize());
        break;
      }
      case 'ADD_ADVISOR': {
        const advisor = request.payload as AdvisorDataInt;
        const loaded = await advisorMgr.upsertAdvisor(
          advisor,
          DO_NOT_MATCH_SETTINGS,
        );
        log(`upsertAdvisor: ${loaded}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${loaded}`).serialize());
        break;
      }
      case 'DROP_ADVISOR': {
        const advisorId = request.text;
        const wasDropped = await advisorMgr.deleteAdvisor(advisorId);
        log(`dropAdvisor: ${wasDropped} ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${wasDropped}`).serialize());
        break;
      }
      case 'REQUEST_CHECK': {
        // not expecting for the client to wait for the result
        const advisorId = request.text;
        // pause to allow the backing sheet to propagate changes
        await sleep(500);
        log(
          `sent-review done sleeping, ${new Date().toISOString()}`,
          DebugLevel.DETAIL,
        );
        await requestCheck(advisorId);
        await advisorMgr.refreshAdvisor(advisorId);
        log(
          `requestCheck and refreshAdvisor done for {advisorId}`,
          DebugLevel.DETAIL,
        );
        sendResponse(new Response(`request check done`).serialize());
        break;
      }
      case 'UPDATE_ADVISOR_RATING': {
        const advisor = request.payload as BaseInfo;
        const updated = await advisorMgr.updateAdvisorRating(
          advisor.id,
          advisor.r ?? 0,
        );
        log(`updateAdvisorRating: ${updated} ${advisor.id}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${updated}`).serialize());
        break;
      }
      case 'SYNC_ADVISOR_ON': {
        const advisorId = request.text;
        const updated = await advisorMgr.updateAdvisorSync(advisorId, true);
        log(`SYNC_ADVISOR_ON: ${updated} ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${updated}`).serialize());
        break;
      }
      case 'SYNC_ADVISOR_OFF': {
        const advisorId = request.text;
        const updated = await advisorMgr.updateAdvisorSync(advisorId, false);
        log(`SYNC_ADVISOR_OFF: ${updated} ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${updated}`).serialize());
        break;
      }
      case 'SET_IS_MINE': {
        const advisorId = request.text;
        const updated = await advisorMgr.updateAdvisorIsMine(advisorId, true);
        log(`SET_IS_MINE: ${updated} ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${updated}`).serialize());
        break;
      }
      case 'SET_NOT_MINE': {
        const advisorId = request.text;
        const updated = await advisorMgr.updateAdvisorIsMine(advisorId, false);
        log(`SET_NOT_MINE: ${updated} ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(`${updated}`).serialize());
        break;
      }
      case 'ADVISOR_EXISTS': {
        const advisorId = request.text;
        const response = advisorMgr.hasAdvisor(advisorId) ? 'true' : 'false';
        log(`advisorExists: ${response} id: ${advisorId}`, DebugLevel.DETAIL);
        sendResponse(new Response(response).serialize());
        break;
      }
      case 'GET_OWNED_ADVISORS': {
        const advisors = advisorMgr.getOwnedAdvisors();
        log(`getOwnedAdvisors: ${JSON.stringify(advisors)}`, DebugLevel.DETAIL);
        sendResponse(new Response(advisors).serialize());
        break;
      }
      case 'GET_ADVISOR': {
        const advisorId = request.text;
        const advisor = advisorMgr.getBaseInfo(advisorId);
        log(
          `getAdvisor: ${JSON.stringify(advisor)} id: ${advisorId}`,
          DebugLevel.DETAIL,
        );
        if (advisor) {
          sendResponse(new Response(advisor).serialize());
        } else {
          sendResponse(new Response('false').serialize());
        }
        break;
      }
      case 'REFRESH_ADVISOR': {
        const advisorId = request.text;
        const refreshed = await advisorMgr.refreshAdvisor(advisorId);
        const baseInfo = advisorMgr.getBaseInfo(advisorId);
        log(
          `refreshAdvisor: ${JSON.stringify(refreshed)} id: ${advisorId} baseInfo: ${baseInfo}`,
          DebugLevel.DETAIL,
        );
        if (isFetchError(refreshed)) {
          const fetchError = refreshed as FetchError;
          sendResponse(new Response(fetchError).serialize());
        } else if (refreshed === true && baseInfo) {
          sendResponse(new Response(baseInfo).serialize());
        } else if (refreshed === false) {
          sendResponse(new Response('false').serialize());
        } else {
          // shouldn't happen in any normal case
          log(
            `unexpected refreshAdvisor response: ${refreshed}`,
            DebugLevel.ERROR,
          );
          sendResponse(new Response('false').serialize());
        }
        break;
      }
      case 'LIST_BASE_INFOS': {
        const baseInfos = advisorMgr.listBaseInfos();
        log(
          `getting baseInfos: ${JSON.stringify(baseInfos)}`,
          DebugLevel.DETAIL,
        );
        sendResponse(new Response(baseInfos).serialize());
        break;
      }
      case 'GET_NEW_ADVISORS': {
        const newAdvisors: ReviewSummary[] = getNewAdvisors();
        log(
          `getting new advisors: ${JSON.stringify(newAdvisors)}`,
          DebugLevel.DETAIL,
        );
        sendResponse(new Response(newAdvisors).serialize());
        break;
      }
      default:
        log(`command not recognized: ${request.command}`, DebugLevel.ERROR);
        sendResponse(
          new Response(
            {},
            `command not recognized: ${request.command}`,
          ).serialize(),
        );
    }
  } catch (e: unknown) {
    if (e instanceof Error) {
      log(`error: ${e.message}`, DebugLevel.ERROR);
      sendResponse(new Response({}, e.message).serialize());
    } else {
      log(
        `unknown error in processMessage: ${JSON.stringify(e)}`,
        DebugLevel.ERROR,
      );
      sendResponse(
        new Response({}, 'unknown error in processMessage').serialize(),
      );
    }
  }
}

function getNewAdvisors() {
  const token = makeToken(normalizeSchemaKey('type=IAdvisor'));
  const reviewSummaries = advisorMgr.getReviews([token]);
  log(`getNewAdvisors: ${JSON.stringify(reviewSummaries)}`, DebugLevel.DETAIL);
  // these are passed out with the summary clauses matching the titles of the
  // reviews, which is the expectations on a "type" query. For IAdvisors, we
  // can be more specific and use the advisor id in the url as the clause,
  // which is also a better check for whether the advisor is already present.
  const newAdvisors = new Map<string, ReviewSummaryImp>();
  for (const reviewSummary of reviewSummaries) {
    for (const review of reviewSummary.reviews) {
      // look through the review sites for the first one with an advisor id
      let advisorId = '';
      for (const site of review.review.sites ?? []) {
        const tmpAdvisorId = getAdvisorId(site);
        if (tmpAdvisorId.length > 0) {
          advisorId = tmpAdvisorId;
          break;
        }
      }
      if (advisorId.length === 0) {
        // broken reviews are possible, skip them
        continue;
      }
      if (advisorMgr.hasAdvisor(advisorId)) {
        // we already have this advisor
        continue;
      }
      if (!newAdvisors.has(advisorId)) {
        newAdvisors.set(
          advisorId,
          new ReviewSummaryImp(review.review.title, review),
        );
      } else {
        const existing = newAdvisors.get(advisorId);
        if (existing) {
          existing.add(review);
        }
      }
    }
  }
  return [...newAdvisors.values()];
}

function getOrderedKeys(pageInfo: PageInfo): string[] {
  const keys: string[] = [];
  for (const schemaInst of pageInfo.schemaInsts) {
    for (const key of schemaInst.keys) {
      if (keys.indexOf(key) === -1) {
        keys.push(key);
      }
    }
  }
  // site keys come last
  const siteKeys = tokenizeUrl(pageInfo.url);
  for (const key of siteKeys) {
    if (keys.indexOf(key) === -1) {
      keys.push(key);
    }
  }
  return keys;
}

async function processPageInfo(
  pageInfoVal: PageInfo,
  tabId: number,
): Promise<boolean> {
  const reviewSummaries = advisorMgr.getReviews(getOrderedKeys(pageInfoVal));
  if (reviewSummaries.length > 0) {
    log(
      `found ${reviewSummaries.length} reviews for page ${pageInfoVal.url}`,
      DebugLevel.DETAIL,
    );
    for (const reviewSummary of reviewSummaries) {
      log(`review: ${JSON.stringify(reviewSummary)}`, DebugLevel.DETAIL);
    }
  }
  // record the data so we can share it with the popup if it asks for it
  tabDataMap.set(tabId, {pageInfo: pageInfoVal, reviews: reviewSummaries});
  const len = Math.min(reviewSummaries.length, 3);
  const ratings: number[] = [];
  for (let i = 0; i < len; i++) {
    ratings.push(Math.round(reviewSummaries[i].rating));
  }
  if (ratings.length > 0) {
    const text = ratings.join('');
    log(`ratings: ${text}`, DebugLevel.DETAIL);
    await setBadgeInfo(text, ratingColorRGBA(reviewSummaries[0].rating), tabId);
  } else {
    await clearBadgeInfo(tabId);
  }
  await sendPageChanged(pageInfoVal.url, tabId);
  return true;
}

async function clearBadgeInfo(tabIdValue: number) {
  const ratingColor = ratingColorRGBA(2.5);
  await chrome.action.setBadgeBackgroundColor({
    tabId: tabIdValue,
    color: [ratingColor[0], ratingColor[1], ratingColor[2], ratingColor[3]],
  });
  await chrome.action.setBadgeText({tabId: tabIdValue, text: ''});
  await chrome.action.setTitle({tabId: tabIdValue, title: ''});
}

async function setBadgeInfo(
  ratings: string,
  ratingColor: number[],
  tabIdValue: number,
) {
  await chrome.action.setBadgeBackgroundColor({
    tabId: tabIdValue,
    color: [ratingColor[0], ratingColor[1], ratingColor[2], ratingColor[3]],
  });
  await chrome.action.setBadgeText({tabId: tabIdValue, text: ratings});
  await chrome.action.setTitle({
    tabId: tabIdValue,
    title: 'ratings: ' + ratings,
  });
}

// use this for getting the tab id where the popup is calling from. The sender
// is null when the popup calls the background script.
async function getCurrentTabId() {
  const queryOptions = {active: true, lastFocusedWindow: true};
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  const [tab] = await chrome.tabs.query(queryOptions);
  const tabId = tab?.id ?? -1;
  log(`getCurrentTabId (from popup): ${tabId}`, DebugLevel.DETAIL);
  return tabId;
}

// tell a sidePanel (if there is one) that the page changed
async function sendPageChanged(url: string, tabId: number) {
  try {
    log(
      `sending PAGE_CHANGED to tabId: ${tabId} for url: ${url}`,
      DebugLevel.DETAIL,
    );
    const pageChanged: PageChanged = {url, tabId};
    const raw = await chrome.runtime.sendMessage(
      new Request('PAGE_CHANGED', pageChanged).serialize(),
    );
    const success = Response.fromSerialized(raw).getText();
    log(`pageChanged success: ${success}`, DebugLevel.DETAIL);
  } catch (error) {
    let errorStr = 'unknown error pulling pageInfo';
    if (error instanceof Error) {
      errorStr = error.message;
    }
    log(`error send page changed: ${errorStr}`, DebugLevel.ERROR);
  }
}

//for listening any message which comes from runtime
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  processMessage(request, sender, sendResponse);
  return true; // return true to indicate response is asynchronous
});

// keep extension running in background
// see https://stackoverflow.com/questions/66618136/persistent-service-worker-in-chrome-extension/66618269#66618269
function keepAlive() {
  const now = new Date();
  log(`keepAlive ${now.toString()}`, DebugLevel.DETAIL);
  setInterval(chrome.runtime.getPlatformInfo, 20e3);
}
chrome.runtime.onStartup.addListener(keepAlive);
keepAlive();

// this fires to check the external cloud functions as to whether
// the advisors need to be updated.
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'newAdvisors') {
    const advisorIds = advisorMgr.listAdvisorIds();
    httpFetchAdvisors(advisorIds, advisorMgr, PERIOD_IN_MINUTES, false);
  }
});
