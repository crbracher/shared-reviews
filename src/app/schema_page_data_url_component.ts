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

import {Component, Input, OnChanges, OnInit} from '@angular/core';
import {breakOutUrl} from '../common/Common';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent } from '@angular/material/expansion';
import { MatCard, MatCardContent } from '@angular/material/card';

/** display for the url of the page */
@Component({
    selector: 'app-schema-page-data-url-component',
    templateUrl: './schema_page_data_url_component.ng.html',
    styleUrls: ['./schema_page_data_url_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatCard,
        MatCardContent,
        MatExpansionPanelContent,
    ],
})
export class SchemaPageDataUrlComponent implements OnInit, OnChanges {
  @Input() url = '';
  urlOptions: string[] = [];
  MAX_URL_LENGTH = 50;

  getMatchingUrls() {
    return this.urlOptions.join('\n');
  }
  ngOnInit() {
    this.init();
  }
  ngOnChanges() {
    this.init();
  }
  init() {
    this.urlOptions = breakOutUrl(this.url);
  }
}
