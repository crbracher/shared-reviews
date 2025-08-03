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
import {DebugLevel, log} from './Common';
import {SchemaInst} from './SchemaInst';
import {SchemaTransformInt} from './SchemaTransformInt';
import {getDefaultTransforms} from './SchemaTransformIntDefaults';
import {extractSnippet} from './Snippet';

function getTransform(type: string, transforms: SchemaTransformInt[]) {
  for (const transform of transforms) {
    if (transform.type === type) {
      return transform;
    }
  }
  return null;
}

describe('Snippet', () => {
  const transforms = getDefaultTransforms();
  it('extractSnippet from org', () => {
    const jsonData = {
      '@context': 'https://schema.org',
      '@type': 'NewsMediaOrganization',
      'name': 'The Big City Times',
      'logo': {
        '@context': 'https://schema.org',
        '@type': 'ImageObject',
        'url': 'https://static01.bigcityt.com/images/icons/t_logo_291_black.png',
        'height': 291,
        'width': 291,
        'contentUrl':
          'https://static01.bigcityt.com/images/icons/t_logo_291_black.png',
        'creditText': 'The Big City Times',
      },
      'url': 'https://www.bigcitytimes.com/',
      '@id': 'https://www.bigcitytimes.com/#publisher',
      'publishingPrinciples':
        'https://www.bigcitytimes.com/editorial-standards/ethical-journalism.html',
      'diversityPolicy':
        'https://www.bigcitytco.com/company/diversity-and-inclusion/',
      'ethicsPolicy': 'https://www.bigcitytco.com/company/standards-ethics/',
      'masthead':
        'https://www.bigcitytimes.com/interactive/2023/01/28/admin/the-new-york-times-masthead.html',
      'foundingDate': '1851-09-18',
      'sameAs': 'https://en.wikipedia.org/wiki/The_New_York_Times',
    };
    const transform = getTransform('Organization', transforms);
    if (transform === null) {
      fail('no transform for Organization');
      return;
    }
    log(`transform: ${JSON.stringify(transform)}`, DebugLevel.INFO);
    const schemaInst = new SchemaInst(
      'NewsMediaOrganization',
      jsonData,
      transform,
    );
    log(
      `extractSnippet schemaInst: ${JSON.stringify(schemaInst)}`,
      DebugLevel.INFO,
    );
    const snippet = extractSnippet(jsonData, schemaInst, transform);
    log(`extractSnippet snippet: ${JSON.stringify(snippet)}`, DebugLevel.INFO);
    expect(snippet).not.toBeNull();
    expect(snippet!.image).toBeDefined();
    expect(snippet!.image!.url).toEqual(
      'https://static01.bigcityt.com/images/icons/t_logo_291_black.png',
    );
    expect(snippet!.image!.caption).toBeUndefined();
    expect(snippet!.image!.height).toEqual(291);
    expect(snippet!.image!.width).toEqual(291);
    expect(snippet!.textPairs.length).toEqual(2);
    expect(snippet!.textPairs[0].key).toEqual('name');
    expect(snippet!.textPairs[0].value).toEqual('The Big City Times');
    expect(snippet!.textPairs[1].key).toEqual('founding date');
    expect(snippet!.textPairs[1].value).toEqual('1851-09-18');
  });
});
