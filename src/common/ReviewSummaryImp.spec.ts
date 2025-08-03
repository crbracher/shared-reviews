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

import {BaseInfo} from './BaseInfo';
import {Review} from './Review';
import {ReviewExtImp} from './ReviewExtImp';
import {ReviewSummaryImp} from './ReviewSummaryImp';

describe('ReviewSummary tests', () => {
  const bInfo1: BaseInfo = {
    id: 'bad',
    n: 'bad advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 1.0,
  };
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 2001,
    type: 'Product',
    keys: ['Brand.name=shoeb1'],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const bInfo2: BaseInfo = {
    id: 'good',
    n: 'good advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 5,
  };
  const review2: Review = {
    title: 'shoeb1 is good',
    content: 'review contents shoeb1',
    rating: 3.5,
    dt: 2001,
    type: 'Product',
    keys: ['brand.name = ShoeB1 '],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  let rSummary: ReviewSummaryImp;

  it('test constructor', () => {
    rSummary = new ReviewSummaryImp(
      'brand.name=shoeb1',
      new ReviewExtImp(0, 'brand.name=shoeb1', review1, bInfo1),
    );
    expect(rSummary.sortKey).toEqual(0);
    expect(rSummary.clause).toEqual('brand.name=shoeb1');
    expect(rSummary.type).toEqual('Product'); // if from ReviewImp would be normalized
    expect(rSummary.reviews.length).toEqual(1);
    expect(rSummary.reviews.length).toEqual(1);
    expect(rSummary.rating).toEqual(2.5);

    rSummary.add(new ReviewExtImp(1, 'brand.name=shoeb1', review2, bInfo2));
    expect(rSummary.reviews.length).toEqual(2);
    // note that the sortKey is still 0
    expect(rSummary.sortKey).toEqual(0);
    // sorted reviews moved the more trusted reviewer to the top of the list
    expect(rSummary.reviews[0].baseInfo.id).toEqual('good');
    expect(rSummary.reviews[1].baseInfo.id).toEqual('bad');
    expect(rSummary.rating).toEqual((1 * 2.5 + 3.5 * 5) / 6);
  });
  it('test comboKey', () => {
    expect(ReviewSummaryImp.getComboKey('Product', 'brand.name=shoeb1')).toEqual(
      'Product::brand.name=shoeb1',
    );
    expect(
      ReviewSummaryImp.getComboKey('Product', 'brand.name=shoeb1; sku=12345'),
    ).toEqual('Product::brand.name=shoeb1; sku=12345');
  });
});

it('test sorting by advisor rating', () => {
  const bInfo1: BaseInfo = {
    id: 'bad',
    n: 'bad advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 1.0,
  };
  const review1: Review = {
    title: 'shoeb1 is ok',
    content: 'review contents shoeb1',
    rating: 2.5,
    dt: 2001,
    type: 'Product',
    keys: ['Brand.name=shoeb1'],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const bInfo3: BaseInfo = {
    id: 'average',
    n: 'average advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 3,
  };
  const review3: Review = {
    title: 'shoeb1 is average',
    content: 'review contents shoeb1',
    rating: 3.0,
    dt: 2001,
    type: 'Product',
    keys: ['brand.name = ShoeB1 '],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const bInfo4: BaseInfo = {
    id: 'better',
    n: 'better advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 4,
  };
  const review4: Review = {
    title: 'shoeb1 is better',
    content: 'review contents shoeb1',
    rating: 4.0,
    dt: 2001,
    type: 'Product',
    keys: ['brand.name = ShoeB1 '],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };
  const bInfo5: BaseInfo = {
    id: 'best',
    n: 'best advisor',
    iconData: {iconUrl: 'url of icon'},
    a: 'marked up description of advisor',
    r: 5,
  };
  const review5: Review = {
    title: 'shoeb1 is best',
    content: 'review contents shoeb1',
    rating: 5.0,
    dt: 2001,
    type: 'Product',
    keys: ['brand.name = ShoeB1 '],
    kw: ['shoes', 'running shoes', 'shoeb1 shoes'],
  };

  const rSummary = new ReviewSummaryImp(
    'brand.name=shoeb1',
    new ReviewExtImp(0, 'brand.name=shoeb1', review1, bInfo1),
  );
  rSummary.add(new ReviewExtImp(1, 'brand.name=shoeb1', review3, bInfo3));
  expect(rSummary.reviews.length).toEqual(2);
  expect(rSummary.reviews[0].baseInfo.id).toEqual('average');
  expect(rSummary.reviews[1].baseInfo.id).toEqual('bad');

  rSummary.add(new ReviewExtImp(1, 'brand.name=shoeb1', review4, bInfo4));
  expect(rSummary.reviews.length).toEqual(3);
  expect(rSummary.reviews[0].baseInfo.id).toEqual('better');
  expect(rSummary.reviews[1].baseInfo.id).toEqual('average');
  expect(rSummary.reviews[2].baseInfo.id).toEqual('bad');

  rSummary.add(new ReviewExtImp(1, 'brand.name=shoeb1', review5, bInfo5));
  expect(rSummary.reviews.length).toEqual(4);
  expect(rSummary.reviews[0].baseInfo.id).toEqual('best');
  expect(rSummary.reviews[1].baseInfo.id).toEqual('better');
  expect(rSummary.reviews[2].baseInfo.id).toEqual('average');
  expect(rSummary.reviews[3].baseInfo.id).toEqual('bad');
});
