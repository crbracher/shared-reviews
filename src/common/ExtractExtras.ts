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
 * @fileoverview function to extract extra data from JSON-LD for reviews including
 * extra urls and keywords
 */

import {getAnyFromJSON, normalizeKey} from './Common';

/** Extra fields to extract from JSON-LD */
export declare interface ExtraFields {
  urls: string[];
  keywords: string[];
}

/** @param jsonData The JSON-LD data instance to extract the image from
 * @return The extra fields found
 */
export function extractExtraFields(jsonData: object): ExtraFields {
  const extraFields: ExtraFields = {urls: [], keywords: []};
  if (jsonData === null || jsonData === undefined) {
    return extraFields;
  }
  const keys = Object.keys(jsonData);
  for (const key of keys) {
    const value = getAnyFromJSON(key, jsonData);
    if (typeof value === 'string' && value !== '') {
      if (key === 'sameAs') {
        const urls = value.split(',');
        for (const url of urls) {
          if (
            url !== '' &&
            (url.startsWith('http://') || url.startsWith('https://'))
          ) {
            extraFields.urls.push(url.trim());
          }
        }
      } else if (key === 'keywords') {
        const keywords = value.split(',');
        for (let keyword of keywords) {
          // remove non-word and underscore characters to improve chances of
          // matching
          keyword = keyword.replace(/[^\w\s]|_/g, '');
          if (keyword !== '') {
            extraFields.keywords.push(normalizeKey(keyword));
          }
        }
        continue;
      }
    } else if (typeof value === 'object' && Array.isArray(value)) {
      switch (key) {
        case 'sameAs':
          for (const url of value) {
            if (
              typeof url === 'string' &&
              (url.startsWith('http://') || url.startsWith('https://'))
            ) {
              extraFields.urls.push(url.trim());
            }
          }
          break;
        case 'keywords':
          for (let keyword of value) {
            if (typeof keyword === 'string' && keyword !== '') {
              // deal with special case of keywords with commas (a problem since
              // we use commas to separate keywords)
              // Note the reverse here is based on what I noticed in comma split
              // names of people
              if (keyword.includes(',')) {
                const subKeywords = keyword
                  .split(',')
                  .reverse()
                  .filter((subKeyword) => subKeyword !== '');
                keyword = subKeywords.join(' ');
              }
              // remove non-word and underscore characters to improve chances of
              // matching
              keyword = keyword.replace(/[^\w\s]|_/g, '');
              if (typeof keyword === 'string' && keyword !== '') {
                extraFields.keywords.push(normalizeKey(keyword));
              }
            }
          }
          break;
        default:
          break;
      }
    } else if (typeof value === 'object') {
      // could be some larger schema.org type that contains an image
      const subFields = extractExtraFields(value);
      if (subFields.urls.length) {
        extraFields.urls.push(...subFields.urls);
      }
      if (subFields.keywords.length) {
        extraFields.keywords.push(...subFields.keywords);
      }
    }
  }
  removeDuplicates(extraFields);
  return extraFields;
}

// don't allow duplicate images
function removeDuplicates(extraFields: ExtraFields) {
  {
    const seen = new Set<string>();
    const uniqueUrls: string[] = [];
    for (const url of extraFields.urls) {
      if (!seen.has(url)) {
        seen.add(url);
        uniqueUrls.push(url);
      }
    }
    extraFields.urls.length = 0;
    extraFields.urls.push(...uniqueUrls);
  }
  {
    const seen = new Set<string>();
    const uniqueKeywords: string[] = [];
    for (const keyword of extraFields.keywords) {
      if (!seen.has(keyword)) {
        seen.add(keyword);
        uniqueKeywords.push(keyword);
      }
    }
    extraFields.keywords.length = 0;
    extraFields.keywords.push(...uniqueKeywords);
  }
}
