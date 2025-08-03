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
 * @fileoverview returns the default transforms.
 */

import {SchemaTransformInt} from './SchemaTransformInt';

/**
 * returns the default transforms.
 */
export function getDefaultTransforms(): SchemaTransformInt[] {
  const prodTransform: SchemaTransformInt = {
    about:
      'Default transform for Product schema.org schema. Gets the standard keys.',
    type: 'Product',
    keys: [
      'brand.name',
      'category',
      'countryOfAssembly',
      'inProductGroupWithID',
      'itemCondition',
      'gtin',
      'gtin8',
      'gtin12',
      'gtin13',
      'gtin14',
      'asin',
      'manufacturer.name',
      'sku',
      'model',
      'mpn',
      'productID',
      'keywords',
    ],
    suggestedKeys: [
      {
        purpose: 'Match the product',
        keySets: [
          ['brand.name', 'model'],
          ['brand.name', 'mpn'],
          ['brand.name', 'sku'],
          ['brand.name', 'productID'],
          ['manufacturer.name', 'model'],
          ['manufacturer.name', 'mpn'],
          ['manufacturer.name', 'sku'],
          ['manufacturer.name', 'productID'],
          ['gtin'],
          ['gtin8'],
          ['gtin12'],
          ['gtin13'],
          ['gtin14'],
          ['asin'],
        ],
      },
      {
        purpose: 'Match the brand',
        keySets: [['brand.name']],
      },
    ],
    details: {
      'name': 'name',
      'description': 'description',
      'brand.name': 'brand',
      'category': 'category',
      'manufacturer': 'manufacturer',
    },
    sortKey: 5,
    advisor: 'default',
    rating: 0.0,
  };
  const crumbTransform: SchemaTransformInt = {
    about:
      'Default transform for BreadcrumbList schema.org schema. Gets the standard keys.',
    type: 'BreadcrumbList',
    keys: [
      'itemListElement.0.item.name',
      'itemListElement.1.item.name',
      'itemListElement.2.item.name',
      'itemListElement.3.item.name',
      'itemListElement.4.item.name',
      // based on NYC times
      'itemListElement.0.name',
      'itemListElement.1.name',
      'itemListElement.2.name',
      'itemListElement.3.name',
      'itemListElement.4.name',
    ],
    details: {
      'itemListElement.0.item.name': 'Item 0',
      'itemListElement.1.item.name': 'Item 1',
      'itemListElement.2.item.name': 'Item 2',
      'itemListElement.3.item.name': 'Item 3',
      'itemListElement.4.item.name': 'Item 4',
      // based on NYC times
      'itemListElement.0.name': 'Item 0',
      'itemListElement.1.name': 'Item 1',
      'itemListElement.2.name': 'Item 2',
      'itemListElement.3.name': 'Item 3',
      'itemListElement.4.name': 'Item 4',
    },
    suggestedKeys: [
      {
        purpose: 'Match the breadcrumb to level 1',
        keySets: [['itemListElement.0.item.name']],
      },
      {
        purpose: 'Match the breadcrumb to level 2',
        keySets: [
          ['itemListElement.0.item.name', 'itemListElement.1.item.name'],
        ],
      },
      {
        purpose: 'Match the breadcrumb to level 3',
        keySets: [
          [
            'itemListElement.0.item.name',
            'itemListElement.1.item.name',
            'itemListElement.2.item.name',
          ],
        ],
      },
      {
        purpose: 'Match the breadcrumb to level 4',
        keySets: [
          [
            'itemListElement.0.item.name',
            'itemListElement.1.item.name',
            'itemListElement.2.item.name',
            'itemListElement.3.item.name',
          ],
        ],
      },
      {
        purpose: 'Match the breadcrumb to level 5',
        keySets: [
          [
            'itemListElement.0.item.name',
            'itemListElement.1.item.name',
            'itemListElement.2.item.name',
            'itemListElement.3.item.name',
            'itemListElement.4.item.name',
          ],
        ],
      },
      // based on NYC times
      {
        purpose: 'Match the breadcrumb to level 1',
        keySets: [['itemListElement.0.name']],
      },
      {
        purpose: 'Match the breadcrumb to level 2',
        keySets: [['itemListElement.0.name', 'itemListElement.1.name']],
      },
      {
        purpose: 'Match the breadcrumb to level 3',
        keySets: [
          [
            'itemListElement.0.name',
            'itemListElement.1.name',
            'itemListElement.2.name',
          ],
        ],
      },
      {
        purpose: 'Match the breadcrumb to level 4',
        keySets: [
          [
            'itemListElement.0.name',
            'itemListElement.1.name',
            'itemListElement.2.name',
            'itemListElement.3.name',
          ],
        ],
      },
      {
        purpose: 'Match the breadcrumb to level 5',
        keySets: [
          [
            'itemListElement.0.name',
            'itemListElement.1.name',
            'itemListElement.2.name',
            'itemListElement.3.name',
            'itemListElement.4.name',
          ],
        ],
      },
    ],
    sortKey: 0,
    advisor: 'default',
    rating: 0.0,
  };
  const creativeWorkTransform: SchemaTransformInt = {
    about:
      'Default transform for CreativeWork schema.org schema. Gets the standard keys.',
    type: 'CreativeWork',
    keys: [
      '@id',
      'author.0.name',
      'author.0.url',
      'author.[1-9].name',
      'author.[1-9].url',
      'publisher.name',
      'publisher.url',
      'headline',
      'datePublished',
    ],
    suggestedKeys: [
      {
        purpose: 'Match the creative work',
        keySets: [
          ['author.0.name', 'headline', 'datePublished'],
          ['author.[1-9].name', 'headline', 'datePublished'],
          ['@id'],
        ],
      },
      {
        purpose: 'Match the author',
        keySets: [
          ['author.[0-9].name', 'publisher.name'],
          ['author.[0-9].name', 'publisher.url'],
        ],
      },
    ],
    details: {
      'headline': 'headline',
      'author.0.name': 'author',
      'creator.0.name': 'author',
      'author.name': 'author',
      'creator.name': 'author',
      'publisher.name': 'publisher',
      '@id': 'id',
      'description': 'description',
      'abstract': 'description',
      'disambiguatingDescription': 'description',
      'datePublished': 'date published',
      'contentRating': 'content rating',
    },
    sortKey: 5,
    advisor: 'default',
    rating: 0.0,
  };
  const mediaObjectTransform: SchemaTransformInt = {
    about:
      'Default transform for MediaObject schema.org schema. Gets the standard keys.',
    type: 'MediaObject',
    keys: ['author', 'name', 'genre', 'uploadDate'],
    suggestedKeys: [
      {
        purpose: 'Match the video',
        keySets: [['author', 'name', 'uploadDate']],
      },
      {
        purpose: 'Match the author',
        keySets: [['author']],
      },
    ],
    details: {
      'name': 'name',
      'author': 'author',
      'genre': 'genre',
      'description': 'description',
      'uploadDate': 'upload date',
      'duration': 'duration',
    },
    sortKey: 5,
    advisor: 'default',
    rating: 0.0,
  };
  const placeTransform: SchemaTransformInt = {
    about:
      'Default transform for Place schema.org schema. Gets the standard keys.',
    type: 'Place',
    keys: [
      'name',
      'branchCode',
      'globalLocationNumber',
      'alternateName',
      'sameAs',
      'telephone',
      'address.streetAddress',
      'address.addressLocality',
    ],
    suggestedKeys: [
      {
        purpose: 'Match the place',
        keySets: [
          ['name', 'telephone'],
          ['globalLocationNumber'],
          ['name', 'branchCode'],
          ['alternateName', 'telephone'],
          ['sameAs', 'telephone'],
          ['name', 'address.streetAddress', 'address.addressLocality'],
          ['alternateName', 'address.streetAddress', 'address.addressLocality'],
          ['sameAs', 'address.streetAddress', 'address.addressLocality'],
        ],
      },
    ],
    details: {
      'name': 'name',
      'alternateName': 'name',
      'description': 'description',
      'disambiguatingDescription': 'description',
      'hasMap': 'hasMap',
    },
    sortKey: 3,
    advisor: 'default',
    rating: 0.0,
  };
  const orgTransform: SchemaTransformInt = {
    about:
      'Default transform for Organization schema.org schema. Gets the standard keys.',
    type: 'Organization',
    keys: [
      'name',
      'alternateName',
      'legalName',
      'identifier',
      'url',
      'telephone',
      'taxID',
      'vatID',
      'brand.name',
      'email',
      'sameAs',
      'globalLocationNumber',
      'address.streetAddress',
      'address.addressLocality',
    ],
    suggestedKeys: [
      {
        purpose: 'Match the organization',
        keySets: [
          ['name', 'url'],
          ['name', 'telephone'],
          ['name', 'address.streetAddress', 'address.addressLocality'],
          ['alternateName', 'url'],
          ['alternateName', 'telephone'],
          ['alternateName', 'address.streetAddress', 'address.addressLocality'],
          ['legalName', 'url'],
          ['legalName', 'telephone'],
          ['legalName', 'address.streetAddress', 'address.addressLocality'],
          ['email'],
          ['name', 'taxID'],
          ['name', 'vatID'],
          ['sameAs'],
          ['identifier'],
          ['globalLocationNumber'],
        ],
      },
      {
        purpose: 'Match the brand',
        keySets: [['brand.name']],
      },
    ],
    details: {
      'name': 'name',
      'alternateName': 'name',
      'description': 'description',
      'disambiguatingDescription': 'description',
      'foundingDate': 'founding date',
    },
    sortKey: 3,
    advisor: 'default',
    rating: 0.0,
  };
  return [
    prodTransform,
    crumbTransform,
    creativeWorkTransform,
    mediaObjectTransform,
    placeTransform,
    orgTransform,
  ];
}
