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
 * @fileoverview content script for extension. Looks to find the brand and product data for a single product
 */

/// <reference types="@types/chrome" />

import {DebugLevel, log, normalizeUrl, setDebugLevel} from './common/Common';
import {extract, getSchemaType} from './common/Extractor';
import {PageInfoImp} from './common/PageInfoImp';
import {Request} from './common/Request';
import {Response} from './common/Response';
import {SchemaInst} from './common/SchemaInst';
import {SchemaTransformInt} from './common/SchemaTransformInt';

setDebugLevel(DebugLevel.DETAIL);
init();

async function init() {
  const url = normalizeUrl(`${window.location}`) ?? '';
  log(`in content script on site: ${url}`, DebugLevel.INFO);
  const pageInfo = new PageInfoImp(url);
  await processPageInfo(pageInfo);
  await sendPageInfo(pageInfo);
}

async function processMessage(
  // tslint:disable-next-line:no-any
  message: any,
  sender: chrome.runtime.MessageSender,
  // tslint:disable-next-line:no-any
  sendResponse: (response?: any) => void,
) {
  setDebugLevel(DebugLevel.DETAIL);
  // max length of log contents
  const LOG_LEN = 600;
  try {
    const request = Request.fromSerialized(message);
    log(
      `processMessage with command: ${JSON.stringify(request).substring(
        0,
        LOG_LEN,
      )} from ${JSON.stringify(sender)}`,
      DebugLevel.DETAIL,
    );
    switch (request.command) {
      case 'GET_LOCAL_PAGE_INFO': {
        const url = normalizeUrl(`${window.location}`) ?? '';
        log(`in content script on site: ${url}`, DebugLevel.INFO);
        const pageInfo = new PageInfoImp(url);
        const FOR_DISPLAY = true;
        await processPageInfo(pageInfo, FOR_DISPLAY);
        log(`returning pageInfo: ${pageInfo.toString()}}`, DebugLevel.DETAIL);
        sendResponse(new Response(pageInfo).serialize());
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

//for listening any message which comes from runtime
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  processMessage(request, sender, sendResponse);
  return true; // return true to indicate response is asynchronous
});

// get the schema transforms for the types found on the page
async function getSchemaTransforms(
  types: string[],
): Promise<Map<string, SchemaTransformInt>> {
  log(
    `pulling schema templates from backend for types: ${types}`,
    DebugLevel.DETAIL,
  );
  const transforms = new Map<string, SchemaTransformInt>();
  if (types.length === 0) {
    return transforms;
  }
  try {
    const raw = await chrome.runtime.sendMessage(
      new Request('GET_SCHEMA_TRANSFORMS', {}, types.join(',')).serialize(),
    );
    log(
      `raw response to refreshing advisor: ${JSON.stringify(raw)}`,
      DebugLevel.DETAIL,
    );
    const response = Response.fromSerialized(raw);
    const transformList = response.getPayload() as SchemaTransformInt[];
    if (transformList && transformList.length > 0) {
      for (const transform of transformList) {
        log(
          `pulled transform: ${JSON.stringify(transform)}`,
          DebugLevel.DETAIL,
        );
        transforms.set(transform.type, transform);
      }
    } else {
      log(`no transforms found`, DebugLevel.ERROR);
    }
  } catch (e: unknown) {
    log(`error getting transforms: ${JSON.stringify(e)}`, DebugLevel.DETAIL);
  }
  return transforms;
}

// get the schema.org data from the page and add it to the pageInfo object
// also get the schema transforms for the types found on the page.
// if forDisplay is true, gather additional data that will be displayed in the popup.
async function processPageInfo(pageInfo: PageInfoImp, forDisplay = false) {
  // read the schema.org page info on the page.
  const schemaObjs = extract();

  // get list of the transforms types from the page.
  const transformTypes = new Set<string>();
  for (const schemaObj of schemaObjs) {
    const type = getSchemaType(schemaObj);
    if (type !== '') {
      transformTypes.add(type);
    }
  }

  // get schema transforms for the types found on the page.
  const pageTransforms = await getSchemaTransforms([...transformTypes]);

  // add the schema.org page info to the pageInfo object.
  for (const schemaObj of schemaObjs) {
    const type = getSchemaType(schemaObj);
    if (type !== '' && pageTransforms.has(type)) {
      const transform = pageTransforms.get(type);
      if (transform) {
        const schemaInst = new SchemaInst(
          type,
          schemaObj,
          transform,
          forDisplay,
        );
        log(
          `adding schemaInst: ${JSON.stringify(schemaInst)}`,
          DebugLevel.DETAIL,
        );
        pageInfo.addInst(schemaInst);
      } else {
        log(`broken transform map found for type: ${type}`, DebugLevel.DETAIL);
      }
    } else if (type !== '' && forDisplay) {
      const schemaInst = new SchemaInst(
        type,
        schemaObj,
        SchemaInst.dummyTransform(type),
        forDisplay,
      );
      log(
        `adding untransformed schemaInst for display: ${JSON.stringify(schemaInst)}`,
        DebugLevel.DETAIL,
      );
      pageInfo.addInst(schemaInst);
    } else {
      log(`no transform found for type: ${type}`, DebugLevel.DETAIL);
    }
  }
  log(`reading pageInfo: ${JSON.stringify(pageInfo)}`, DebugLevel.DETAIL);
}

// send page info to background script for processing.
// only the background script can access the advisor data.
async function sendPageInfo(pageInfo: PageInfoImp) {
  try {
    // process every page since the site might match a review
    const raw = await chrome.runtime.sendMessage(
      new Request('PROCESS_PAGE_INFO', pageInfo).serialize(),
    );
    log(
      `raw response to sending pageInfo ${JSON.stringify(raw)}`,
      DebugLevel.DETAIL,
    );
    const processedStr = Response.fromSerialized(raw).getText();
    const processed = processedStr === 'true';
    if (processed) {
      log('BE processed pageInfo', DebugLevel.DETAIL);
    } else {
      log('BE failed to process pageInfo', DebugLevel.ERROR);
    }
  } catch (error) {
    if (error instanceof Error) {
      log('error sending pageInfo: ' + error.message, DebugLevel.ERROR);
    } else {
      log('unknown error sending pageInfo', DebugLevel.ERROR);
    }
  }
}
