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
 * @fileoverview  implements BaseInfo for advisor. The basic set of information
 * about an advisor, without the reviews.
 */

import {deepEqual} from 'fast-equals';
import {BaseInfo, IconData} from './BaseInfo';
import {copyBool, copyNum, copyUpTo} from './Common';
import {
  MAX_CUSTOM_STR_LEN,
  MAX_DISPLAY_NAME_LEN,
  MAX_ICON_SETTING_LEN,
  MAX_LONG_TEXT_LEN,
  MAX_TEXT_LEN,
  MAX_URL_LEN,
} from './Constants';
import {FetchError} from './FetchError';

/**
 * BaseInfo for advisor. The basic set of information about an advisor, without
 * the reviews.
 */
export class BaseInfoImp implements BaseInfo {
  // id of advisor. Should be unique, but could clash if provided by outside
  // users
  id = '';

  // name as it appears for advisor, need not be unique
  n = '';

  // path or url to icon
  iconData: IconData = {};

  // marked up description of the advisor
  a = '';

  // url that links to the advisors home page
  hp = '';

  // rating of this advisor by the user [0-5]
  r = 0;

  // review prefix, applied to all reviews in case there is a common explanation
  // of methods and what not
  rp = '';

  // review suffix, applied to all reviews in case there is a common explanation
  // of methods and what not
  rs = '';

  // timestamp of last update as unix time
  ts = 0;

  // incremental timestamp of last update as unix time
  incrTs = 0;

  // timestamp of last check as unix time
  checkTs = 0;

  // last successful check as unix time
  lastGoodTs = 0;

  // last error on sync
  lastError: FetchError | undefined = undefined;

  // auto sync flag
  autoSync = false;

  // number of reviews
  nr = 0;

  // user has consented to the terms of use
  consent = false;

  // consent text, for display
  consentText = '';

  // directory opt in - true means the user is ok with being reviewed
  // by other users and being included in directories
  directory = false;

  // this current extension user is the owner of this advisor
  me = false;

  // external AdvsiorDataInt will come through this flow and have their
  // input checked and sanitized for BaseInfo values.
  constructor(data: BaseInfo | null = null) {
    if (data !== null) {
      this.id = copyUpTo(data.id, MAX_TEXT_LEN);
      this.n = copyUpTo(data.n, MAX_DISPLAY_NAME_LEN);
      this.iconData = BaseInfoImp.copyIconData(data.iconData);
      this.a = copyUpTo(data.a, MAX_LONG_TEXT_LEN);
      this.hp = copyUpTo(data.hp ?? '', MAX_URL_LEN);
      this.r = copyNum(data.r);
      this.rp = copyUpTo(data.rp ?? '', MAX_TEXT_LEN);
      this.rs = copyUpTo(data.rs ?? '', MAX_TEXT_LEN);
      this.ts = copyNum(data.ts);
      this.incrTs = copyNum(data.incrTs);
      this.nr = copyNum(data.nr);
      this.consent = copyBool(data.consent);
      this.consentText = copyUpTo(data.consentText ?? '', MAX_TEXT_LEN);
      this.directory = copyBool(data.directory);
      // not set externally. Managed by a wipeNonExternalFields() method
      this.checkTs = copyNum(data.checkTs);
      this.lastGoodTs = copyNum(data.lastGoodTs);
      this.lastError = data.lastError; // not set externally, so not a sizing concern
      this.autoSync = copyBool(data.autoSync);
      this.me = copyBool(data.me);
    }
  }

  // needs to match copied fields in AdvisorMgr.matchSettings
  static wipeNonExternalFields(bInfo: BaseInfo): BaseInfo {
    const bInfoImp = new BaseInfoImp(bInfo);
    bInfoImp.checkTs = 0;
    bInfoImp.lastGoodTs = 0;
    // note, lastError is not size checked since it is cleared here
    bInfoImp.lastError = undefined;
    bInfoImp.autoSync = false;
    bInfoImp.r = 0;
    bInfoImp.me = false;
    return bInfoImp;
  }

  // copyIconData is a copy of the iconData in BaseInfo, but with the
  // url/path replaced with a copyUpTo() call.
  static copyIconData(iconData: IconData): IconData {
    const retVal: IconData = {};
    if (iconData.iconUrl) {
      retVal.iconUrl = copyUpTo(iconData.iconUrl, MAX_URL_LEN);
    }
    if (iconData.iconName) {
      retVal.iconName = copyUpTo(iconData.iconName, MAX_ICON_SETTING_LEN);
    }
    if (iconData.iconText) {
      retVal.iconText = copyUpTo(iconData.iconText, MAX_CUSTOM_STR_LEN);
    }
    if (iconData.font) {
      retVal.font = copyUpTo(iconData.font, MAX_ICON_SETTING_LEN);
    }
    if (iconData.color) {
      retVal.color = copyUpTo(iconData.color, MAX_ICON_SETTING_LEN);
    }
    if (iconData.backgroundColor) {
      retVal.backgroundColor = copyUpTo(
        iconData.backgroundColor,
        MAX_ICON_SETTING_LEN,
      );
    }
    return retVal;
  }

  // checks any BaseInfo instance, not just those of this type
  static isOk(bInfo: BaseInfo): boolean {
    // TODO - can add a strong check on the type of an id in a spreadsheet
    if (bInfo.id === '') return false;
    return true;
  }

  // checks if two BaseInfos are about the same
  // will not check timestamps if one is unset
  static isSame(a: BaseInfo, b: BaseInfo): boolean {
    // for testing, allow that sometimes the ts is unset
    const tsIsSame =
      (a.ts ?? 0) === (b.ts ?? 0) || (a.ts ?? 0) === 0 || (b.ts ?? 0) === 0;
    return (
      a.id === b.id &&
      a.n === b.n &&
      deepEqual(a.iconData, b.iconData) &&
      a.a === b.a &&
      (a.hp ?? '') === (b.hp ?? '') &&
      (a.r ?? 0) === (b.r ?? 0) &&
      (a.rp ?? '') === (b.rp ?? '') &&
      (a.rs ?? '') === (b.rs ?? ``) &&
      tsIsSame
    );
  }
}
