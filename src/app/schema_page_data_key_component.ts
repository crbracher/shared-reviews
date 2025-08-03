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

import {Component, Input, OnInit} from '@angular/core';
import type {SchemaSuggestedKeys} from '../common/SchemaSuggestedKeys';
import {getFormattedKey} from '../common/SchemaSuggestedKeys';
import { MatCard, MatCardContent } from '@angular/material/card';

/**
 * shows a suggested key for a schema instance
 */
@Component({
    selector: 'app-schema-page-data-key-component',
    templateUrl: './schema_page_data_key_component.ng.html',
    styleUrls: ['./schema_page_data_key_component.scss', './global.css'],
    imports: [MatCard, MatCardContent],
})
export class SchemaPageDataKeyComponent implements OnInit {
  @Input() suggestedKey: SchemaSuggestedKeys = {
    purpose: '',
    keySets: [],
  };

  // format the key for use in a Review. In same matching order as in the suggested key.
  getFormattedKey() {
    return getFormattedKey(this.suggestedKey);
  }

  ngOnInit() {}
}
