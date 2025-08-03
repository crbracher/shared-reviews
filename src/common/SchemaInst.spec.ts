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

import {DebugLevel, log, makeToken} from './Common';
import {SchemaInst} from './SchemaInst';

describe('SchemaInst', () => {
  it('harvest product data', () => {
    const strData = `{
      "@context": "https://schema.org",
      "@type": "Product",
      "aggregateRating": {
        "@type": "AggregateRating",
        "bestRating": "100",
        "ratingCount": "24",
        "ratingValue": "87"
      },
      "brand": {"@type":"Brand","name":"Dell"},
      "image": "dell-30in-lcd.jpg",
      "name": "Dell UltraSharp 30 inch LCD Monitor",
      "description": "Amazing monitor. You won't want to be without it!",
      "gtin12": "123456789012",
      "sku": "super-sku-007",
      "mpn": "favorite   mpn",
      "asin": "2221222",
      "keywords": "key1, key1, key2, Key Other, Key with  extra spaces ",
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "USD",
        "highPrice": "1495",
        "lowPrice": "1250",
        "offerCount": "8",
        "offers": [
          {
            "@type": "Offer",
            "url": "save-a-lot-monitors.com/dell-30.html"
          },
          {
            "@type": "Offer",
            "url": "jondoe-gadgets.com/dell-30.html"
          }
        ]
      }
    }`;
    const jsonData = JSON.parse(strData);
    const transform = {
      type: 'Product',
      keys: ['gtin12', 'asin', 'sku', 'model', 'mpn', 'keywords', 'brand.name'],
      suggestedKeys: [
        {
          purpose: 'Match the product',
          keySets: [
            ['brand.name', 'model'],
            ['brand.name', 'mpn'],
            ['brand.name', 'sku'],
            ['gtin12'],
            ['asin'],
          ],
        },
        {
          purpose: 'Match the brand',
          keySets: [['brand.name']],
        },
      ],
      details: {
        'name': 'Product Name',
        'description': 'Product Description',
        'offers.highPrice': 'High Price',
        'brand.name': 'Brand Name',
      },
      sortKey: 5,
    };
    const schema = new SchemaInst('Product', jsonData, transform);
    expect(schema.type).toEqual('Product');
    const expectedKeys = [
      'gtin12=123456789012',
      'asin=2221222',
      'sku=super-sku-007',
      'mpn=favorite mpn',
      'keywords=key1, key1, key2, key other, key with extra spaces',
      'brand.name=dell',
    ];
    for (let i = 0; i < expectedKeys.length; i++) {
      log(
        `testing presence of expected key ${expectedKeys[i]}`,
        DebugLevel.DETAIL,
      );
      expect(schema.originalKeys.indexOf(expectedKeys[i])).toBeGreaterThan(-1);
      expect(schema.keys.indexOf(makeToken(expectedKeys[i]))).toBeGreaterThan(
        -1,
      );
    }
    expect(schema.details['Product Name']).toEqual(
      'Dell UltraSharp 30 inch LCD Monitor',
    );
    expect(schema.details['Product Description']).toEqual(
      "Amazing monitor. You won't want to be without it!",
    );
    expect(schema.details['High Price']).toEqual('1495');
    expect(schema.details['gtin12']).toEqual('123456789012');
    expect(schema.details['asin']).toEqual('2221222');
    expect(schema.details['sku']).toEqual('super-sku-007');
    expect(schema.details['mpn']).toEqual('favorite   mpn');
    expect(schema.details['Brand Name']).toEqual('Dell');
    const expectedSuggestedKeys = [
      {
        purpose: 'Match the product',
        keySets: [
          ['brand.name=dell', 'mpn=favorite mpn'],
          ['brand.name=dell', 'sku=super-sku-007'],
          ['gtin12=123456789012'],
          ['asin=2221222'],
        ],
      },
      {
        purpose: 'Match the brand',
        keySets: [['brand.name=dell']],
      },
    ];
    const suggestedKeys = schema.getSuggestedKeys(transform);
    expect(suggestedKeys).toEqual(expectedSuggestedKeys);
  });
});

describe('SchemaInst', () => {
  it('harvest breadcrumb data', () => {
    const strData = `{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@context": "https://schema.org",
          "@type": "ListItem",
          "name": "U.S.",
          "position": 1,
          "item": "https://www.bigcitytimes.com/section/us"
        },
        {
          "@context": "https://schema.org",
          "@type": "ListItem",
          "name": "Politics",
          "position": 2,
          "item": "https://www.bigcitytimes.com/section/politics"
        }
      ]
    }`;
    const jsonData = JSON.parse(strData);
    const transform = {
      type: 'BreadcrumbList',
      keys: ['itemListElement.0.name', 'itemListElement.1.name'],
      details: {
        'itemListElement.0.item': 'Newspaper Link0',
        'itemListElement.1.item': 'Newspaper Link1',
      },
      sortKey: 1,
    };

    const schema = new SchemaInst('BreadcrumbList', jsonData, transform);

    const expectedKeys = [
      'itemlistelement.0.name=u.s.',
      'itemlistelement.1.name=politics',
    ];
    for (let i = 0; i < expectedKeys.length; i++) {
      expect(schema.keys.indexOf(makeToken(expectedKeys[i]))).toBeGreaterThan(
        -1,
      );
    }
    expect(schema.details['Newspaper Link0']).toEqual(
      'https://www.bigcitytimes.com/section/us',
    );
    expect(schema.details['Newspaper Link1']).toEqual(
      'https://www.bigcitytimes.com/section/politics',
    );
    expect(schema.details['itemlistelement.0.name']).toEqual('U.S.');
    expect(schema.details['itemlistelement.1.name']).toEqual('Politics');
  });
});

describe('SchemaInst', () => {
  it('harvest article data', () => {
    const strData = `{
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "description": "Big News.",
      "inLanguage": "en",
      "author": [
        {
          "@context": "https://schema.org",
          "@type": "Person",
          "name": "Good Author"
        },
        {
          "@context": "https://schema.org",
          "@type": "Person",
          "name": "Best Author"
        }
      ],
      "dateModified": "2024-06-24T23:31:46.533Z",
      "datePublished": "2024-06-24T23:20:59.000Z",
      "headline": "some big thing happened",
      "publisher": {
        "name": "Big Paper"
      },
      "copyrightHolder": {
        "name": "Big Paper"
      },
      "copyrightYear": 2024
    }`;
    const jsonData = JSON.parse(strData);
    const transform = {
      type: 'NewsArticle',
      keys: ['author.[0-9].name'],
      details: {
        'headline': 'Newspaper Headline',
        'publisher.name': 'Publisher',
      },
      sortKey: 5,
    };

    const schema = new SchemaInst('NewsArticle', jsonData, transform);
    expect(schema.type).toEqual('NewsArticle');

    const expectedKeys = [
      'author.[0-9].name=good author',
      'author.[0-9].name=best author',
    ];
    for (let i = 0; i < expectedKeys.length; i++) {
      expect(schema.keys.indexOf(makeToken(expectedKeys[i]))).toBeGreaterThan(
        -1,
      );
    }

    expect(schema.details['Newspaper Headline']).toEqual(
      'some big thing happened',
    );
    expect(schema.details['Publisher']).toEqual('Big Paper');
    expect(schema.details['author.[0-9].name']).toEqual(
      'Good Author, Best Author',
    );
  });
});
