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
 * @fileoverview Extracts data from the page using ldJson and other SEO methods for adding structured data to webpages
 */

import {DebugLevel, log} from './Common';

/** Extracts data from the page using ldJson and other SEO methods for adding structured data to webpages */
export function extract(): object[] {
  const schemaObjs: object[] = [];
  const scripts = document.getElementsByTagName('script');
  if (scripts && scripts.length > 0) {
    for (const script of scripts) {
      const type = script.getAttribute('type');
      if (type === 'application/ld+json') {
        const jsonData = script.innerText;
        const json = JSON.parse(jsonData) ?? {};
        if (isSchemaOrgData(json) && getSchemaType(json) !== '') {
          log(
            `extractor found type ${getSchemaType(json)}: ${JSON.stringify(json)}`,
            DebugLevel.DETAIL,
          );
          schemaObjs.push(json);
        }
      }
    }
  }
  return schemaObjs;
}

/** gets the schema.org type or returns '' */
// tslint:disable-next-line:no-any
export function getSchemaType(jsonData: any): string {
  const type = jsonData['@type'] ?? '';
  if (type === null || typeof type !== 'string') return '';
  return type;
}

// tslint:disable-next-line:no-any
function isSchemaOrgData(jsonData: any): boolean {
  const context = jsonData['@context'];
  if (context === null || typeof context !== 'string') return false;
  const contextAsLower = context.toLowerCase();
  return (
    contextAsLower.startsWith('https://schema.org') ||
    contextAsLower.startsWith('http://schema.org')
  );
}
