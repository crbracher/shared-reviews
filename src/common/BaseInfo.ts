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
 * @fileoverview This gives the base info for an advisor, without the review
 * content
 */

import {FetchError} from './FetchError';

/**
 * BaseInfo for advisor. The basic set of information about an advisor, without
 * the reviews.
 */
export declare interface BaseInfo {
  // id of advisor, must be unique. Will overwrite each other
  id: string;

  // name as it appears for advisor, need not be unique
  n: string;

  // icon data for advisor. Determines how the icon is displayed for the advisor
  // see interface below
  iconData: IconData;

  // marked up description of the advisor
  a: string;

  // url that links to the advisors home page
  hp?: string;

  // review prefix, applied to all reviews in case there is a common explanation
  // of methods and what not
  rp?: string;

  // review suffix, applied to all reviews in case there is a common explanation
  // of methods and what not
  rs?: string;

  // timestamp of last base update as unix time
  ts?: number;

  // timestamp of the last incremental update as unix time.
  // Note that 0 means that all of the data is from the base update.
  incrTs?: number;

  // timestamp of last check as unix time (computed by the server) (not external)
  checkTs?: number;

  // last successful check as unix time (computed by the server) (not external)
  lastGoodTs?: number;

  // last error when doing a fetch (not external)
  lastError?: FetchError;

  // auto-sync on off (set in app by user) (not external)
  autoSync?: boolean;

  // the rating of this advisor, provided by the end user. [0-5]. Set in app by
  // user (not external)
  r?: number;

  // number of reviews. captured here for convenience from the actual reviews
  nr?: number;

  // user has consented to the terms of use
  consent?: boolean;

  // consent text, for display
  consentText?: string;

  // directory opt in - true means the user is ok with being reviewed
  // by other users and being included in directories
  directory?: boolean;

  // this current extension user is the owner of this advisor (not external)
  me?: boolean;
}

/** icon data for advisor. Determines how the icon is displayed */
export declare interface IconData {
  // looking for one of these to be set. Listed in order of application
  // in case multiple are set. If none are set, a default snippet will be used
  // based on the advisor name.

  // icon url - the image that will be shown
  iconUrl?: string;

  // icon name - the name of the mat-icon to show (see https://material.io/icons)
  // color and backgroundColor will apply
  iconName?: string;

  // a 5 character long snippet of text to show.
  // font, color and backgroundColor will apply
  iconText?: string;

  // font to use for the text snippet
  font?: string;

  // colors from https://htmlcolorcodes.com/color-names/
  color?: string;
  backgroundColor?: string;
}
