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

import {buildReviewJSON} from './SheetUpdate';

describe('SheetUpdate buildReviewJSON', () => {
  it('simple case', () => {
    const json = buildReviewJSON('sheetId', {
      title: 'title',
      content: 'content',
      rating: 5,
      dt: 4001,
      sites: ['site1', 'site2'],
      kw: ['kw1', 'kw2'],
      type: 'type',
      typesOnSite: true,
      keys: ['key1', 'key2'],
      inputGeoCoords: [
        {latitude: 1, longitude: 2},
        {latitude: 3, longitude: 4},
      ],
      snippet: {
        image: {
          url: 'http://image.url',
          caption: 'caption',
          height: 10,
          width: 20,
        },
        textPairs: [
          {key: 'key1', value: 'value1'},
          {key: 'key2', value: 'value2'},
        ],
      },
    });
    expect(json.sheetId).toEqual('sheetId');
    expect(json.title).toEqual('title');
    expect(json.content).toEqual('content');
    expect(json.rating).toEqual('5');
    expect(json.datetime).toEqual(4001);
    expect(json.sites).toEqual('site1,site2');
    expect(json.keywords).toEqual('kw1,kw2');
    expect(json.type).toEqual('type');
    expect(json.keyforsite).toEqual('true');
    expect(json.keys).toEqual('key1 || key2');
    expect(json.locations).toEqual(
      'latitude:1.00000,longitude:2.00000;latitude:3.00000,longitude:4.00000',
    );
    expect(json.image).toEqual('http://image.url');
    expect(json.imagecaption).toEqual('caption');
    expect(json.imageheight).toEqual('10');
    expect(json.imagewidth).toEqual('20');
    expect(json.textpairs).toEqual('key1:value1,key2:value2');
  });
  it('no image case', () => {
    const json = buildReviewJSON('sheetId', {
      title: 'title',
      content: 'content',
      rating: 5,
      dt: 5000,
      sites: ['site1', 'site2'],
      kw: ['kw1', 'kw2'],
      type: 'type',
      typesOnSite: true,
      keys: ['key1', 'key2'],
      inputGeoCoords: [
        {latitude: 1, longitude: 2},
        {latitude: 3, longitude: 4},
      ],
      snippet: {
        textPairs: [
          {key: 'key1', value: 'value1'},
          {key: 'key2', value: 'value2'},
        ],
      },
    });
    expect(json.sheetId).toEqual('sheetId');
    expect(json.title).toEqual('title');
    expect(json.content).toEqual('content');
    expect(json.rating).toEqual('5');
    expect(json.datetime).toEqual(5000);
    expect(json.sites).toEqual('site1,site2');
    expect(json.keywords).toEqual('kw1,kw2');
    expect(json.type).toEqual('type');
    expect(json.keyforsite).toEqual('true');
    expect(json.keys).toEqual('key1 || key2');
    expect(json.locations).toEqual(
      'latitude:1.00000,longitude:2.00000;latitude:3.00000,longitude:4.00000',
    );
    expect(json.textpairs).toEqual('key1:value1,key2:value2');
  });
  it('no text pairs case', () => {
    const json = buildReviewJSON('sheetId', {
      title: 'title',
      content: 'content',
      rating: 5,
      dt: 5000,
      sites: ['site1', 'site2'],
      kw: ['kw1', 'kw2'],
      type: 'type',
      typesOnSite: true,
      keys: ['key1', 'key2'],
      inputGeoCoords: [
        {latitude: 1, longitude: 2},
        {latitude: 3, longitude: 4},
      ],
      snippet: {
        image: {
          url: 'http://image.url',
          caption: 'caption',
          height: 10,
          width: 20,
        },
        textPairs: [],
      },
    });
    expect(json.sheetId).toEqual('sheetId');
    expect(json.title).toEqual('title');
    expect(json.content).toEqual('content');
    expect(json.rating).toEqual('5');
    expect(json.datetime).toEqual(5000);
    expect(json.sites).toEqual('site1,site2');
    expect(json.keywords).toEqual('kw1,kw2');
    expect(json.type).toEqual('type');
    expect(json.keyforsite).toEqual('true');
    expect(json.keys).toEqual('key1 || key2');
    expect(json.locations).toEqual(
      'latitude:1.00000,longitude:2.00000;latitude:3.00000,longitude:4.00000',
    );
    expect(json.image).toEqual('http://image.url');
    expect(json.imagecaption).toEqual('caption');
    expect(json.imageheight).toEqual('10');
    expect(json.imagewidth).toEqual('20');
  });
  it('no snippets case', () => {
    const json = buildReviewJSON('sheetId', {
      title: 'title',
      content: 'content',
      rating: 5,
      dt: 4001,
      sites: ['site1', 'site2'],
      kw: ['kw1', 'kw2'],
      type: 'type',
      typesOnSite: true,
      keys: ['key1', 'key2'],
      inputGeoCoords: [
        {latitude: 1, longitude: 2},
        {latitude: 3, longitude: 4},
      ],
    });
    expect(json.sheetId).toEqual('sheetId');
    expect(json.title).toEqual('title');
    expect(json.content).toEqual('content');
    expect(json.rating).toEqual('5');
    expect(json.datetime).toEqual(4001);
    expect(json.sites).toEqual('site1,site2');
    expect(json.keywords).toEqual('kw1,kw2');
    expect(json.type).toEqual('type');
    expect(json.keyforsite).toEqual('true');
    expect(json.keys).toEqual('key1 || key2');
    expect(json.locations).toEqual(
      'latitude:1.00000,longitude:2.00000;latitude:3.00000,longitude:4.00000',
    );
  });
});
