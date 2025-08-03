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

import {
  ChangeDetectorRef,
  Component,
  Input,
  OnChanges,
  OnInit,
} from '@angular/core';
import {DebugLevel, log} from '../common/Common';
import {PageInfo} from '../common/PageInfo';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {SchemaInstInt} from '../common/SchemaInstInt';
import { MatAccordion } from '@angular/material/expansion';
import { SchemaPageDataObjComponent } from './schema_page_data_obj_component';
import { SchemaPageDataUrlComponent } from './schema_page_data_url_component';

/** overview page of the schema data and url information for the current page */
@Component({
    selector: 'app-schema-page-component',
    templateUrl: './schema_page_component.ng.html',
    styleUrl: './schema_page_component.scss',
    imports: [
        MatAccordion,
        SchemaPageDataObjComponent,
        SchemaPageDataUrlComponent,
    ],
})
export class SchemaPageComponent implements OnInit, OnChanges {
  @Input({required: true}) tabCounter = 0;
  @Input({required: true}) sidePanel = false;

  schemaInsts: SchemaInstInt[] = [];
  url = '';

  constructor(private readonly changeDetectorRef: ChangeDetectorRef) {}

  async ngOnInit() {
    // first load this tab won't be selected, so we don't want to reload the
    // page.
    if (this.tabCounter) {
      await this.reloadPage();
    }
  }

  async ngOnChanges() {
    await this.reloadPage();
    this.changeDetectorRef.detectChanges();
  }

  reloadCounter = 0;
  async reloadPage() {
    log(
      `SchemaPageComponent: reloadPage ${this.reloadCounter}`,
      DebugLevel.DETAIL,
    );
    this.setPageData(await SchemaPageComponent.getPageInfo());
  }

  // converts the pageInfo into a list of PageData objects, one per schemaInst
  // and one for the url itself.
  setPageData(pageInfo: PageInfo | null) {
    this.schemaInsts = [];
    this.url = '';
    if (!pageInfo) {
      log('no pageInfo found', DebugLevel.ERROR);
      return;
    }
    for (const schemaInst of pageInfo.schemaInsts) {
      this.schemaInsts.push(schemaInst);
    }
    this.url = pageInfo.url;
  }

  // call the content script to get the pageInfo for the current page
  static async getPageInfo(): Promise<PageInfo | null> {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true,
      });
      if (!tab || typeof tab.id !== 'number') {
        const error = 'no tab found';
        log(`error getting pageInfo: ${error}`, DebugLevel.ERROR);
        return null;
      }
      const raw = await chrome.tabs.sendMessage(
        tab.id,
        new Request('GET_LOCAL_PAGE_INFO').serialize(),
      );
      log(
        `raw pageInfo: ${JSON.stringify(raw)} with keys: ${Object.keys(raw)}}`,
        DebugLevel.DETAIL,
      );
      const pageInfo = Response.fromSerialized(raw).getPayload() as PageInfo;
      log(`payload pageInfo: ${JSON.stringify(pageInfo)}`, DebugLevel.DETAIL);
      return pageInfo;
    } catch (error) {
      let message = 'unknown error pulling pageInfo';
      if (error instanceof Error) {
        message = error.message;
      }
      log(`error getting pageInfo: ${message}`, DebugLevel.ERROR);
    }
    return null;
  }
}
