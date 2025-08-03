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
 * @fileoverview tests for AdvisorData
 */

import { TestBed } from '@angular/core/testing';
import {deepEqual} from 'fast-equals';
import {AdvisorData} from './AdvisorData';
import {AdvisorDataInt} from './AdvisorDataInt';
import {AdvisorDataStore} from './AdvisorDataStore';
import {BaseInfo} from './BaseInfo';
import {
  DebugLevel,
  getSiteTokenPrefix,
  log,
  makeToken,
  normalizeKey,
  normalizeSchemaKey,
  normalizeUrl,
  setDebugLevel,
} from './Common';
import {PullInfo} from './PullInfo';
import {Review} from './Review';
import {ReviewLoc} from './ReviewLoc';
import {ReviewLocImp} from './ReviewLocImp';

setDebugLevel(DebugLevel.DETAIL);

// keep a consistent current time for some of the test where
// PullInfos are ordered
const NOW = Date.now();

describe('AdvisorData no reviews', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    hp: 'url of advisors home page',
    rp: 'review prefix',
    rs: 'review suffix',
    ts: 0,
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [],
  };

  it('test constructor no reviews', () => {
    const advisorData = new AdvisorData(new AdvisorDataStore(data));
    expect(advisorData.getBaseInfo().id).toEqual(biData.id);
    expect(advisorData.getBaseInfo().n).toEqual(biData.n);
    expect(
      deepEqual(advisorData.getBaseInfo().iconData, biData.iconData),
    ).toEqual(true);
    expect(advisorData.getBaseInfo().a).toEqual(biData.a);
    expect(advisorData.getBaseInfo().hp).toEqual(biData.hp);
    expect(advisorData.getBaseInfo().rp).toEqual(biData.rp);
    expect(advisorData.getBaseInfo().rs).toEqual(biData.rs);
    expect(advisorData.getBaseInfo().ts).toEqual(biData.ts);
    expect(advisorData.numReviews()).toEqual(0);
  });
});

describe('AdvisorData 1 review', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
    // hp: "url of advisors home page",
    // rp: "review prefix",
    // rs: "review suffix",
    // ts: 0,
  };
  const review1: Review = {
    title: 'review title 1',
    content: 'review contents 1',
    rating: 2.5,
    dt: 1000,
    type: 'Product',
    keys: ['brand.name=shoeb1'],
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [review1],
  };

  it('test constructor 1 reviews', () => {
    const advisorData = new AdvisorData(new AdvisorDataStore(data));
    expect(advisorData.getBaseInfo().id).toEqual(biData.id);
    expect(advisorData.getBaseInfo().n).toEqual(biData.n);
    expect(
      deepEqual(advisorData.getBaseInfo().iconData, biData.iconData),
    ).toEqual(true);
    expect(advisorData.getBaseInfo().a).toEqual(biData.a);
    expect(advisorData.getBaseInfo().hp).toEqual('');
    expect(advisorData.getBaseInfo().rp).toEqual('');
    expect(advisorData.getBaseInfo().rs).toEqual('');
    expect(advisorData.getBaseInfo().ts).toEqual(0);
    expect(advisorData.numReviews()).toEqual(1);
  });
});

describe('AdvisorData 4 reviews', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
  };
  const review1Key = 'brand.name=shoeb1';
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 1000,
    type: 'Product',
    keys: [review1Key],
  };
  const review2Key = 'brand.name=shoeb2';
  const review2: Review = {
    title: 'shoeb2 is good',
    content: 'review contents shoeb2',
    rating: 3.3,
    dt: 3000,
    type: 'Product',
    keys: [review2Key],
  };
  const review3Key = 'brand.name=shoeb1; sku=SHOEB1-22332';
  const review3: Review = {
    title: 'shoeb1 air marshal is great',
    content: 'review contents shoeb1 air marshal',
    rating: 4.3,
    dt: 3000,
    type: 'Product',
    keys: [review3Key],
  };
  const review4Key = 'brand.name=shoeb2; sku=AD-XGRID';
  const review4: Review = {
    title: 'shoeb2 xgrid is bad',
    content: 'review contents shoeb2 xgrid',
    rating: 1.3,
    dt: 3000,
    type: 'Product',
    keys: [review4Key],
  };
  it('test constructor 4 reviews', () => {
    const data: AdvisorDataInt = {
      baseInfo: biData,
      reviews: [review1, review2, review3, review4],
    };
    const advisorData = new AdvisorData(new AdvisorDataStore(data));
    expect(advisorData.numReviews()).toEqual(4);
  });
  it('test constructor 2 reviews + conflicts', () => {
    // these two conflict reviews will be added, which is not great, but
    // there are conditions where that might make sense
    const reviewCon1: Review = {
      title: 'shoeb2 and shoeb1 are good',
      content: 'review contents shoeb2 and shoeb1',
      rating: 3.3,
      dt: 3000,
      type: 'Product',
      keys: ['brand.name=shoeb2'],
    };
    const reviewCon2: Review = {
      title: 'air marshal and xgrid are good',
      content: 'review contents air marshal and xgrid',
      rating: 3.3,
      dt: 3000,
      type: 'Product',
      keys: ['brand.name=shoeb2'],
    };
    const data: AdvisorDataInt = {
      baseInfo: biData,
      reviews: [reviewCon1, reviewCon2],
    };
    const advisorData = new AdvisorData(new AdvisorDataStore(data));
    expect(advisorData.numReviews()).toEqual(2);
  });
});

describe('AdvisorData getReviews', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
  };
  const review1Key = 'brand.name=shoeb1';
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 1000,
    type: 'Product',
    keys: [review1Key],
  };
  const review2Key = 'brand.name=shoeb2';
  const review2: Review = {
    title: 'shoeb2 is good',
    content: 'review contents shoeb2',
    rating: 3.3,
    dt: 3000,
    type: 'Product',
    keys: [review2Key],
  };
  const review3Key = 'brand.name=shoeb1; sku=SHOEB1-22332';
  const review3: Review = {
    title: 'shoeb1 air marshal is great',
    content: 'review contents shoeb1 air marshal',
    rating: 4.3,
    dt: 3000,
    type: 'Product',
    keys: [review3Key],
  };
  const review4Key = 'brand.name=shoeb2; sku=AD-XGRID';
  const review4: Review = {
    title: 'shoeb2 xgrid is bad',
    content: 'review contents shoeb2 xgrid',
    rating: 1.3,
    dt: 3000,
    type: 'Product',
    keys: [review4Key],
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [review1, review2, review3, review4],
  };
  const advisorData = new AdvisorData(new AdvisorDataStore(data));
  it('test confirm reviews added', () => {
    expect(advisorData.numReviews()).toEqual(4);
  });
  it('test check missing keywords', () => {
    // keyword will be normalized
    const orderedKeys = [makeToken('not ShoeB1'), makeToken('not AD-XGRID')];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(0);
  });
  it('test check ignore repeated keywords', () => {
    // keyword will be normalized
    const orderedKeys = [
      makeToken('brand.name=shoeb1'),
      makeToken('brand.name=shoeb1'),
    ];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(1);
    expect(fetched.has(review1Key)).toEqual(true);
  });
  it('test check 1 brand keyword', () => {
    // keyword will be normalized
    const orderedKeys = [makeToken(' Brand.Name=ShOeB1  ')];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(1);
    expect(fetched.has(review1Key)).toEqual(true);
    if (fetched.has(review1Key)) {
      const review = fetched.get(review1Key);
      if (review) {
        expect(review.review.title).toEqual('shoeb1 is ok');
        expect(review.review.content).toEqual('review contents shoeb1');
        expect(review.review.rating).toEqual(2.5);
        expect(review.review.dt).toEqual(1000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([normalizeSchemaKey(review1Key)]);
      }
    }
  });
  it('test check 1 prod keyword', () => {
    // keyword will be normalized
    const orderedKeys = [
      makeToken('brAnd.name=shoeb2'),
      makeToken('  SKu=Ad-XGrID  '),
    ];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(2);
    let useKey = normalizeSchemaKey(review2Key);
    expect(fetched.has(useKey)).toEqual(true);
    if (fetched.has(useKey)) {
      const review = fetched.get(useKey);
      if (review) {
        expect(review.review.title).toEqual('shoeb2 is good');
        expect(review.review.content).toEqual('review contents shoeb2');
        expect(review.review.rating).toEqual(3.3);
        expect(review.review.dt).toEqual(3000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([normalizeSchemaKey(review2Key)]);
      }
    }
    useKey = normalizeSchemaKey(review4Key);
    expect(fetched.has(useKey)).toEqual(true);
    if (fetched.has(useKey)) {
      const review = fetched.get(useKey);
      if (review) {
        expect(review.review.title).toEqual('shoeb2 xgrid is bad');
        expect(review.review.content).toEqual('review contents shoeb2 xgrid');
        expect(review.review.rating).toEqual(1.3);
        expect(review.review.dt).toEqual(3000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([normalizeSchemaKey(review4Key)]);
      }
    }
  });
  it('test check prod+brand keyword', () => {
    // keyword will be normalized
    const keys = [
      makeToken('brand.name=shoeb1'),
      makeToken('brand.name=shoeb2'),
      makeToken('  sku=Ad-XGrID  '),
    ];
    const fetched = advisorData.getReviews(keys, new Set(keys));
    expect(fetched.size).toEqual(3);
    expect(fetched.has(review1Key)).toEqual(true);
    if (fetched.has(review1Key)) {
      const review = fetched.get(review1Key);
      if (review) {
        expect(review.review.title).toEqual('shoeb1 is ok');
        expect(review.review.content).toEqual('review contents shoeb1');
        expect(review.review.rating).toEqual(2.5);
        expect(review.review.dt).toEqual(1000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([review1Key]);
      }
    }
    let useKey = normalizeSchemaKey(review2Key);
    expect(fetched.has(useKey)).toEqual(true);
    if (fetched.has(useKey)) {
      const review = fetched.get(useKey);
      if (review) {
        expect(review.review.title).toEqual('shoeb2 is good');
        expect(review.review.content).toEqual('review contents shoeb2');
        expect(review.review.rating).toEqual(3.3);
        expect(review.review.dt).toEqual(3000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([normalizeSchemaKey(review2Key)]);
      }
    }
    useKey = normalizeSchemaKey(review4Key);
    expect(fetched.has(useKey)).toEqual(true);
    if (fetched.has(useKey)) {
      const review = fetched.get(useKey);
      if (review) {
        expect(review.review.title).toEqual('shoeb2 xgrid is bad');
        expect(review.review.content).toEqual('review contents shoeb2 xgrid');
        expect(review.review.rating).toEqual(1.3);
        expect(review.review.dt).toEqual(3000);
        expect(review.review.type).toEqual('Product'.toLowerCase());
        expect(review.review.keys).toEqual([normalizeSchemaKey(review4Key)]);
      }
    }
  });
});

describe('AdvisorData getReviews for IAdvisor', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
  };
  const url =
    'https://docs.google.com/spreadsheets/d/1wLttXd8oiWCALs8tvyJxEhzZ_uUwkj0oirWwl4MKKJk?resourcekey=0-123456789';
  const review1: Review = {
    title: 'get show advice',
    content: 'great shoe advisor',
    rating: 4.5,
    dt: 1000,
    type: 'IAdvisor',
    keys: [],
    sites: [url],
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [review1],
  };
  const advisorData = new AdvisorData(new AdvisorDataStore(data));
  it('test confirm reviews added', () => {
    expect(advisorData.numReviews()).toEqual(1);
  });
  it('test check 1 brand keyword', () => {
    // keyword will be normalized
    const orderedKeys = [makeToken(' type=IaDvisor  ')];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(1);
    expect(fetched.has(review1.title)).toEqual(true);
    if (fetched.has(review1.title)) {
      const review = fetched.get(review1.title);
      if (review) {
        expect(review.review.title).toEqual(review1.title);
        expect(review.review.content).toEqual(review1.content);
        expect(review.review.rating).toEqual(review1.rating);
        expect(review.review.dt).toEqual(review1.dt);
        expect(review.review.type).toEqual('IAdvisor'.toLowerCase());
        expect(review.review.keys).toEqual([]);
        expect(review.review.sites).toEqual([normalizeUrl(url)]);
      }
    }
  });
  it('test url', () => {
    // keyword will be normalized
    const orderedKeys = [makeToken(getSiteTokenPrefix() + normalizeUrl(url))];
    const fetched = advisorData.getReviews(orderedKeys, new Set(orderedKeys));
    expect(fetched.size).toEqual(1);
    const useKey = normalizeUrl(url);
    expect(fetched.has(useKey)).toEqual(true);
    if (fetched.has(useKey)) {
      const review = fetched.get(useKey);
      if (review) {
        expect(review.review.title).toEqual(review1.title);
        expect(review.review.content).toEqual(review1.content);
        expect(review.review.rating).toEqual(review1.rating);
        expect(review.review.dt).toEqual(review1.dt);
        expect(review.review.type).toEqual('IAdvisor'.toLowerCase());
        expect(review.review.keys).toEqual([]);
        expect(review.review.sites).toEqual([normalizeUrl(url)]);
      }
    } else {
      fail('url not found');
    }
  });
});

describe('AdvisorData pullFeedData', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
  };

  // review 1 -----------------------------------------------------------------
  const expectedWords1 = [
    'shoes',
    'running shoes',
    'shoeb1 shoes',
    'brand.name=shoeb1',
    'type=product',
  ];
  const review1Key = 'brand.name=shoeb1';
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 4000,
    type: 'Product',
    keys: [review1Key],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  // review 2 -----------------------------------------------------------------
  const expectedWords2 = [
    'shoes',
    'running shoes',
    'good shoes',
    'brand.name=shoeb2',
    'type=product',
  ];
  const review2Key = 'brand.name=shoeb2';
  const review2: Review = {
    title: 'shoeb2 is good',
    content: 'review contents shoeb2',
    rating: 3.3,
    dt: 3000,
    type: 'Product',
    keys: [review2Key],
    kw: ['shoes', 'running shoes', 'good shoes'],
    akw: ['slow shoes'],
  };
  // review 3 -----------------------------------------------------------------
  const expectedWords3 = [
    'shoes',
    'famous shoes',
    'shoeb1 shoes',
    'brand.name=shoeb1',
    'sku=shoeb1-22332',
    'type=product',
  ];
  const review3Key = 'brand.name=shoeb1; sku=SHOEB1-22332';
  const review3: Review = {
    title: 'shoeb1 air marshal is great',
    content: 'review contents shoeb1 air marshal',
    rating: 4.3,
    dt: 2000,
    type: 'Product',
    keys: [review3Key],
    kw: ['shoes', 'famous shoes', 'shoeb1 shoes'],
    akw: ['cheap shoes'],
  };
  // review 4 -----------------------------------------------------------------
  const expectedWords4 = [
    'shoes',
    'running shoes',
    'bad shoes',
    'slow shoes',
    'brand.name=shoeb2',
    'sku=ad-xgrid',
    'type=product',
  ];
  const review4Key = 'brand.name=shoeb2; sku=AD-XGRID';
  const review4: Review = {
    title: 'shoeb2 xgrid is bad',
    content: 'review contents shoeb2 xgrid',
    rating: 1.3,
    dt: 1000,
    type: 'Product',
    keys: [review4Key],
    kw: ['shoes', 'running shoes', 'bad shoes', 'slow shoes'],
    akw: ['good shoes'],
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [review4, review3, review2, review1],
  };
  const advisorData = new AdvisorData(new AdvisorDataStore(data));
  log(
    `testing advisorData: ${JSON.stringify(advisorData)} with keywords: ${JSON.stringify(advisorData.getKeywordTokens())} and anti-keywords: ${JSON.stringify(advisorData.getAntiKeywordTokens())}`,
    DebugLevel.INFO,
  );

  it('test empty query', () => {
    const queryKeys: string[] = [];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(4);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review2.title);
    expect(results[2].review.title).toEqual(review3.title);
    expect(results[3].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [
      ...expectedWords1,
      ...expectedWords2,
      ...expectedWords3,
      ...expectedWords4,
    ];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test empty query with time constraints (throw out newer reviews)', () => {
    const queryKeys: string[] = [];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: review3.dt, // should throw out review 1 and review 2
      age: (NOW - review3.dt),
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review3.title);
    expect(results[1].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [...expectedWords3, ...expectedWords4];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test shoeb1 query', () => {
    const queryKeys = [makeToken('shoeb1 shoes')];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review3.title);

    // check word cloud
    const expectedWords = [...expectedWords1, ...expectedWords3];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test brand.name=shoeb2 query', () => {
    const queryKeys = [makeToken('brand.name=shoeb2')];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age:0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review2.title);
    expect(results[1].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [...expectedWords2, ...expectedWords4];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test incomplete type=product query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 2, // NOTE only getting 2 results!!!!
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review2.title);

    // check word cloud
    const expectedWords = [...expectedWords1, ...expectedWords2];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have not have pulled everything
    expect(pullInfo.exhausted).toEqual(false);
    // will match the index of the last review + 1.
    const lastMatchingIndex = 1;
    expect(pullInfo.startIndex).toEqual(lastMatchingIndex + 1);
    expect(pullInfo.currentTime).toEqual(review3.dt);
  });
  it('test finish type=product query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 2, // starting where last query left off
      maxEntries: 10,
      numResults: 2, // NOTE only getting 2 results!!!!
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review3.title);
    expect(results[1].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [...expectedWords3, ...expectedWords4];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    // will match the index of the last review + 1.
    const lastMatchingIndex = 3;
    expect(pullInfo.startIndex).toEqual(lastMatchingIndex + 1);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test type=product query with anti-keywords', () => {
    const queryKeys = [
      makeToken('type=product'),
      makeToken('slow shoes'),
      makeToken('cheap shoes'),
    ];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [...expectedWords1, ...expectedWords4];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    // will match the index of the last review + 1.
    const lastMatchingIndex = 3;
    expect(pullInfo.startIndex).toEqual(lastMatchingIndex + 1);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test partial type=product query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {};
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 1,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(1);
    expect(results[0].review.title).toEqual(review1.title);

    // check word cloud
    const expectedWords = [...expectedWords1];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // no location word cloud for this example
    expect(locWordCloud.size).toEqual(0);

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(false);
    // will match the index of the last review + 1.
    const lastMatchingIndex = 0;
    expect(pullInfo.startIndex).toEqual(lastMatchingIndex + 1);
    expect(pullInfo.currentTime).toEqual(review2.dt);
  });
});
describe('AdvisorData pullFeedData with locations', () => {
  const biData: BaseInfo = {
    id: 'test',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    // skipping the other fields for this test
  };

  // review 1 -----------------------------------------------------------------
  const expectedWords1 = [
    'shoes',
    'running shoes',
    'shoeb1 shoes',
    'brand.name=shoeb1',
    'type=product',
  ];
  const expectedLocs1 = [
    'country=US',
    'region=NY',
    'region=CA',
    'locality=New York',
    'locality=Los Angeles',
  ];
  const review1Key = 'brand.name=shoeb1';
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 4000,
    type: 'Product',
    keys: [review1Key],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
    locs: [
      {
        countries: ['US'],
        regions: ['NY', 'CA'],
        localities: ['New York', 'Los Angeles'],
      },
    ],
  };
  // review 2 -----------------------------------------------------------------
  const expectedWords2 = [
    'shoes',
    'running shoes',
    'good shoes',
    'brand.name=shoeb2',
    'type=product',
  ];
  const expectedLocs2 = ['country=US', 'region=CA', 'locality=San Francisco'];
  const review2Key = 'brand.name=shoeb2';
  const review2: Review = {
    title: 'shoeb2 is good',
    content: 'review contents shoeb2',
    rating: 3.3,
    dt: 3000,
    type: 'Product',
    keys: [review2Key],
    kw: ['shoes', 'running shoes', 'good shoes'],
    akw: ['slow shoes'],
    locs: [
      {
        countries: ['US'],
        regions: ['CA'],
        localities: ['San Francisco'],
      },
    ],
  };
  // review 3 -----------------------------------------------------------------
  const expectedWords3 = [
    'shoes',
    'famous shoes',
    'shoeb1 shoes',
    'brand.name=shoeb1',
    'sku=shoeb1-22332',
    'type=product',
  ];
  const expectedLocs3 = ['country=CA', 'region=CA-BC', 'locality=Vancouver'];
  const review3Key = 'brand.name=shoeb1; sku=SHOEB1-22332';
  const review3: Review = {
    title: 'shoeb1 air marshal is great',
    content: 'review contents shoeb1 air marshal',
    rating: 4.3,
    dt: 2000,
    type: 'Product',
    keys: [review3Key],
    kw: ['shoes', 'famous shoes', 'shoeb1 shoes'],
    akw: ['cheap shoes'],
    locs: [
      {
        countries: ['CA'],
        regions: ['CA-BC'],
        localities: ['Vancouver'],
      },
    ],
  };
  // review 4 -----------------------------------------------------------------
  const expectedWords4 = [
    'shoes',
    'running shoes',
    'bad shoes',
    'slow shoes',
    'brand.name=shoeb2',
    'sku=ad-xgrid',
    'type=product',
  ];
  const expectedLocs4 = [
    'country=GB',
    'region=GB-ESS',
    'locality=Canterbury',
    'country=FR',
    'region=FR-IDF',
    'locality=Paris',
  ];
  const review4Key = 'brand.name=shoeb2; sku=AD-XGRID';
  const review4: Review = {
    title: 'shoeb2 xgrid is bad',
    content: 'review contents shoeb2 xgrid',
    rating: 1.3,
    dt: 1000,
    type: 'Product',
    keys: [review4Key],
    kw: ['shoes', 'running shoes', 'bad shoes', 'slow shoes'],
    akw: ['good shoes'],
    locs: [
      {
        countries: ['GB'],
        regions: ['GB-ESS'],
        localities: ['Canterbury'],
      },
      {
        countries: ['FR'],
        regions: ['FR-IDF'],
        localities: ['Paris'],
      },
    ],
  };
  const data: AdvisorDataInt = {
    baseInfo: biData,
    reviews: [review4, review3, review2, review1],
  };
  const advisorData = new AdvisorData(new AdvisorDataStore(data));
  log(
    `testing advisorData: ${JSON.stringify(advisorData)} with keywords: ${JSON.stringify(advisorData.getKeywordTokens())} and anti-keywords: ${JSON.stringify(advisorData.getAntiKeywordTokens())}`,
    DebugLevel.INFO,
  );

  it('test San Francisco query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {
      regions: ['CA'],
      localities: ['San Francisco'],
    };
    ReviewLocImp.normalize(reviewLoc);
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(1);
    expect(results[0].review.title).toEqual(review2.title);

    // check word cloud
    const expectedWords = [...expectedWords2];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // check location word cloud
    const expectedLocWords = [...expectedLocs2];
    const uniqueLocs = new Map<string, number>();
    for (let word of expectedLocWords) {
      word = normalizeKey(word);
      if (uniqueLocs.has(word)) {
        uniqueLocs.set(word, 1 + (uniqueLocs.get(word) ?? 1));
      } else {
        uniqueLocs.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...uniqueLocs.entries()])} getting wordCloud: ${JSON.stringify([...locWordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(locWordCloud.size).toEqual(uniqueLocs.size);
    for (const word of locWordCloud.keys()) {
      log(`word: ${word} count: ${locWordCloud.get(word)}`, DebugLevel.INFO);
      expect(uniqueLocs.has(word)).toEqual(true);
      expect(locWordCloud.get(word)).toEqual(uniqueLocs.get(word));
    }

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test bare San Francisco query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {localities: ['San Francisco']};
    ReviewLocImp.normalize(reviewLoc);
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(1);
    expect(results[0].review.title).toEqual(review2.title);

    // check word cloud
    const expectedWords = [...expectedWords2];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // check location word cloud
    const expectedLocWords = [...expectedLocs2];
    const uniqueLocs = new Map<string, number>();
    for (let word of expectedLocWords) {
      word = normalizeKey(word);
      if (uniqueLocs.has(word)) {
        uniqueLocs.set(word, 1 + (uniqueLocs.get(word) ?? 1));
      } else {
        uniqueLocs.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...uniqueLocs.entries()])} getting wordCloud: ${JSON.stringify([...locWordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(locWordCloud.size).toEqual(uniqueLocs.size);
    for (const word of locWordCloud.keys()) {
      log(`word: ${word} count: ${locWordCloud.get(word)}`, DebugLevel.INFO);
      expect(uniqueLocs.has(word)).toEqual(true);
      expect(locWordCloud.get(word)).toEqual(uniqueLocs.get(word));
    }

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test region=CA query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {regions: ['CA']};
    ReviewLocImp.normalize(reviewLoc);
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(2);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review2.title);

    // check word cloud
    const expectedWords = [...expectedWords1, ...expectedWords2];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // check location word cloud
    const expectedLocWords = [...expectedLocs1, ...expectedLocs2];
    const uniqueLocs = new Map<string, number>();
    for (let word of expectedLocWords) {
      word = normalizeKey(word);
      if (uniqueLocs.has(word)) {
        uniqueLocs.set(word, 1 + (uniqueLocs.get(word) ?? 1));
      } else {
        uniqueLocs.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...uniqueLocs.entries()])} getting wordCloud: ${JSON.stringify([...locWordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(locWordCloud.size).toEqual(uniqueLocs.size);
    for (const word of locWordCloud.keys()) {
      log(`word: ${word} count: ${locWordCloud.get(word)}`, DebugLevel.INFO);
      expect(uniqueLocs.has(word)).toEqual(true);
      expect(locWordCloud.get(word)).toEqual(uniqueLocs.get(word));
    }

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test country=CA,US query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {countries: ['CA', 'US']};
    ReviewLocImp.normalize(reviewLoc);
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(3);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review2.title);
    expect(results[2].review.title).toEqual(review3.title);

    // check word cloud
    const expectedWords = [
      ...expectedWords1,
      ...expectedWords2,
      ...expectedWords3,
    ];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // check location word cloud
    const expectedLocWords = [
      ...expectedLocs1,
      ...expectedLocs2,
      ...expectedLocs3,
    ];
    const uniqueLocs = new Map<string, number>();
    for (let word of expectedLocWords) {
      word = normalizeKey(word);
      if (uniqueLocs.has(word)) {
        uniqueLocs.set(word, 1 + (uniqueLocs.get(word) ?? 1));
      } else {
        uniqueLocs.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...uniqueLocs.entries()])} getting wordCloud: ${JSON.stringify([...locWordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(locWordCloud.size).toEqual(uniqueLocs.size);
    for (const word of locWordCloud.keys()) {
      log(`word: ${word} count: ${locWordCloud.get(word)}`, DebugLevel.INFO);
      expect(uniqueLocs.has(word)).toEqual(true);
      expect(locWordCloud.get(word)).toEqual(uniqueLocs.get(word));
    }

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
  it('test country=CA,US,FR query', () => {
    const queryKeys = [makeToken('type=product')];
    const reviewLoc: ReviewLoc = {countries: ['CA', 'US', 'FR']};
    ReviewLocImp.normalize(reviewLoc);
    const rangeInMiles = 10;
    const wordCloud = new Map<string, number>();
    const locWordCloud = new Map<string, number>();
    const pullInfo: PullInfo = {
      id: 'test',
      startIndex: 0,
      maxEntries: 10,
      numResults: 10,
      currentTime: NOW,
      age: 0,
      exhausted: false,
    };

    const results = advisorData.pullResults(
      queryKeys,
      reviewLoc,
      rangeInMiles,
      pullInfo,
      wordCloud,
      locWordCloud,
    );

    // check results
    expect(results.length).toEqual(4);
    expect(results[0].review.title).toEqual(review1.title);
    expect(results[1].review.title).toEqual(review2.title);
    expect(results[2].review.title).toEqual(review3.title);
    expect(results[3].review.title).toEqual(review4.title);

    // check word cloud
    const expectedWords = [
      ...expectedWords1,
      ...expectedWords2,
      ...expectedWords3,
      ...expectedWords4,
    ];
    const unique = new Map<string, number>();
    for (const word of expectedWords) {
      if (unique.has(word)) {
        unique.set(word, 1 + (unique.get(word) ?? 1));
      } else {
        unique.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...unique.entries()])} getting wordCloud: ${JSON.stringify([...wordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(wordCloud.size).toEqual(unique.size);
    for (const word of wordCloud.keys()) {
      log(`word: ${word} count: ${wordCloud.get(word)}`, DebugLevel.INFO);
      expect(unique.has(word)).toEqual(true);
      expect(wordCloud.get(word)).toEqual(unique.get(word));
    }
    // check location word cloud
    const expectedLocWords = [
      ...expectedLocs1,
      ...expectedLocs2,
      ...expectedLocs3,
      ...expectedLocs4,
    ];
    const uniqueLocs = new Map<string, number>();
    for (let word of expectedLocWords) {
      word = normalizeKey(word);
      if (uniqueLocs.has(word)) {
        uniqueLocs.set(word, 1 + (uniqueLocs.get(word) ?? 1));
      } else {
        uniqueLocs.set(word, 1);
      }
    }
    log(
      `expected words: ${JSON.stringify([...uniqueLocs.entries()])} getting wordCloud: ${JSON.stringify([...locWordCloud.entries()])}`,
      DebugLevel.INFO,
    );
    expect(locWordCloud.size).toEqual(uniqueLocs.size);
    for (const word of locWordCloud.keys()) {
      log(`word: ${word} count: ${locWordCloud.get(word)}`, DebugLevel.INFO);
      expect(uniqueLocs.has(word)).toEqual(true);
      expect(locWordCloud.get(word)).toEqual(uniqueLocs.get(word));
    }

    // should have pulled everything
    expect(pullInfo.exhausted).toEqual(true);
    expect(pullInfo.startIndex).toEqual(4);
    expect(pullInfo.currentTime).toEqual(0);
  });
});
