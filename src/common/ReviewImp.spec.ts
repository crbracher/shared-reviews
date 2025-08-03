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
import {DebugLevel, log, makeToken, normalizeSchemaKey} from './Common';
import {ReviewImp} from './ReviewImp';
import {ReviewLoc} from './ReviewLoc';
import {MatchType, ReviewLocImp} from './ReviewLocImp';

function nullToBlank(str: string | null): string {
  if (str === null) {
    return '';
  }
  return str;
}

function makeKey(clauses: string[]) {
  return normalizeSchemaKey(clauses.join(';'));
}

describe('ReviewImp', () => {
  it('print empty ReviewImp', () => {
    const reviewImp = new ReviewImp('test title');
    log(`print empty ReviewImp: ${JSON.stringify(reviewImp)}`, DebugLevel.INFO);
    expect(reviewImp.title).toEqual('test title');
  });
  it('simple review', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 1000,
      locs: [
        {
          countries: ['US'],
          regions: ['CA', 'WA'],
          localities: ['San Francisco', 'Seattle'],
        },
        {
          countries: ['GB'],
          regions: ['GB-LND', 'GB-KEN'],
          localities: ['London', 'Canturbury'],
        },
      ],
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);

    expect(reviewImp.getTypeIndexKeys().length).toEqual(3);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);
    expect(reviewImp.isUseless()).toEqual(false);

    expect(reviewImp.title).toEqual(review.title);
    expect(reviewImp.content).toEqual(review.content);
    expect(reviewImp.type).toEqual(review.type.toLowerCase());
    expect(reviewImp.keys[0]).toEqual(review.keys[0].toLowerCase());
    expect(reviewImp.sites[0]).toEqual(review.sites[0].toLowerCase());
    expect(reviewImp.rating).toEqual(review.rating);

    const tokenType = makeToken('type=product');
    const tokenBrand = makeToken('brand.name=apple');
    const tokenGTIN = makeToken('gtin=0002383823892');
    const tokenSite = makeToken('site=www.google.com');
    const tokenMissing = makeToken('not here');

    const tokens = reviewImp.getTokens();
    expect(tokens.length).toEqual(4);
    expect(tokens.includes(tokenType)).toEqual(true);
    expect(tokens.includes(tokenBrand)).toEqual(true);
    expect(tokens.includes(tokenGTIN)).toEqual(true);
    expect(tokens.includes(tokenSite)).toEqual(true);
    expect(tokens.includes(tokenMissing)).toEqual(false);

    expect(
      nullToBlank(reviewImp.matches(tokenBrand, new Set([tokenBrand]))),
    ).toEqual('brand.name=apple');
    expect(
      nullToBlank(reviewImp.matches(tokenGTIN, new Set([tokenGTIN]))),
    ).toEqual('gtin=0002383823892');
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenBrand, tokenGTIN])),
      ),
    ).toEqual('brand.name=apple');
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenBrand,
          new Set([tokenBrand, tokenGTIN, tokenSite]),
        ),
      ),
    ).toEqual('brand.name=apple');
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');

    // examples with required tokens knocking out the review
    expect(
      nullToBlank(
        reviewImp.matches(tokenGTIN, new Set([tokenBrand, tokenSite])),
      ),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenGTIN, tokenSite])),
      ),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenSite, new Set([tokenBrand, tokenGTIN])),
      ),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenMissing,
          new Set([tokenBrand, tokenGTIN, tokenSite]),
        ),
      ),
    ).toEqual('');
  });

  it('review with clause', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple; sku=  SUpeR_SKU  '],
      sites: ['www.google.com'],
      rating: 3.0,
      dt: 1000,
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    expect(reviewImp.getTypeIndexKeys().length).toEqual(2);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);
    expect(reviewImp.isUseless()).toEqual(false);

    expect(reviewImp.keys[0]).toEqual('brand.name=apple; sku=super_sku');

    const tokenType = makeToken('type=product');
    const tokenBrand = makeToken('brand.name=apple');
    const tokenSku = makeToken('sku=SUPER_SKU');
    const tokenSite = makeToken('site=www.google.com');

    const tokens = reviewImp.getTokens();
    expect(tokens.length).toEqual(4);
    expect(tokens.includes(tokenType)).toEqual(true);
    expect(tokens.includes(tokenBrand)).toEqual(true);
    expect(tokens.includes(tokenSku)).toEqual(true);
    expect(tokens.includes(tokenSite)).toEqual(true);

    expect(
      nullToBlank(reviewImp.matches(tokenBrand, new Set([tokenBrand]))),
    ).toEqual('');
    expect(
      nullToBlank(reviewImp.matches(tokenSku, new Set([tokenSku]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenBrand, tokenSku])),
      ),
    ).toEqual('brand.name=apple; sku=SUPER_SKU'.toLowerCase());
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenBrand,
          new Set([tokenBrand, tokenSku, tokenSite]),
        ),
      ),
    ).toEqual('brand.name=apple; sku=SUPER_SKU'.toLowerCase());
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');
  });

  it('review with multi-value clause', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple; sku=sku1, sku2, sku3'],
      sites: ['www.google.com'],
      rating: 3.0,
      dt: 1000,
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    expect(reviewImp.getTypeIndexKeys().length).toEqual(2);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);
    expect(reviewImp.isUseless()).toEqual(false);

    // note that tClause won't come out the other side, it will be review.title
    const bClause = 'brand.name=apple';
    const skuClause1 = 'sku=sku1';
    const skuClause2 = 'sku=sku2';
    const skuClause3 = 'sku=sku3';

    expect(reviewImp.keys[0]).toEqual('brand.name=apple; sku=sku1,sku2,sku3');

    const tokenType = makeToken('type=product');
    const tokenBrand = makeToken('brand.name=apple');
    const tokenSku1 = makeToken('sku=sku1');
    const tokenSku2 = makeToken('sku=sku2');
    const tokenSku3 = makeToken('sku=sku3');
    const tokenSite = makeToken('site=www.google.com');

    const tokens = reviewImp.getTokens();
    expect(tokens.length).toEqual(6);
    expect(tokens.includes(tokenType)).toEqual(true);
    expect(tokens.includes(tokenBrand)).toEqual(true);
    expect(tokens.includes(tokenSku1)).toEqual(true);
    expect(tokens.includes(tokenSku2)).toEqual(true);
    expect(tokens.includes(tokenSku3)).toEqual(true);
    expect(tokens.includes(tokenSite)).toEqual(true);

    expect(
      nullToBlank(reviewImp.matches(tokenBrand, new Set([tokenBrand]))),
    ).toEqual('');
    expect(
      nullToBlank(reviewImp.matches(tokenSku1, new Set([tokenSku1]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenBrand, tokenSku1])),
      ),
    ).toEqual(makeKey([bClause, skuClause1]));
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenBrand,
          new Set([tokenBrand, tokenSku1, tokenSite]),
        ),
      ),
    ).toEqual(makeKey([bClause, skuClause1]));
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenBrand, tokenSku2])),
      ),
    ).toEqual(makeKey([bClause, skuClause2]));
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenBrand,
          new Set([tokenBrand, tokenSku2, tokenSite]),
        ),
      ),
    ).toEqual(makeKey([bClause, skuClause2]));
    expect(
      nullToBlank(
        reviewImp.matches(tokenSku3, new Set([tokenBrand, tokenSku3])),
      ),
    ).toEqual(makeKey([bClause, skuClause3]));
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenSku3,
          new Set([tokenBrand, tokenSku3, tokenSite]),
        ),
      ),
    ).toEqual(makeKey([bClause, skuClause3]));
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');
    expect(
      nullToBlank(reviewImp.matches(tokenType, new Set([tokenType]))),
    ).toEqual(review.title);
  });

  it('review with 2 multi-value clauses', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: [
        'brand.name=apple; sku=sku1, sku2, sku3; model=model1, model2, model3',
      ],
      sites: ['www.google.com'],
      rating: 3.0,
      dt: 1000,
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    expect(reviewImp.getTypeIndexKeys().length).toEqual(2);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);
    expect(reviewImp.isUseless()).toEqual(false);

    // note that tClause won't come out the other side, it will be review.title
    const tClause = 'type=Product';
    const bClause = 'brand.name=apple';
    const skuClause1 = 'sku=sku1';
    const skuClause2 = 'sku=sku2';
    const skuClause3 = 'sku=sku3';
    const mClause1 = 'model=model1';
    const mClause2 = 'model=model2';
    const mClause3 = 'model=model3';

    expect(reviewImp.keys[0]).toEqual(
      'brand.name=apple; model=model1,model2,model3; sku=sku1,sku2,sku3',
    );

    const tokenType = makeToken(tClause);
    const tokenBrand = makeToken('brand.name=apple');
    const tokenSku1 = makeToken('sku=sku1');
    const tokenSku2 = makeToken('sku=sku2');
    const tokenSku3 = makeToken('sku=sku3');
    const tokenModel1 = makeToken('model=model1');
    const tokenModel2 = makeToken('model=model2');
    const tokenModel3 = makeToken('model=model3');
    const tokenSite = makeToken('site=www.google.com');

    const tokens = reviewImp.getTokens();
    expect(tokens.length).toEqual(9);
    expect(tokens.includes(tokenType)).toEqual(true);
    expect(tokens.includes(tokenBrand)).toEqual(true);
    expect(tokens.includes(tokenSku1)).toEqual(true);
    expect(tokens.includes(tokenSku2)).toEqual(true);
    expect(tokens.includes(tokenSku3)).toEqual(true);
    expect(tokens.includes(tokenModel1)).toEqual(true);
    expect(tokens.includes(tokenModel2)).toEqual(true);
    expect(tokens.includes(tokenModel3)).toEqual(true);
    expect(tokens.includes(tokenSite)).toEqual(true);

    const skuMap = new Map<string, string>();
    skuMap.set(skuClause1, tokenSku1);
    skuMap.set(skuClause2, tokenSku2);
    skuMap.set(skuClause3, tokenSku3);
    const modelMap = new Map<string, string>();
    modelMap.set(mClause1, tokenModel1);
    modelMap.set(mClause2, tokenModel2);
    modelMap.set(mClause3, tokenModel3);

    // no match with just skus
    for (const [, token] of skuMap) {
      expect(nullToBlank(reviewImp.matches(token, new Set([token])))).toEqual(
        '',
      );
    }
    // no match with just models
    for (const [, token] of modelMap) {
      expect(nullToBlank(reviewImp.matches(token, new Set([token])))).toEqual(
        '',
      );
    }
    // no match with just brand
    expect(
      nullToBlank(reviewImp.matches(tokenBrand, new Set([tokenBrand]))),
    ).toEqual('');

    // no match with brand and skus
    for (const [, token] of skuMap) {
      expect(
        nullToBlank(
          reviewImp.matches(tokenBrand, new Set([token, tokenBrand])),
        ),
      ).toEqual('');
      expect(
        nullToBlank(reviewImp.matches(token, new Set([token, tokenBrand]))),
      ).toEqual('');
    }

    // no match with brand and model
    for (const [, token] of modelMap) {
      expect(
        nullToBlank(
          reviewImp.matches(tokenBrand, new Set([token, tokenBrand])),
        ),
      ).toEqual('');
      expect(
        nullToBlank(reviewImp.matches(token, new Set([token, tokenBrand]))),
      ).toEqual('');
    }

    //match site
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');

    //match type
    expect(
      nullToBlank(reviewImp.matches(tokenType, new Set([tokenType]))),
    ).toEqual(review.title);

    // some matches on site with sku (but not from sku)
    for (const [, token] of skuMap) {
      expect(
        nullToBlank(reviewImp.matches(tokenSite, new Set([token, tokenSite]))),
      ).toEqual('www.google.com');
      expect(
        nullToBlank(
          reviewImp.matches(tokenSite, new Set([token, tokenSite, tokenBrand])),
        ),
      ).toEqual('www.google.com');
      // won't match here since required key is not able to match
      expect(
        nullToBlank(reviewImp.matches(token, new Set([token, tokenSite]))),
      ).toEqual('');
      expect(
        nullToBlank(
          reviewImp.matches(
            tokenBrand,
            new Set([token, tokenSite, tokenBrand]),
          ),
        ),
      ).toEqual('');
    }
    // some matches on site with model (but not from model)
    for (const [, token] of modelMap) {
      expect(
        nullToBlank(reviewImp.matches(tokenSite, new Set([token, tokenSite]))),
      ).toEqual('www.google.com');
      expect(
        nullToBlank(
          reviewImp.matches(tokenSite, new Set([token, tokenSite, tokenBrand])),
        ),
      ).toEqual('www.google.com');
      // won't match here since required key is not able to match
      expect(
        nullToBlank(reviewImp.matches(token, new Set([token, tokenSite]))),
      ).toEqual('');
      expect(
        nullToBlank(
          reviewImp.matches(
            tokenBrand,
            new Set([token, tokenSite, tokenBrand]),
          ),
        ),
      ).toEqual('');
    }

    // finally matches on brand and sku
    for (const [sku, skuToken] of skuMap) {
      for (const [model, modelToken] of modelMap) {
        const comboKey = makeKey([bClause, sku, model]);
        expect(
          nullToBlank(
            reviewImp.matches(
              skuToken,
              new Set([skuToken, modelToken, tokenBrand]),
            ),
          ),
        ).toEqual(comboKey);
        expect(
          nullToBlank(
            reviewImp.matches(
              modelToken,
              new Set([skuToken, modelToken, tokenBrand]),
            ),
          ),
        ).toEqual(comboKey);
        expect(
          nullToBlank(
            reviewImp.matches(
              tokenBrand,
              new Set([skuToken, modelToken, tokenBrand]),
            ),
          ),
        ).toEqual(comboKey);
        // adding site still works (ignored)
        expect(
          nullToBlank(
            reviewImp.matches(
              modelToken,
              new Set([skuToken, modelToken, tokenBrand, tokenSite]),
            ),
          ),
        ).toEqual(comboKey);
        // missing required token fails even though site is present (doesn't match required token for site)
        expect(
          nullToBlank(
            reviewImp.matches(
              makeToken('not there'),
              new Set([skuToken, modelToken, tokenBrand, tokenSite]),
            ),
          ),
        ).toEqual('');
        // site token still works
        expect(
          nullToBlank(
            reviewImp.matches(
              tokenSite,
              new Set([skuToken, modelToken, tokenBrand, tokenSite]),
            ),
          ),
        ).toEqual('www.google.com');
      }
    }
  });

  it('simple review with typesOnSite', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      rating: 3.0,
      dt: 4001,
      typesOnSite: true,
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    expect(reviewImp.getTypeIndexKeys().length).toEqual(3);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);
    expect(reviewImp.isUseless()).toEqual(false);

    expect(reviewImp.title).toEqual(review.title);
    expect(reviewImp.content).toEqual(review.content);
    expect(reviewImp.type).toEqual(review.type.toLowerCase());
    expect(reviewImp.keys[0]).toEqual(review.keys[0].toLowerCase());
    expect(reviewImp.sites[0]).toEqual(review.sites[0].toLowerCase());
    expect(reviewImp.rating).toEqual(review.rating);

    const tokenType = makeToken('type=product');
    const tokenBrand = makeToken('brand.name=apple');
    const tokenGTIN = makeToken('gtin=0002383823892');
    const tokenSite = makeToken('site=www.google.com');

    expect(
      nullToBlank(reviewImp.matches(tokenBrand, new Set([tokenBrand]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenBrand, new Set([tokenBrand, tokenSite])),
      ),
    ).toEqual('brand.name=apple; www.google.com');
    expect(
      nullToBlank(reviewImp.matches(tokenGTIN, new Set([tokenGTIN]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenGTIN, new Set([tokenGTIN, tokenSite])),
      ),
    ).toEqual('gtin=0002383823892; www.google.com');
    expect(
      nullToBlank(reviewImp.matches(tokenType, new Set([tokenType]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenType, new Set([tokenType, tokenSite])),
      ),
    ).toEqual(review.title + '; www.google.com');
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenGTIN,
          new Set([tokenBrand, tokenGTIN, tokenType]),
        ),
      ),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenType,
          new Set([tokenBrand, tokenGTIN, tokenType]),
        ),
      ),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(
          tokenBrand,
          new Set([tokenBrand, tokenGTIN, tokenSite]),
        ),
      ),
    ).toEqual('brand.name=apple; www.google.com');
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');
  });

  it('simple review no keys typesOnSite', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: [],
      sites: ['www.google.com'],
      rating: 3.0,
      dt: 1000,
      typesOnSite: true,
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    expect(reviewImp.getTypeIndexKeys().length).toEqual(1);
    expect(reviewImp.getSiteIndexKeys().length).toEqual(1);

    expect(reviewImp.typesOnSite).toEqual(true);
    expect(reviewImp.isUseless()).toEqual(false);

    expect(reviewImp.title).toEqual(review.title);
    expect(reviewImp.content).toEqual(review.content);
    expect(reviewImp.type).toEqual(review.type.toLowerCase());
    expect(reviewImp.sites[0]).toEqual(review.sites[0].toLowerCase());
    expect(reviewImp.rating).toEqual(review.rating);

    const tokenType = makeToken('type=Product');
    const tokenSite = makeToken('site=www.google.com');

    expect(
      nullToBlank(reviewImp.matches(tokenType, new Set([tokenType]))),
    ).toEqual('');
    expect(
      nullToBlank(
        reviewImp.matches(tokenType, new Set([tokenType, tokenSite])),
      ),
    ).toEqual(review.title + '; www.google.com');
    expect(
      nullToBlank(reviewImp.matches(tokenSite, new Set([tokenSite]))),
    ).toEqual('www.google.com');
  });

  it('check wordcloud', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 4001,
      locs: [
        {
          countries: ['US'],
          regions: ['CA', 'WA'],
          localities: ['San Francisco', 'Seattle'],
        },
        {
          countries: ['GB'],
          regions: ['GB-LND', 'GB-KEN'],
          localities: ['London', 'Canturbury'],
        },
      ],
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);

    // check cloud keywords
    const userTokens = new Map<string, number>();
    const locTokens = new Map<string, number>();
    reviewImp.getCloudTokens(userTokens, locTokens);
    const expectedUserTokens = [
      'apple',
      'iphone',
      'site=www.google.com',
      'brand.name=apple',
      'gtin=0002383823892',
      'type=product',
    ];
    expect(userTokens.size).toEqual(expectedUserTokens.length);
    for (const token of expectedUserTokens) {
      log(`checking token: ${token} in userTokens`, DebugLevel.INFO);
      expect(userTokens.get(token)).toEqual(1);
    }
    // go again to increase the counts
    reviewImp.getCloudTokens(userTokens, locTokens);
    const expectedLocTokens = [
      'country=us',
      'region=ca',
      'region=wa',
      'locality=san francisco',
      'locality=seattle',
      'country=gb',
      'region=gb-lnd',
      'region=gb-ken',
      'locality=london',
      'locality=canturbury',
    ];
    expect(locTokens.size).toEqual(expectedLocTokens.length);
    for (const token of expectedLocTokens) {
      log(
        `checking token: ${token} in locTokens: ${JSON.stringify(locTokens.keys())}`,
        DebugLevel.INFO,
      );
      expect(locTokens.get(token)).toEqual(2);
    }
  });

  it('check matches location', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 1000,
      locs: [
        {
          countries: ['US'],
          regions: ['CA', 'WA'],
          localities: ['San Francisco', 'Seattle'],
        },
        {
          countries: ['GB'],
          regions: ['GB-LND', 'GB-KEN'],
          localities: ['London', 'Canturbury'],
        },
      ],
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);

    const rLoc = {
      countries: ['US'],
      regions: ['CA', 'WA'],
      localities: ['San Francisco', 'Seattle'],
      street: '123 Main St',
      postalCode: '94101',
    };
    ReviewLocImp.normalize(rLoc);
    expect(reviewImp.matchesLocation(rLoc, MatchType.COUNTRY, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc, MatchType.REGION, 10)).toEqual(true);
    expect(reviewImp.matchesLocation(rLoc, MatchType.LOCALITY, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc, MatchType.STREET, 10)).toEqual(
      false,
    );
    expect(reviewImp.matchesLocation(rLoc, MatchType.POSTAL_CODE, 10)).toEqual(
      false,
    );
    expect(reviewImp.matchesLocation(rLoc, MatchType.NONE, 10)).toEqual(true);

    const rLoc2 = {
      countries: ['US'],
      localities: ['San Jose'],
      zip: '94101',
    };
    ReviewLocImp.normalize(rLoc2);
    expect(reviewImp.matchesLocation(rLoc2, MatchType.COUNTRY, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc2, MatchType.REGION, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc2, MatchType.LOCALITY, 10)).toEqual(
      false,
    );

    const rLoc3 = {
      localities: ['San Francisco'],
      zip: '94101',
    };
    ReviewLocImp.normalize(rLoc3);
    expect(reviewImp.matchesLocation(rLoc3, MatchType.COUNTRY, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc3, MatchType.REGION, 10)).toEqual(
      true,
    );
    expect(reviewImp.matchesLocation(rLoc3, MatchType.LOCALITY, 10)).toEqual(
      true,
    );

    const rLoc4 = {
      countries: ['AR'],
      localities: ['San Francisco'],
      zip: '94101',
    };
    ReviewLocImp.normalize(rLoc4);
    expect(reviewImp.matchesLocation(rLoc4, MatchType.COUNTRY, 10)).toEqual(
      false,
    );
    expect(reviewImp.matchesLocation(rLoc4, MatchType.REGION, 10)).toEqual(
      false,
    );
    expect(reviewImp.matchesLocation(rLoc4, MatchType.LOCALITY, 10)).toEqual(
      false,
    );
  });
});
describe('ReviewImp compare', () => {
  it('compare reviews', () => {
    const review1 = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 1000,
    };
    const review2 = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 1000,
    };
    // identical reviews
    expect(ReviewImp.compare(review1, review2)).toEqual(0);
    expect(ReviewImp.compare(review2, review1)).toEqual(0);
    let arr = [review1, review2].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review1);
    expect(arr[1]).toEqual(review2);
    arr = [review2, review1].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review2);
    expect(arr[1]).toEqual(review1);

    review1.content = 'an earlier value';
    expect(ReviewImp.compare(review1, review2)).toEqual(-1);
    expect(ReviewImp.compare(review2, review1)).toEqual(1);
    arr = [review1, review2].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review1);
    expect(arr[1]).toEqual(review2);
    arr = [review2, review1].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review1);
    expect(arr[1]).toEqual(review2);

    review1.title = 'this is lower now';
    expect(ReviewImp.compare(review1, review2)).toEqual(1);
    expect(ReviewImp.compare(review2, review1)).toEqual(-1);
    arr = [review1, review2].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review2);
    expect(arr[1]).toEqual(review1);
    arr = [review2, review1].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review2);
    expect(arr[1]).toEqual(review1);

    // take higher rating first
    review2.rating = 2.9;
    expect(ReviewImp.compare(review1, review2)).toEqual(-1);
    expect(ReviewImp.compare(review2, review1)).toEqual(1);
    arr = [review1, review2].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review1);
    expect(arr[1]).toEqual(review2);
    arr = [review2, review1].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review1);
    expect(arr[1]).toEqual(review2);

    // take more recent dates first
    review2.dt = 3000;
    expect(ReviewImp.compare(review1, review2)).toEqual(1);
    expect(ReviewImp.compare(review2, review1)).toEqual(-1);
    arr = [review1, review2].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review2);
    expect(arr[1]).toEqual(review1);
    arr = [review2, review1].sort(ReviewImp.compare);
    expect(arr[0]).toEqual(review2);
    expect(arr[1]).toEqual(review1);
  });
});
describe('ReviewImp geoCoordinates tests', () => {
  it('check geoCoordinates ingestion', () => {
    const review = {
      title: 'Some Title',
      content: 'Some Content',
      type: 'Product',
      keys: ['brand.name=apple', 'gtin=0002383823892'],
      sites: ['www.google.com'],
      kw: ['apple', 'iphone'],
      akw: ['google', 'android'],
      rating: 3.0,
      dt: 1000,
      inputGeoCoords: [
        {
          address: {
            addressCountry: 'US',
            addressRegion: 'US-CA',
            addressLocality: 'San Francisco',
          },
        },
        {
          address: {
            addressCountry: 'GB',
            addressRegion: 'GB-LND',
            addressLocality: 'London',
          },
        },
      ],
    };
    const reviewImp = new ReviewImp();
    reviewImp.assign(review);
    const locs: ReviewLoc[] = [
      {
        countries: ['US'],
        regions: ['US-CA'],
        localities: ['San Francisco'],
      },
      {
        countries: ['GB'],
        regions: ['GB-LND'],
        localities: ['London'],
      },
    ];
    const locsImp: ReviewLocImp[] = locs.map((loc) => new ReviewLocImp(loc));
    expect(reviewImp.locs).toEqual(locsImp);
  });
});
