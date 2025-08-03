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

import {extractExtraFields} from './ExtractExtras';

describe('ExtractExtras', () => {
  it('test urls', () => {
    const jsonData = {
      '@type': 'Product',
      'name': 'Product Name',
      'sameAs':
        'https://www.google.com/product.html,https://www.google.com/product2.html',
      'image': 'https://www.google.com/other_image.png',
    };
    const extraFields = extractExtraFields(jsonData);
    expect(extraFields.urls.length).toEqual(2);
    expect(extraFields.urls[0]).toEqual('https://www.google.com/product.html');
    expect(extraFields.urls[1]).toEqual('https://www.google.com/product2.html');
  });
  it('test keywords', () => {
    const jsonData = {
      '@type': 'Product',
      'name': 'Product Name',
      'keywords': 'keyword1,keyword2,keyword3,hi! world?',
      'image': 'https://www.google.com/other_image.png',
    };
    const extraFields = extractExtraFields(jsonData);
    expect(extraFields.keywords.length).toEqual(4);
    expect(extraFields.keywords[0]).toEqual('keyword1');
    expect(extraFields.keywords[1]).toEqual('keyword2');
    expect(extraFields.keywords[2]).toEqual('keyword3');
    expect(extraFields.keywords[3]).toEqual('hi world');
  });
  it('test arrays', () => {
    const jsonData = {
      '@type': 'Product',
      'name': 'Product Name',
      'sameAs': [
        'https://www.google.com/product.html',
        'https://www.google.com/product2.html',
      ],
      'keywords': [
        'keyword1',
        'keyword2',
        'keyword3',
        'key1, key2, key3',
        'hi! world?',
      ],
      'image': 'https://www.google.com/other_image.png',
    };
    const extraFields = extractExtraFields(jsonData);
    expect(extraFields.urls.length).toEqual(2);
    expect(extraFields.urls[0]).toEqual('https://www.google.com/product.html');
    expect(extraFields.urls[1]).toEqual('https://www.google.com/product2.html');
    expect(extraFields.keywords.length).toEqual(5);
    expect(extraFields.keywords[0]).toEqual('keyword1');
    expect(extraFields.keywords[1]).toEqual('keyword2');
    expect(extraFields.keywords[2]).toEqual('keyword3');
    expect(extraFields.keywords[3]).toEqual('key3 key2 key1');
    expect(extraFields.keywords[4]).toEqual('hi world');
  });
});
