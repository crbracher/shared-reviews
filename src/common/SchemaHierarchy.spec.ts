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
import {buildMaps} from './SchemaHierarchy';

describe('SchemaHierarchy', () => {
  const hierarchyMaps = buildMaps();
  const hierarchyMap = hierarchyMaps.hierarchyMap;
  const reverseMap = hierarchyMaps.reverseMap;
  it('test hierarchy map', () => {
    expect(hierarchyMap.get('Thing')).toEqual([
      'Action',
      'CreativeWork',
      'Event',
      'MedicalEntity',
      'Organization',
      'Person',
      'Place',
      'Product',
    ]);
    expect(hierarchyMap.get('LegalService')).toEqual(['Attorney', 'Notary']);
    expect(hierarchyMap.get('TechArticle')).toEqual(['APIReference']);
    expect(hierarchyMap.get('NewsArticle')).toEqual([
      'AnalysisNewsArticle',
      'AskPublicNewsArticle',
      'BackgroundNewsArticle',
      'OpinionNewsArticle',
      'ReportageNewsArticle',
      'ReviewNewsArticle',
    ]);
  });
  it('test reverse map', () => {
    expect(reverseMap.get('CreativeWork')).toEqual(['Thing']);
    expect(reverseMap.get('Book')).toEqual(['CreativeWork']);
    expect(reverseMap.get('LocalBusiness')).toEqual(['Organization', 'Place']);
  });
});
