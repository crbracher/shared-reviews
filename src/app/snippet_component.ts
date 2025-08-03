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
import {DebugLevel, log} from '../common/Common';
import type {Snippet} from '../common/Snippet';

/** Snippet component */
@Component({
    selector: 'app-snippet-component',
    templateUrl: './snippet_component.ng.html',
    styleUrl: './snippet_component.scss',
})
export class SnippetComponent implements OnInit {
  @Input({required: true}) snippet: Snippet = {textPairs: []};

  hasImage() {
    return this.snippet.image && this.snippet.image.url;
  }
  getImageUrl() {
    return this.snippet.image?.url ?? '';
  }
  hasCaption() {
    return this.snippet.image && this.snippet.image.caption;
  }
  getCaption() {
    return this.snippet.image?.caption ?? '';
  }
  hasText() {
    return this.snippet.textPairs.length > 0;
  }

  maxWidth = 'calc(95vw - 15px)';
  maxHeight = 'calc(50vh - 15px)';
  decodeURI(uri: string) {
    try {
      return decodeURI(uri);
    } catch (e: unknown) {
      log(`decodeURI error: ${e} for uri: ${uri}`, DebugLevel.ERROR);
      return uri.replace(/%20/g, ' ');
    }
  }

  ngOnInit() {
    log(
      `SnippetComponent.ngOnInit has snippet: ${JSON.stringify(this.snippet)}`,
      DebugLevel.INFO,
    );
  }
}
