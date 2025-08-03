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
import {BaseInfo} from '../common/BaseInfo';
import {DebugLevel, log} from '../common/Common';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import { MatAccordion } from '@angular/material/expansion';
import { AdvisorComponent } from './advisor_component';

/**
 * lists current advisors
 */
@Component({
    selector: 'app-adv-list-component',
    templateUrl: './adv_list_component.ng.html',
    styleUrl: './adv_list_component.scss',
    imports: [MatAccordion, AdvisorComponent],
})
export class AdvListComponent implements OnInit, OnChanges {
  @Input({required: true}) tabCounter = 0;
  @Input({required: true}) sidePanel = false;

  message = '';
  baseInfos: BaseInfo[] = [];

  async ngOnInit() {
    // first load this tab won't be selected, so we don't want to reload the
    // page.
    if (this.tabCounter) {
      await this.reloadPage();
    }
  }

  async ngOnChanges() {
    await this.reloadPage();
  }

  reloadCounter = 0;
  async reloadPage() {
    log(
      `AdvListComponent: reloadPage ${this.reloadCounter}`,
      DebugLevel.DETAIL,
    );
    this.baseInfos = await this.listBaseInfos();
    this.message = ``;
  }

  async listBaseInfos(): Promise<BaseInfo[]> {
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('LIST_BASE_INFOS').serialize(),
      );
      log(
        `raw baseInfos: ${JSON.stringify(raw)} with keys: ${Object.keys(raw)}}`,
        DebugLevel.DETAIL,
      );
      const payload = Response.fromSerialized(raw).getPayload();
      log(
        `payload baseInfos: ${JSON.stringify(payload)} isArray: ${Array.isArray(
          payload,
        )} `,
        DebugLevel.DETAIL,
      );
      let advisors: BaseInfo[] = [];
      if (Array.isArray(payload)) {
        advisors = payload as BaseInfo[];
      }
      // sort the advisors by whether mine, then rating (high to low), then by name
      advisors = advisors.sort((a, b) => {
        const aIsMine = a.me ?? false;
        const bIsMine = b.me ?? false;
        if (aIsMine === bIsMine) {
          const aRating = a.r ?? 0;
          const bRating = b.r ?? 0;
          if (aRating === bRating) {
            return a.n.localeCompare(b.n);
          } else if (aRating > bRating) {
            return -1;
          } else {
            return 1;
          }
        } else if (aIsMine) {
          return -1;
        } else {
          return 1;
        }
      });
      log(`advisors: ${JSON.stringify(advisors)}`, DebugLevel.DETAIL);
      return advisors;
    } catch (error) {
      if (error instanceof Error) {
        this.message = error.message;
      } else {
        this.message = 'unknown error pulling advisors';
      }
      log(`error getting baseInfos: ${this.message}`, DebugLevel.ERROR);
    }
    return [];
  }
}
