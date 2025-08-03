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
 * @fileoverview Support code for unit tests
 */

import {Review} from './Review';
import {CoorSpec, ReviewLoc} from './ReviewLoc';

/** generates a random int between 0 -> max */
export function randomInt(max: number): number {
  const val = Math.min(max, Math.floor(Math.random() * (max + 1.0)));
  // console.log(val);
  return val;
}

/** randomly returns true or false */
export function randomCheck(): boolean {
  if (randomInt(1) === 0) return false;
  return true;
}

/**
 * returns a random entry from the input array
 * @param vals - the array of values to draw from
 * @return - a random entry from the input array
 */
export function randomEntry<Type>(vals: Type[]): Type {
  return vals[randomInt(Math.max(0, vals.length - 1))];
}

/**
 * returns a random set of entries from the input array
 * @param vals - the array of values to draw from
 * @return - a random set of entries from the input array
 */
export function randomEntries<Type>(vals: Type[]): Type[] {
  const ret: Type[] = [];
  let num = randomInt(vals.length);
  if (num === 0 && vals.length) {
    num = 1;
  }
  for (let i = 0; i < num; i++) {
    const tmp: Type = randomEntry(vals);
    if (ret.indexOf(tmp) === -1) {
      ret.push(tmp);
    }
  }
  return ret;
}

/** Location opt */
export enum ReviewLocOpt {
  US_SPECIFIC, // add US as country
  CA_SPECIFIC, // add CA as state
  SF_SPECIFIC, // add san francisco city
  SF_BARE_SPECIFIC, // add san francisco city (with no state)
  SC_SPECIFIC, // add santa cruz coor
  CTRY,
  STATE,
  CITY,
  COOR,
}

/** make a random set of location options */
export function makeRandomLocOpt(): ReviewLocOpt[] {
  const locOpt: ReviewLocOpt[] = [];
  if (randomCheck()) {
    locOpt.push(ReviewLocOpt.US_SPECIFIC);
  } else {
    locOpt.push(ReviewLocOpt.CTRY);
  }
  if (randomCheck()) {
    locOpt.push(ReviewLocOpt.STATE);
  }
  if (randomCheck()) {
    locOpt.push(ReviewLocOpt.CITY);
  }
  if (randomCheck()) {
    locOpt.push(ReviewLocOpt.COOR);
  }
  return locOpt;
}

/** make a review loc */
export function makeReviewLoc(opts: ReviewLocOpt[]): ReviewLoc {
  const rLoc: ReviewLoc = {};

  const ctrys = ['US', 'FR', 'DE', 'GR', 'EG', 'CN', 'IN', 'BR'];
  const states = ['CA', 'TX', 'WA', 'OR', 'NY', 'IL', 'KY', 'TN'];
  const cities = [
    'san francisco',
    'dallas',
    'new york',
    'los angeles',
    'boston',
    'chicago',
  ];
  const coors: CoorSpec[] = [
    {lat: 38.96, long: -119.98}, // lake tahoe
    {lat: 37.87, long: -122.98}, // berkeley
    {lat: 36.97, long: -122.03}, // santa cruz
  ];
  for (const opt of opts) {
    switch (opt) {
      case ReviewLocOpt.US_SPECIFIC:
        rLoc.countries = ['US'];
        break;
      case ReviewLocOpt.CA_SPECIFIC:
        rLoc.countries = ['US'];
        rLoc.regions = ['CA'];
        break;
      case ReviewLocOpt.SF_SPECIFIC:
        rLoc.countries = ['US'];
        rLoc.regions = ['CA'];
        rLoc.localities = ['san francisco'];
        break;
      case ReviewLocOpt.SF_BARE_SPECIFIC:
        rLoc.localities = ['san francisco'];
        break;
      case ReviewLocOpt.SC_SPECIFIC:
        rLoc.coors = [{lat: 36.97, long: -122.03}];
        break;
      case ReviewLocOpt.CTRY:
        rLoc.countries = [randomEntry(ctrys)];
        break;
      case ReviewLocOpt.STATE:
        rLoc.regions = randomEntries(states);
        break;
      case ReviewLocOpt.CITY:
        rLoc.localities = randomEntries(cities);
        break;
      case ReviewLocOpt.COOR:
        rLoc.coors = randomEntries(coors);
        break;
      default:
        break;
    }
  }
  return rLoc;
}

/** Options for making a review */
export enum ReviewOpt {
  BRANDS,
  GTINS,
  SITES,
  CATS,
  KWS,
  ANTI_KWS,
  LOCS,
}

/** make a fake review for testing */
export function makeReview(
  opts: ReviewOpt[],
  locOpts: ReviewLocOpt[] = [],
): Review {
  // add LOCS if passing non-empty LOCS spec
  if (opts.indexOf(ReviewOpt.LOCS) === -1 && locOpts.length) {
    opts.push(ReviewOpt.LOCS);
  }
  const titles = ['good item', 'great item', 'super item'];
  const contents = [
    'buy this amazing item',
    'has best value',
    'super value here on this item',
  ];
  const times = [
    '2020-12-26T22:19:12Z',
    '2021-03-01T13:10:04Z',
    '2021-06-30T03:00:00Z',
  ];
  const ratings = [0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 1.67, 4.9];
  const review: Review = {
    title: randomEntry(titles),
    content: randomEntry(contents),
    rating: randomEntry(ratings),
    type: 'Product',
    keys: [],
    sites: [],
    kw: [],
    akw: [],
    dt: new Date(randomEntry(times)).getTime() / 1000,
  };

  const brands = [
    'product.brand.name=shoeb1',
    'product.brand.name=shoeb3',
    'product.brand.name=ge',
    'product.brand.name=gm',
    'product.brand.name=tesla',
    'product.brand.name=bestbuy',
    'product.brand.name=goodyear',
    'product.brand.name=apple',
  ];
  const gtins = [
    'product.gtin=04012345123456',
    'product.gtin=05012345123456',
    'product.gtin=04612345123456',
    'product.gtin=07012345123456',
    'product.gtin=01012345123456',
    'product.gtin=04012345123456',
  ];
  const sites = [
    'site=shoeb1.com',
    'site=shoeb3.com',
    'site=ge.com',
    'site=gm.com',
    'site=tesla.com',
    'site=bestbuy.com',
    'site=goodyear.com',
  ];
  const cats = [
    'Manufacture of ice cream',
    'Manufacture of breakfast cereals and cereals-based food',
    'Tea processing',
    'Manufacture of beer',
  ];
  const kws = ['retail', 'fashion', 'oil', 'fast food'];
  const akws = ['ice cream'];
  for (const opt of opts) {
    switch (opt) {
      case ReviewOpt.BRANDS:
        review.keys.push(randomEntry(brands));
        break;
      case ReviewOpt.GTINS:
        review.keys.push(randomEntry(gtins));
        break;
      case ReviewOpt.CATS:
        if (review.kw === undefined) {
          review.kw = [];
        }
        review.kw.push(randomEntry(cats));
        break;
      case ReviewOpt.SITES:
        if (review.sites === undefined) {
          review.sites = [];
        }
        review.sites.push(randomEntry(sites));
        break;
      case ReviewOpt.KWS:
        if (review.kw === undefined) {
          review.kw = [];
        }
        review.kw.push(randomEntry(kws));
        break;
      case ReviewOpt.ANTI_KWS:
        if (review.akw === undefined) {
          review.akw = [];
        }
        review.akw.push(randomEntry(akws));
        break;
      case ReviewOpt.LOCS:
        review.locs = [makeReviewLoc(locOpts)];
        break;
      default:
        break;
    }
  }
  return review;
}
