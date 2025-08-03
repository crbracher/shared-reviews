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
import {extractImages} from './Image';

describe('extractImages', () => {
  it('simple case', () => {
    const jsonData = {
      '@type': 'ImageObject',
      'contentUrl': 'https://www.google.com/image.png',
      'caption': 'A simple image',
      'height': 100,
      'width': 200,
    };
    const images = extractImages(jsonData);
    expect(images.length).toEqual(1);
    expect(images[0].url).toEqual('https://www.google.com/image.png');
    expect(images[0].caption).toEqual('A simple image');
    expect(images[0].height).toEqual(100);
    expect(images[0].width).toEqual(200);
  });
  it('another case with more data', () => {
    const jsonData = {
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      'author': 'Jane Doe',
      'contentLocation': 'Puerto Vallarta, Mexico',
      'url': 'mexico-beach.jpg',
      'datePublished': '2008-01-25',
      'description': 'I took this picture while on vacation last year.',
      'name': 'Beach in Mexico',
      'exifData': [
        {
          '@type': 'PropertyValue',
          'name': 'Exposure Time',
          'value': '1/659 sec.',
        },
        {
          '@type': 'PropertyValue',
          'name': 'FNumber',
          'value': 'f/4.0',
        },
        {
          '@type': 'PropertyValue',
          'name': 'MaxApertureValue',
          'value': '2.00',
        },
        {
          '@type': 'PropertyValue',
          'name': 'Metering Mode',
          'value': 'Pattern',
        },
        {
          '@type': 'PropertyValue',
          'name': 'Flash',
          'value': 'Flash did not fire.',
        },
      ],
    };
    const images = extractImages(jsonData);
    expect(images.length).toEqual(1);
    expect(images[0].url).toEqual('mexico-beach.jpg');
    expect(images[0].caption).toEqual(
      'I took this picture while on vacation last year.',
    );
    expect(images[0].height).toBeUndefined();
    expect(images[0].width).toBeUndefined();
  });
  it('duplicate images', () => {
    const jsonData = {
      images: [
        {
          '@type': 'ImageObject',
          'contentUrl': 'https://www.google.com/image.png',
          'caption': 'first image',
          'height': 100,
          'width': 200,
        },
        {
          '@type': 'ImageObject',
          'url': 'https://www.google.com/image.png',
          'caption': 'second image',
          'height': 200,
          'width': 400,
        },
      ],
    };
    const images = extractImages(jsonData);
    expect(images.length).toEqual(1);
    if (images.length) {
      expect(images[0].url).toEqual('https://www.google.com/image.png');
      expect(images[0].caption).toEqual('first image');
      expect(images[0].height).toEqual(100);
      expect(images[0].width).toEqual(200);
    }
  });
  it('empty image', () => {
    const jsonData = {
      '@type': 'ImageObject',
      'contentUrl': '',
      'caption': '',
      'height': 0,
      'width': 0,
    };
    const images = extractImages(jsonData);
    expect(images.length).toEqual(0);
  });
  it('thumbnailUrl case', () => {
    const jsonData = {
      '@type': 'Product',
      'name': 'Product Name',
      'thumbnailUrl': 'https://www.google.com/image.png',
      'image': 'https://www.google.com/other_image.png',
    };
    const images = extractImages(jsonData);
    expect(images.length).toEqual(2);
    expect(images[0].url).toEqual('https://www.google.com/image.png');
    expect(images[0].caption).toBeUndefined();
    expect(images[0].height).toBeUndefined();
    expect(images[0].width).toBeUndefined();
    expect(images[1].url).toEqual('https://www.google.com/other_image.png');
    expect(images[1].caption).toBeUndefined();
    expect(images[1].height).toBeUndefined();
    expect(images[1].width).toBeUndefined();
  });
});
