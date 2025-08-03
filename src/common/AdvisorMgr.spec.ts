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

import { TestBed } from '@angular/core/testing';

import {deepEqual} from 'fast-equals';
import {AdvisorDataInt} from './AdvisorDataInt';
import {
  AdvisorMgr,
  DO_MATCH_SETTINGS,
  DO_NOT_MATCH_SETTINGS,
} from './AdvisorMgr';
import {BaseInfo} from './BaseInfo';
import {BaseInfoImp} from './BaseInfoImp';
import {DebugLevel, log, makeToken, setDebugLevel} from './Common';
import {FeedQuery} from './FeedQuery';
import {Review} from './Review';
import {ReviewImp} from './ReviewImp';
import {SchemaTransformInt, cloneTransform} from './SchemaTransformInt';
import {getDefaultTransforms} from './SchemaTransformIntDefaults';
import {SystemTest} from './SystemTest';

const NUM_DEFAULT_TRANSFORMS = getDefaultTransforms().length;

function reviewComp(r1: Review, r2: Review) {
  log(
    'reviewComp duplicating ReviewImps (in case reading logs)',
    DebugLevel.DETAIL,
  );
  const r1Imp = new ReviewImp();
  r1Imp.assign(r1);
  const r2Imp = new ReviewImp();
  r2Imp.assign(r2);
  return deepEqual(r1Imp, r2Imp);
}

function makeProductToken(key: string) {
  return makeToken(key);
}

describe('AdvisorMgr unit tests', () => {
  setDebugLevel(DebugLevel.DETAIL);
  let advisorMgr: AdvisorMgr;
  const systemTest = new SystemTest();

  it('create advisorMgr', () => {
    advisorMgr = new AdvisorMgr(systemTest);
  });

  it('init advisorMgr', async () => {
    const check = await advisorMgr.init();
    expect(check).toEqual(true);
  });

  it('check getSystem on AdvisorMgr', () => {
    const systemTest = advisorMgr.getSystem();
    expect(systemTest instanceof SystemTest).toEqual(true);
  });

  it('check no advisors', () => {
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(0);
  });

  // declared in main scope for comparison testing
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 5,
  };
  const shoeb1BrandKey = 'brand.name=shoeb1';
  const shoeb1R1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 1003,
    type: 'Product',
    keys: [shoeb1BrandKey],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const shoeb2BrandKey = 'brand.name=shoeb2';
  const shoeb2R1: Review = {
    title: 'shoeb2 is good',
    content: 'review contents shoeb2',
    rating: 3.5,
    dt: 1002,
    type: 'Product',
    keys: [shoeb2BrandKey],
    kw: ['shoes', 'running shoes', 'shoeb2 shoes'],
  };
  const prodTransform: SchemaTransformInt = {
    type: 'Product',
    keys: ['gtin12', 'asin', 'sku', 'mpn', 'keywords'],
    details: {
      'name': 'name of product',
      'description': 'description of product',
      'image': 'image of product',
    },
    sortKey: 5,
  };
  const crumbTransform: SchemaTransformInt = {
    type: 'BreadcrumbList',
    keys: ['itemListElement.0.name', 'itemListElement.1.name'],
    details: {
      'itemListElement.0.item': 'Newspaper Link',
      'itemListElement.1.item': 'Newspaper Link',
    },
    sortKey: 1,
  };
  it('check add advisors', async () => {
    const data: AdvisorDataInt = {
      baseInfo: biData,
      reviews: [shoeb1R1, shoeb2R1],
      transforms: [prodTransform, crumbTransform],
    };
    const updated = await advisorMgr.upsertAdvisor(data, DO_NOT_MATCH_SETTINGS);
    expect(updated).toEqual(true);
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(1);
    expect(BaseInfoImp.isSame(advisors[0].baseInfo, biData)).toEqual(true);
    expect(advisors[0].reviews.length).toEqual(2);
    expect(reviewComp(advisors[0].reviews[0], shoeb1R1)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[1], shoeb2R1)).toEqual(true);
    const transforms = advisorMgr.listSchemaTransforms();
    // picking up default schemas now as well.
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform)).toEqual(true);
          break;
        case 'BreadcrumbList':
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform)).toEqual(true);
          break;
        default:
          // will come here for the default schemas which are not part of the test
          break;
      }
    }
    expect(testSchemaCount).toEqual(2);
  });

  it('check newly created advisorMgr should have advisor (tests storage)', async () => {
    const advisorMgrTmp = new AdvisorMgr(systemTest);
    const check = await advisorMgrTmp.init();
    expect(check).toEqual(true);

    // after init, new advisor mgr should have the advisor
    const advisors = advisorMgrTmp.listAdvisors();
    expect(advisors.length).toEqual(1);
    expect(BaseInfoImp.isSame(advisors[0].baseInfo, biData)).toEqual(true);
    expect(advisors[0].reviews.length).toEqual(2);
    expect(reviewComp(advisors[0].reviews[0], shoeb1R1)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[1], shoeb2R1)).toEqual(true);
    const transforms = advisorMgrTmp.listSchemaTransforms();
    // includes default schemas
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform)).toEqual(true);
          break;
        case 'BreadcrumbList':
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform)).toEqual(true);
          break;
        default:
          // might get here from the default schemas
          break;
      }
    }
    expect(testSchemaCount).toEqual(2);
  });
  it('advisorMgr should return shoeb1 review from getReview query', () => {
    const keys = [makeProductToken(shoeb1BrandKey)];
    const results = advisorMgr.getReviews(keys);
    expect(results.length).toEqual(1);
    expect(results[0].sortKey).toEqual(0);
    expect(results[0].clause).toEqual(shoeb1BrandKey);
    expect(results[0].type).toEqual('Product'.toLowerCase());
    expect(results[0].rating).toEqual(2.5);
    expect(results[0].reviews.length).toEqual(1);
    const reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb1R1)).toEqual(true);
  });
  it('advisorMgr should return shoeb2 review from getReview query', () => {
    const keys = [makeProductToken(shoeb2BrandKey)];
    const results = advisorMgr.getReviews(keys);
    expect(results.length).toEqual(1);
    expect(results[0].sortKey).toEqual(0); // first and only key matched
    expect(results[0].clause).toEqual('brand.name=shoeb2');
    expect(results[0].type).toEqual('product');
    expect(results[0].rating).toEqual(3.5);
    expect(results[0].reviews.length).toEqual(1);
    const reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R1)).toEqual(true);
  });
  it('advisorMgr should return reviews from getReview query', () => {
    const keys = [
      makeProductToken(shoeb2BrandKey),
      makeProductToken(shoeb1BrandKey),
    ];
    const results = advisorMgr.getReviews(keys);
    expect(results.length).toEqual(2);

    // shoeb2 wil come first, since its key was first in keys (passed arg)
    const shoeb2 = results[0];
    expect(shoeb2.sortKey).toEqual(0);
    expect(shoeb2.clause).toEqual('brand.name=shoeb2');
    expect(shoeb2.type).toEqual('Product'.toLowerCase());
    expect(shoeb2.rating).toEqual(3.5);
    expect(shoeb2.reviews.length).toEqual(1);
    let reviewExt = shoeb2.reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R1)).toEqual(true);

    // shoeb1 wil come second, since its key was second in keys (passed arg)
    const shoeb1 = results[1];
    expect(shoeb1.sortKey).toEqual(1);
    expect(shoeb1.clause).toEqual('brand.name=shoeb1');
    expect(shoeb1.type).toEqual('Product'.toLowerCase());
    expect(shoeb1.rating).toEqual(2.5);
    expect(shoeb1.reviews.length).toEqual(1);
    reviewExt = shoeb1.reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb1R1)).toEqual(true);
  });

  // add another advisor
  // declared in main scope for comparison testing
  const biData2: BaseInfo = {
    id: 'test2',
    n: 'bad advisor',
    iconData: {iconUrl: 'url of icon2'},
    a: 'marked up description of advisor2',
    r: 1,
  };
  const shoeb1R2: Review = {
    title: 'shoeb1 is bad',
    content: 'review contents shoeb12',
    rating: 1.0,
    dt: 2003,
    type: 'Product',
    keys: [shoeb1BrandKey],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const shoeb2R2: Review = {
    title: 'shoeb2 is terrible',
    content: 'review contents shoeb22',
    rating: 0.5,
    dt: 2002,
    type: 'Product',
    keys: [shoeb2BrandKey],
    kw: ['shoes', 'running shoes', 'shoeb2 shoes'],
  };
  const skuKey = 'sku=sku1, sku2, sku3';
  const skuR2: Review = {
    title: 'good shoeb2 skus',
    content: 'review contents good skus',
    rating: 4.5,
    dt: 2001,
    type: 'Product',
    keys: [skuKey + ';' + shoeb2BrandKey],
    kw: ['shoeb2 shoes'],
  };
  const prodTransform1: SchemaTransformInt = {
    type: 'Product',
    keys: ['gtin12', 'asin', 'sku', 'mpn', 'keywords'],
    details: {
      'name': 'name of product',
      'description': 'description of product',
      'image': 'image of product',
    },
    sortKey: 5,
  };
  const crumbTransform1: SchemaTransformInt = {
    type: 'BreadcrumbList',
    keys: ['itemListElement.0.name', 'itemListElement.1.name'],
    details: {
      'itemListElement.0.item': 'Newspaper Link',
      'itemListElement.1.item': 'Newspaper Link',
    },
    sortKey: 1,
  };
  const newsTransform1 = {
    type: 'NewsArticle',
    keys: ['author.[0-9].name'],
    details: {
      'headline': 'Newspaper headline',
      'publisher.name': 'publisher',
    },
    sortKey: 1,
  };
  it('check add second advisor', async () => {
    const data: AdvisorDataInt = {
      baseInfo: biData2,
      reviews: [shoeb1R2, shoeb2R2, skuR2],
      transforms: [prodTransform1, crumbTransform1, newsTransform1],
    };
    const updated = await advisorMgr.upsertAdvisor(data, DO_NOT_MATCH_SETTINGS);
    expect(updated).toEqual(true);
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(2);
    let advisor = advisors[0];
    expect(BaseInfoImp.isSame(advisor.baseInfo, biData)).toEqual(true);
    expect(advisor.reviews.length).toEqual(2);
    expect(reviewComp(advisor.reviews[0], shoeb1R1)).toEqual(true);
    expect(reviewComp(advisor.reviews[1], shoeb2R1)).toEqual(true);
    advisor = advisors[1];
    expect(BaseInfoImp.isSame(advisor.baseInfo, biData2)).toEqual(true);
    expect(advisor.reviews.length).toEqual(3);
    expect(reviewComp(advisor.reviews[0], shoeb1R2)).toEqual(true);
    expect(reviewComp(advisor.reviews[1], shoeb2R2)).toEqual(true);
    expect(reviewComp(advisor.reviews[2], skuR2)).toEqual(true);

    // test hasAdvisor
    expect(advisorMgr.hasAdvisor(biData.id)).toEqual(true);
    expect(advisorMgr.hasAdvisor(biData2.id)).toEqual(true);
    expect(advisorMgr.hasAdvisor('not an advisor')).toEqual(false);

    const transforms = advisorMgr.listSchemaTransforms();
    // includes test schemas
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          // second advisor has lower rating, so prodTransform remains
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform)).toEqual(true);
          break;
        case 'BreadcrumbList':
          // second advisor has lower rating, so crumbTransform remains
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform)).toEqual(true);
          break;
        case 'NewsArticle':
          // this new transform bubbles up
          testSchemaCount++;
          expect(deepEqual(transforms[i], newsTransform1)).toEqual(true);
          break;
        default:
          // might get here due to default schemas
          break;
      }
    }
    expect(testSchemaCount).toEqual(3);
  });
  it('check newly created advisorMgr should have 2 advisors (tests storage)', async () => {
    const advisorMgrTmp = new AdvisorMgr(systemTest);
    const check = await advisorMgrTmp.init();
    expect(check).toEqual(true);

    // after init, new advisor mgr should have the advisors
    const advisors = advisorMgrTmp.listAdvisors();
    expect(advisors.length).toEqual(2);
    let advisor = advisors[0];
    expect(BaseInfoImp.isSame(advisor.baseInfo, biData)).toEqual(true);
    expect(advisor.reviews.length).toEqual(2);
    expect(reviewComp(advisor.reviews[0], shoeb1R1)).toEqual(true);
    expect(reviewComp(advisor.reviews[1], shoeb2R1)).toEqual(true);
    advisor = advisors[1];
    expect(BaseInfoImp.isSame(advisor.baseInfo, biData2)).toEqual(true);
    expect(advisor.reviews.length).toEqual(3);
    expect(reviewComp(advisor.reviews[0], shoeb1R2)).toEqual(true);
    expect(reviewComp(advisor.reviews[1], shoeb2R2)).toEqual(true);
    expect(reviewComp(advisor.reviews[2], skuR2)).toEqual(true);

    // transforms should be the same as well
    const transforms = advisorMgrTmp.listSchemaTransforms();
    // includes default schemas
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          // second advisor has lower rating, so prodTransform remains
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform)).toEqual(true);
          break;
        case 'BreadcrumbList':
          // second advisor has lower rating, so crumbTransform remains
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform)).toEqual(true);
          break;
        case 'NewsArticle':
          // this new transform bubbles up
          testSchemaCount++;
          expect(deepEqual(transforms[i], newsTransform1)).toEqual(true);
          break;
        default:
          // will get here dues to default schemas
          break;
      }
    }
    expect(testSchemaCount).toEqual(3);
  });
  it('advisorMgr should return shoeb1 reviews from getReview query', () => {
    const orderedKeys = [makeProductToken(shoeb1BrandKey)];
    const results = advisorMgr.getReviews(orderedKeys);
    expect(results.length).toEqual(1);
    expect(results[0].clause).toEqual(shoeb1BrandKey);
    expect(results[0].type).toEqual('Product'.toLowerCase());
    const rating =
      (shoeb1R1.rating * (biData.r ?? 0) + shoeb1R2.rating * (biData2.r ?? 0)) /
      ((biData.r ?? 0) + (biData2.r ?? 0));
    expect(results[0].rating).toEqual(rating);
    expect(results[0].reviews.length).toEqual(2);
    // first listed review will be shoeb1R1 since biData has a higher rating than
    // biData2
    let reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb1R1)).toEqual(true);
    // second is shoeb1R2 from biData2
    reviewExt = results[0].reviews[1];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb1R2)).toEqual(true);
  });
  it('advisorMgr should return shoeb2 reviews from getReview query', () => {
    const orderedKeys = [makeProductToken(shoeb2BrandKey)];
    const results = advisorMgr.getReviews(orderedKeys);
    expect(results.length).toEqual(1);
    expect(results[0].clause).toEqual(shoeb2BrandKey);
    expect(results[0].type).toEqual('Product'.toLowerCase());
    const rating =
      (shoeb2R1.rating * (biData.r ?? 0) +
        shoeb2R2.rating * (biData2.r ?? 0)) /
      ((biData.r ?? 0) + (biData2.r ?? 0));
    expect(results[0].rating).toEqual(rating);
    expect(results[0].reviews.length).toEqual(2);
    // first listed review will be shoeb2R1 since biData has a higher rating than
    // biData2
    let reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R1)).toEqual(true);
    // second is shoeb2R2 from biData2
    reviewExt = results[0].reviews[1];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R2)).toEqual(true);
  });
  it('advisorMgr should return shoeb2 reviews plus sku review from getReview query', () => {
    const specificSkuKey = 'sku=sku1';
    const orderedKeys = [
      makeProductToken(shoeb2BrandKey),
      makeProductToken(specificSkuKey),
    ];
    const results = advisorMgr.getReviews(orderedKeys);
    expect(results.length).toEqual(2);
    // first should match shoeb2BrandKey since that key was first
    expect(results[0].sortKey).toEqual(0);
    expect(results[0].clause).toEqual(shoeb2BrandKey);
    expect(results[0].type).toEqual('Product'.toLowerCase());
    let rating =
      (shoeb2R1.rating * (biData.r ?? 0) +
        shoeb2R2.rating * (biData2.r ?? 0)) /
      ((biData.r ?? 0) + (biData2.r ?? 0));
    expect(results[0].rating).toEqual(rating);
    expect(results[0].reviews.length).toEqual(2);
    // first listed review will be shoeb2R1 since biData has a higher rating than
    // biData2
    let reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R1)).toEqual(true);
    // second is shoeb2R2 from biData2
    reviewExt = results[0].reviews[1];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R2)).toEqual(true);

    // second should match skuKey since skuReview came second. Note that the
    // sortKey is still 0 since the first key was shoeb2BrandKey which matches
    // skuReview.
    expect(results[1].sortKey).toEqual(0);
    expect(results[1].clause).toEqual(shoeb2BrandKey + '; ' + specificSkuKey);
    expect(results[1].type).toEqual('Product'.toLowerCase());
    rating = (skuR2.rating * (biData2.r ?? 0)) / (biData2.r ?? 0);
    expect(results[1].rating).toEqual(rating);
    expect(results[1].reviews.length).toEqual(1);
    // only review is skuR2 from biData2
    reviewExt = results[1].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, skuR2)).toEqual(true);
  });
  it('advisorMgr should return shoeb2 reviews plus sku review from getReview query different order', () => {
    const specificSkuKey = 'sku=sku1';
    const orderedKeys = [
      makeProductToken(specificSkuKey),
      makeProductToken(shoeb2BrandKey),
    ];
    const results = advisorMgr.getReviews(orderedKeys);
    expect(results.length).toEqual(2);

    // first should match skuKey since skuReview came second
    expect(results[0].sortKey).toEqual(0);
    expect(results[0].clause).toEqual(shoeb2BrandKey + '; ' + specificSkuKey);
    expect(results[0].type).toEqual('Product'.toLowerCase());
    let rating = (skuR2.rating * (biData2.r ?? 0)) / (biData2.r ?? 0);
    expect(results[0].rating).toEqual(rating);
    expect(results[0].reviews.length).toEqual(1);
    // only review is skuR2 from biData2
    let reviewExt = results[0].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, skuR2)).toEqual(true);

    // second should match shoeb2BrandKey since that key was second (sortKey applies)
    expect(results[1].sortKey).toEqual(1);
    expect(results[1].clause).toEqual(shoeb2BrandKey);
    expect(results[1].type).toEqual('Product'.toLowerCase());
    rating =
      (shoeb2R1.rating * (biData.r ?? 0) +
        shoeb2R2.rating * (biData2.r ?? 0)) /
      ((biData.r ?? 0) + (biData2.r ?? 0));
    expect(results[1].rating).toEqual(rating);
    expect(results[1].reviews.length).toEqual(2);
    // first listed review will be shoeb2R1 since biData has a higher rating than
    // biData2
    reviewExt = results[1].reviews[0];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R1)).toEqual(true);
    // second is shoeb2R2 from biData2
    reviewExt = results[1].reviews[1];
    expect(BaseInfoImp.isSame(reviewExt.baseInfo, biData2)).toEqual(true);
    expect(reviewComp(reviewExt.review, shoeb2R2)).toEqual(true);
  });
  it('testing behavior of non-existent deleted advisor', async () => {
    const deleted = await advisorMgr.deleteAdvisor('not there');
    expect(deleted).toEqual(false);
  });
  it('testing behavior of deleted advisor', async () => {
    const deleted = await advisorMgr.deleteAdvisor('test');
    expect(deleted).toEqual(true);
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(1);
    expect(BaseInfoImp.isSame(advisors[0].baseInfo, biData2)).toEqual(true);
    expect(advisors[0].reviews.length).toEqual(3);
    expect(reviewComp(advisors[0].reviews[0], shoeb1R2)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[1], shoeb2R2)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[2], skuR2)).toEqual(true);

    // transforms all from second advisor now
    const transforms = advisorMgr.listSchemaTransforms();
    // includes default schemas
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform1)).toEqual(true);
          break;
        case 'BreadcrumbList':
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform1)).toEqual(true);
          break;
        case 'NewsArticle':
          // this new transform bubbles up
          testSchemaCount++;
          expect(deepEqual(transforms[i], newsTransform1)).toEqual(true);
          break;
        default:
          // will get here
          break;
      }
    }
  });
  it('test getSchemaTransforms', () => {
    const transforms = advisorMgr.getSchemaTransforms([
      'Product',
      'BreadcrumbList',
    ]);
    expect(transforms.length).toEqual(2);
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          expect(deepEqual(transforms[i], prodTransform1)).toEqual(true);
          break;
        case 'BreadcrumbList':
          expect(deepEqual(transforms[i], crumbTransform1)).toEqual(true);
          break;
        default:
          // should not get here
          expect(false).toEqual(true);
          break;
      }
    }
  });
  it('test getSchemaTransforms again', () => {
    const transforms = advisorMgr.getSchemaTransforms(['NewsArticle']);
    expect(transforms.length).toEqual(1);
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'NewsArticle':
          // this new transform bubbles up
          expect(deepEqual(transforms[i], newsTransform1)).toEqual(true);
          break;
        default:
          // should not get here
          expect(false).toEqual(true);
          break;
      }
    }
  });
  it('test getSchemaTransforms that descend to base transform', () => {
    const transforms = advisorMgr.getSchemaTransforms(['ReportageNewsArticle']);
    expect(transforms.length).toEqual(1);
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'ReportageNewsArticle':
          // this new transform bubbles up
          const cloned = cloneTransform(newsTransform1, 'ReportageNewsArticle');
          expect(deepEqual(transforms[i], cloned)).toEqual(true);
          expect(transforms[i].originalType).toEqual('NewsArticle');
          break;
        default:
          // should not get here
          expect(false).toEqual(true);
          break;
      }
    }
  });
  it('test getSchemaTransforms that descend to base transform again', () => {
    const transforms = advisorMgr.getSchemaTransforms(['MotorizedBicycle']);
    expect(transforms.length).toEqual(1);
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'MotorizedBicycle':
          // this new transform bubbles up
          const cloned = cloneTransform(prodTransform1, 'MotorizedBicycle');
          expect(deepEqual(transforms[i], cloned)).toEqual(true);
          expect(transforms[i].originalType).toEqual('Product');
          break;
        default:
          // should not get here
          expect(false).toEqual(true);
          break;
      }
    }
  });
  it('check newly created advisorMgr should have 1 advisors (tests storage)', async () => {
    const advisorMgrTmp = new AdvisorMgr(systemTest);
    const check = await advisorMgrTmp.init();
    expect(check).toEqual(true);
    const advisors = advisorMgrTmp.listAdvisors();
    expect(advisors.length).toEqual(1);
    expect(BaseInfoImp.isSame(advisors[0].baseInfo, biData2)).toEqual(true);
    expect(advisors[0].reviews.length).toEqual(3);
    expect(reviewComp(advisors[0].reviews[0], shoeb1R2)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[1], shoeb2R2)).toEqual(true);
    expect(reviewComp(advisors[0].reviews[2], skuR2)).toEqual(true);

    // transforms all from second advisor now
    const transforms = advisorMgrTmp.listSchemaTransforms();
    // includes default schemas
    expect(transforms.length).toBeGreaterThanOrEqual(NUM_DEFAULT_TRANSFORMS);
    let testSchemaCount = 0;
    for (let i = 0; i < transforms.length; i++) {
      switch (transforms[i].type) {
        case 'Product':
          testSchemaCount++;
          expect(deepEqual(transforms[i], prodTransform1)).toEqual(true);
          break;
        case 'BreadcrumbList':
          testSchemaCount++;
          expect(deepEqual(transforms[i], crumbTransform1)).toEqual(true);
          break;
        case 'NewsArticle':
          // this new transform bubbles up
          testSchemaCount++;
          expect(deepEqual(transforms[i], newsTransform1)).toEqual(true);
          break;
        default:
          // will get here from default transforms
          break;
      }
    }
    expect(testSchemaCount).toEqual(3);
  });
  it('testing delete of last advisor', async () => {
    const deleted = await advisorMgr.deleteAdvisor(biData2.id);
    expect(deleted).toEqual(true);
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(0);
  });
});

// pull tests to follow below -------------------------------------------------

function buildReview(
  brandIn: string,
  dateIn: number, // unit timestamp in seconds
  keyswordsIn: string[],
  index: number,
) {
  const review: Review = {
    title: brandIn + ' index ' + index.toString(),
    content: 'content for ' + brandIn,
    rating: 5 * Math.random(),
    dt: dateIn,
    type: 'Product',
    keys: ['brand.name=' + brandIn],
    kw: keyswordsIn,
  };
  return review;
}

function buildReviews(
  brandIn: string,
  dateIn: Date,
  keyswordsIn: string[],
  count: number,
): Review[] {
  const reviews: Review[] = [];
  for (let i = 0; i < count; i++) {
    const useDate = new Date();
    useDate.setDate(dateIn.getDate() - i);
    const useKeywords: string[] = [];
    for (let j = 0; j < keyswordsIn.length; j++) {
      // get some overlap
      const suffix = (i % 20).toString();
      useKeywords.push(keyswordsIn[j] + '_' + suffix);
    }
    reviews.push(buildReview(brandIn, useDate.getTime(), useKeywords, i));
  }
  return reviews;
}

function buildAdvisor(
  idIn: string,
  brandIn: string,
  dateIn: Date,
  keyswordsIn: string[],
  count: number,
): AdvisorDataInt {
  return {
    baseInfo: {
      id: idIn,
      n: 'name of advisor: ' + idIn,
      iconData: {iconUrl: 'url of advisor: ' + idIn},
      a: 'marked up description of advisor: ' + idIn,
    },
    reviews: buildReviews(brandIn, dateIn, keyswordsIn, count),
  };
}

describe('AdvisorMgr pull feed tests', () => {
  setDebugLevel(DebugLevel.DETAIL);
  let advisorMgr: AdvisorMgr;
  const systemTest = new SystemTest();

  it('create advisorMgr', () => {
    advisorMgr = new AdvisorMgr(systemTest);
  });

  it('init advisorMgr', async () => {
    const check = await advisorMgr.init();
    expect(check).toEqual(true);
  });

  it('check no advisors', () => {
    const advisors = advisorMgr.listAdvisors();
    expect(advisors.length).toEqual(0);
  });
  it('testing pull from empty advisorMgr', () => {
    const feedQuery: FeedQuery = {
      queryKeys: [],
      numResults: 10,
      pageSize: 10,
      reviewloc: {},
      rangeInMiles: 100,
      pullInfo: [],
      exhausted: false,
      results: [],
      wordCloud: {},
      locWordCloud: {},
    };
    const out = advisorMgr.pullFeedData(feedQuery);
    expect(out.results.length).toEqual(0);
    expect(out.pullInfo.length).toEqual(0);

    // inflate the word cloud maps
    const userTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out.wordCloud)) {
      userTokens.set(token, count);
    }
    expect(userTokens.size).toEqual(0);
    const locTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out.locWordCloud)) {
      locTokens.set(token, count);
    }
    expect(locTokens.size).toEqual(0);
  });

  // set up advisor1
  const brand1 = 'shoeb1';
  const date1 = new Date('2024-01-01');
  const kw1 = ['shoeb1', 'shoes'];
  const count1 = 20;
  const advisor1 = buildAdvisor('shoeb1 advisor', brand1, date1, kw1, count1);

  it('testing pull from advisorMgr with single advisor', async () => {
    await advisorMgr.upsertAdvisor(advisor1, DO_NOT_MATCH_SETTINGS);
    const feedQuery: FeedQuery = {
      queryKeys: [],
      numResults: 10,
      pageSize: 10,
      reviewloc: {},
      rangeInMiles: 100,
      pullInfo: [],
      exhausted: false,
      results: [],
      wordCloud: {},
      locWordCloud: {},
    };
    const out = advisorMgr.pullFeedData(feedQuery);
    log(
      'testing pull from advisorMgr with single advisor out: ' +
        JSON.stringify(out),
      DebugLevel.DETAIL,
    );
    expect(out.results.length).toEqual(10);

    for (let i = 0; i < out.results.length; i++) {
      expect(out.results[i].review.title).toEqual(advisor1.reviews[i].title);
    }
    expect(out.pullInfo.length).toEqual(1);
    expect(out.pullInfo[0].id).toEqual(advisor1.baseInfo.id);
    expect(out.pullInfo[0].maxEntries).toEqual(
      feedQuery.pageSize / AdvisorMgr.FQ_MAX_ENTRIES_DIVISOR,
    );
    expect(out.pullInfo[0].numResults).toEqual(
      feedQuery.pageSize / AdvisorMgr.FQ_NUM_RESULTS_DIVISOR,
    );
    expect(out.pullInfo[0].exhausted).toEqual(false);
    expect(out.pullInfo[0].startIndex).toEqual(out.results.length); // going to the next result
    expect(out.pullInfo[0].currentTime).toEqual(
      advisor1.reviews[out.pullInfo[0].startIndex].dt,
    );

    // inflate the word cloud maps
    let userTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out.wordCloud)) {
      log(
        `testing pull from advisorMgr with single advisor userTokens: ${token} ${count}`,
        DebugLevel.DETAIL,
      );
      userTokens.set(token, count);
    }
    expect(userTokens.get('type=product')).toEqual(out.results.length);
    expect(userTokens.get('brand.name=' + brand1)).toEqual(out.results.length);
    // keywords are mod 20
    for (let i = 0; i < 20; i++) {
      for (const keyword of kw1) {
        const useKeyword = keyword + '_' + i.toString();
        const present = i < out.results.length;
        log(
          `testing pull from advisorMgr with single advisor userTokens: ${useKeyword} present: ${present} has: ${userTokens.has(useKeyword)}`,
          DebugLevel.DETAIL,
        );
        expect(userTokens.has(useKeyword)).toEqual(present);
        if (present) {
          expect(userTokens.get(useKeyword)).toEqual(1);
        }
      }
    }
    let locTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out.locWordCloud)) {
      locTokens.set(token, count);
    }
    expect(locTokens.size).toEqual(0);

    // second pull should get the rest.
    feedQuery.numResults += feedQuery.pageSize;
    const out1 = advisorMgr.pullFeedData(feedQuery);
    log(
      'testing pull from advisorMgr with single advisor out1: ' +
        JSON.stringify(out1),
      DebugLevel.DETAIL,
    );
    expect(out1.results.length).toEqual(20);

    for (let i = 0; i < out1.results.length; i++) {
      expect(out1.results[i].review.title).toEqual(advisor1.reviews[i].title);
    }
    expect(out1.pullInfo.length).toEqual(1);
    expect(out1.pullInfo[0].id).toEqual(advisor1.baseInfo.id);
    expect(out1.pullInfo[0].maxEntries).toEqual(
      feedQuery.pageSize / AdvisorMgr.FQ_MAX_ENTRIES_DIVISOR,
    );
    expect(out1.pullInfo[0].numResults).toEqual(
      feedQuery.pageSize / AdvisorMgr.FQ_NUM_RESULTS_DIVISOR,
    );
    expect(out1.pullInfo[0].exhausted).toEqual(true);
    expect(out1.pullInfo[0].startIndex).toEqual(out1.results.length); // going to the next result
    expect(out1.pullInfo[0].currentTime).toEqual(0);

    // inflate the word cloud maps
    userTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out1.wordCloud)) {
      log(
        `testing pull from advisorMgr with single advisor userTokens: ${token} ${count}`,
        DebugLevel.DETAIL,
      );
      userTokens.set(token, count);
    }
    expect(userTokens.get('type=product')).toEqual(out1.results.length);
    expect(userTokens.get('brand.name=' + brand1)).toEqual(out1.results.length);
    // keywords are mod 20
    for (let i = 0; i < 20; i++) {
      for (const keyword of kw1) {
        const useKeyword = keyword + '_' + i.toString();
        const present = i < out1.results.length;
        log(
          `testing pull from advisorMgr with single advisor userTokens: ${useKeyword} present: ${present} has: ${userTokens.has(useKeyword)}`,
          DebugLevel.DETAIL,
        );
        expect(userTokens.has(useKeyword)).toEqual(present);
        if (present) {
          expect(userTokens.get(useKeyword)).toEqual(1);
        }
      }
    }
    locTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(out1.locWordCloud)) {
      locTokens.set(token, count);
    }
    expect(locTokens.size).toEqual(0);
  });

  // set up advisor2
  const brand2 = 'shoeb2';
  const kw2 = ['shoeb2', 'good shoes'];
  const count2 = 10;
  // keep date1 to overlap
  const advisor2 = buildAdvisor('shoeb2 advisor', brand2, date1, kw2, count2);

  // set up advisor3
  const brand3 = 'shoeb3';
  const kw3 = ['shoeb3', 'best shoes'];
  const count3 = 30;
  // keep date1 to overlap
  const advisor3 = buildAdvisor('shoeb3 advisor', brand3, date1, kw3, count3);

  it('testing pull from advisorMgr with 3 advisors', async () => {
    await advisorMgr.upsertAdvisor(advisor2, DO_NOT_MATCH_SETTINGS);
    await advisorMgr.upsertAdvisor(advisor3, DO_NOT_MATCH_SETTINGS);
    let feedQuery: FeedQuery = {
      queryKeys: [],
      numResults: 10,
      pageSize: 0, // should self correct to 10
      reviewloc: {},
      exhausted: false,
      rangeInMiles: 100,
      pullInfo: [],
      results: [],
      wordCloud: {},
      locWordCloud: {},
    };
    while (!feedQuery.exhausted) {
      feedQuery = advisorMgr.pullFeedData(feedQuery);
      feedQuery.numResults += feedQuery.pageSize;
    }
    log(
      'testing pull from advisorMgr with single advisor feedQuery: ' +
        JSON.stringify(feedQuery),
      DebugLevel.DETAIL,
    );
    expect(feedQuery.results.length).toEqual(
      advisor1.reviews.length +
        advisor2.reviews.length +
        advisor3.reviews.length,
    );

    const allTitles = new Set<string>();
    for (let i = 0; i < feedQuery.results.length; i++) {
      if (i < feedQuery.results.length - 1) {
        const isSorted =
          feedQuery.results[i].review.dt >= feedQuery.results[i + 1].review.dt;
        expect(isSorted).toEqual(true);
      }
      allTitles.add(feedQuery.results[i].review.title);
    }
    const allReviews = [
      ...advisor1.reviews,
      ...advisor2.reviews,
      ...advisor3.reviews,
    ];
    for (const review of allReviews) {
      expect(allTitles.has(review.title)).toEqual(true);
    }
    expect(feedQuery.pullInfo.length).toEqual(3);
    for (let i = 0; i < feedQuery.pullInfo.length; i++) {
      expect(feedQuery.pullInfo[i].maxEntries).toEqual(
        feedQuery.pageSize / AdvisorMgr.FQ_MAX_ENTRIES_DIVISOR,
      );
      expect(feedQuery.pullInfo[i].numResults).toEqual(
        feedQuery.pageSize / AdvisorMgr.FQ_NUM_RESULTS_DIVISOR,
      );
      expect(feedQuery.pullInfo[i].exhausted).toEqual(true);
      expect(feedQuery.pullInfo[i].currentTime).toEqual(0);
    }

    // inflate the word cloud maps
    const userTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(feedQuery.wordCloud)) {
      userTokens.set(token, count);
    }
    expect(userTokens.get('type=product')).toEqual(feedQuery.results.length);
    const brands = [brand1, brand2, brand3];
    const counts = [count1, count2, count3];
    for (let i = 0; i < brands.length; i++) {
      expect(userTokens.get('brand.name=' + brands[i])).toEqual(counts[i]);
    }
    // keywords are mod 20
    const keywords = [kw1, kw2, kw3];
    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < keywords.length; j++) {
        for (const keyword of keywords[j]) {
          const useKeyword = keyword + '_' + i.toString();
          const present = i < counts[j];
          log(
            `testing pull from advisorMgr with single advisor userTokens: ${useKeyword} present: ${present} has: ${userTokens.has(useKeyword)}`,
            DebugLevel.DETAIL,
          );
          expect(userTokens.has(useKeyword)).toEqual(present);
        }
      }
    }
    const locTokens = new Map<string, number>();
    for (const [token, count] of Object.entries(feedQuery.locWordCloud)) {
      locTokens.set(token, count);
    }
    expect(locTokens.size).toEqual(0);
  });
});

describe('AdvisorMgr upsert tests', () => {
  const systemTest = new SystemTest();
  const advisorMgr = new AdvisorMgr(systemTest);

  // set up advisor
  const brand3 = 'shoeb3';
  const kw3 = ['shoeb3', 'best shoes'];
  const count3 = 30;
  const id = 'upsert advisor';
  const advisorNew = buildAdvisor(id, brand3, new Date(), kw3, count3);
  advisorNew.baseInfo.autoSync = true;
  advisorNew.baseInfo.me = true;
  advisorNew.baseInfo.r = 5;

  it('test upsertAdvisor with doMatchSettings on an add of new advisor', async () => {
    let success = await advisorMgr.upsertAdvisor(advisorNew, DO_MATCH_SETTINGS);
    expect(success).toEqual(true);
    let advisor = advisorMgr.getAdvisor(id);
    expect(advisor).not.toBeNull();
    expect(advisor!.baseInfo.autoSync).toEqual(advisorNew.baseInfo.autoSync);
    expect(advisor!.baseInfo.me).toEqual(advisorNew.baseInfo.me);
    expect(advisor!.baseInfo.r).toEqual(advisorNew.baseInfo.r);
    expect(advisor!.baseInfo.lastError).toEqual(undefined);

    advisorNew.baseInfo.autoSync = false;
    advisorNew.baseInfo.me = false;
    advisorNew.baseInfo.r = 0;
    advisorNew.baseInfo.lastError = {
      code: 500,
      message: 'error',
      status: 'error',
    };

    success = await advisorMgr.upsertAdvisor(advisorNew, DO_MATCH_SETTINGS);
    expect(success).toEqual(true);
    advisor = advisorMgr.getAdvisor(id);
    expect(advisor).not.toBeNull();
    expect(advisor!.baseInfo.autoSync).toEqual(true);
    expect(advisor!.baseInfo.me).toEqual(true);
    expect(advisor!.baseInfo.r).toEqual(5);
    expect(advisor!.baseInfo.lastError).toEqual(undefined);

    advisorNew.baseInfo.autoSync = false;
    advisorNew.baseInfo.me = false;
    advisorNew.baseInfo.r = 0;
    advisorNew.baseInfo.lastError = {
      code: 500,
      message: 'error',
      status: 'error',
    };

    success = await advisorMgr.upsertAdvisor(advisorNew, DO_NOT_MATCH_SETTINGS);
    expect(success).toEqual(true);
    advisor = advisorMgr.getAdvisor(id);
    expect(advisor).not.toBeNull();
    expect(advisor!.baseInfo.autoSync).toEqual(false);
    expect(advisor!.baseInfo.me).toEqual(false);
    expect(advisor!.baseInfo.r).toEqual(0);
    expect(advisor!.baseInfo.lastError!.code).toEqual(500);
  });
});
