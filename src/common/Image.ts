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
 * @fileoverview Image to accompany the user review
 */

import {copyNum, copyUpTo, DebugLevel, getAnyFromJSON, log} from './Common';
import {MAX_TEXT_LEN, MAX_URL_LEN} from './Constants';

/**
 * Image to accompany the user review
 */
export declare interface Image {
  url: string;
  caption?: string;
  height?: number;
  width?: number;
}

/** copy an image */
export function copyImage(image: Image): Image {
  return {
    url: copyUpTo(image.url, MAX_URL_LEN),
    caption: image.caption ? copyUpTo(image.caption, MAX_TEXT_LEN) : undefined,
    height: image.height ? copyNum(image.height) : undefined,
    width: image.width ? copyNum(image.width) : undefined,
  };
}
/** @param jsonData The JSON-LD data instance to extract the image from
 * @return The images, or undefined if none found
 */
export function extractImages(jsonData: object): Image[] {
  const images: Image[] = [];
  const keys = Object.keys(jsonData);
  let matched = false;
  let typeVal = '';
  if (keys.includes('@type')) {
    typeVal = getAnyFromJSON('@type', jsonData);
    if (typeof typeVal !== 'string') {
      log(
        `extractImage @type is not a string: ${JSON.stringify(typeVal)}`,
        DebugLevel.ERROR,
      );
      return images;
    }
  }
  log(`extractImage typeVal: ${typeVal}`, DebugLevel.DETAIL);
  switch (typeVal) {
    case 'ImageObject': {
      matched = true;
      const image: Image = {url: ''};
      const fields = [
        'contentUrl',
        'url',
        'description',
        'caption',
        'height',
        'width',
      ];
      for (const field of fields) {
        const value = getAnyFromJSON(field, jsonData);
        if (value === null) continue;
        if (typeof value === 'string' && value !== '') {
          switch (field) {
            case 'contentUrl':
              image.url = value;
              break;
            case 'url':
              image.url = value;
              break;
            case 'caption':
              image.caption = value;
              break;
            case 'description':
              image.caption = value;
              break;
            default:
              break;
          }
        } else if (typeof value === 'number') {
          switch (field) {
            case 'height':
              image.height = Math.round(value);
              break;
            case 'width':
              image.width = Math.round(value);
              break;
            default:
              break;
          }
        }
      }
      log(`extractImage image: ${JSON.stringify(image)}`, DebugLevel.DETAIL);
      if (image.url !== '') {
        images.push(image);
      }
      break;
    }
    default: {
      break;
    }
  }
  if (!matched) {
    for (const key of keys) {
      if (key === '@type') continue;
      const value = getAnyFromJSON(key, jsonData);
      if (value === null) continue;
      if (
        IMAGE_KEY_SET.has(key) &&
        typeof value === 'string' &&
        (value.startsWith('http://') || value.startsWith('https://'))
      ) {
        images.push({url: value});
        continue;
      }
      if (typeof value === 'object') {
        // could be some larger schema.org type that contains an image
        const subImages = extractImages(value);
        if (subImages.length) {
          images.push(...subImages);
        }
      }
    }
  }
  removeDuplicates(images);
  return images;
}

// keys that are used to find images
const IMAGE_KEY_SET = new Set<string>(['thumbnailUrl', 'image', 'logo']);

// don't allow duplicate images
function removeDuplicates(images: Image[]) {
  const seen = new Set<string>();
  const uniqueImages: Image[] = [];
  for (const item of images) {
    const key = item.url;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueImages.push(item);
    }
  }
  images.length = 0;
  images.push(...uniqueImages);
}
