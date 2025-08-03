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

import {Component, OnChanges, OnInit} from '@angular/core';
import { MatTabChangeEvent, MatTabGroup, MatTab } from '@angular/material/tabs';
import {AddAdvisorComponent} from './add_advisor_component';
import {DebugLevel, log, setDebugLevel} from '../common/Common';
import { ReviewPaneComponent } from './review_pane_component';
import { AdvListComponent } from './adv_list_component';
import { SchemaPageComponent } from './schema_page_component';

/**
 * main overview tab with the options a user switches between. Adding new advisors, looking at advisors and looking at reviews.
 */
@Component({
    selector: 'app-review-page-component',
    templateUrl: './review_page_component.ng.html',
    styleUrls: ['./review_page_component.scss'],
    imports: [
        MatTabGroup,
        MatTab,
        ReviewPaneComponent,
        AdvListComponent,
        AddAdvisorComponent,
        SchemaPageComponent,
    ],
})
export class ReviewPageComponent implements OnInit, OnChanges {
  tabCounter0 = 0;
  tabCounter1 = 0;
  tabCounter2 = 0;
  tabCounter3 = 0;
  lastTabIndex = 0;
  currentTabId = -1;

  constructor() {
    setDebugLevel(DebugLevel.DETAIL);
  }

  ngOnChanges() {
    log(`ngOnChanges`, DebugLevel.DETAIL);
  }
  async ngOnInit() {}

  // make sure tab index values match up if changing whats in the tabs.
  // This call refreshes kicks the OnChanges for various tabs where a refresh is needed.
  onTabChange(event: MatTabChangeEvent) {
    this.lastTabIndex = event.index;
    switch (event.index) {
      case 0:
        this.tabCounter0++;
        log(
          `onTabChange: 0, tabCounter0: ${this.tabCounter0}`,
          DebugLevel.DETAIL,
        );
        break;
      case 1:
        this.tabCounter1++;
        log(
          `onTabChange: 1, tabCounter1: ${this.tabCounter1}`,
          DebugLevel.DETAIL,
        );
        break;
      case 2:
        this.tabCounter2++;
        log(
          `onTabChange: 2, tabCounter2: ${this.tabCounter2}`,
          DebugLevel.DETAIL,
        );
        break;
      case 3:
        this.tabCounter3++;
        log(
          `onTabChange: 3, tabCounter3: ${this.tabCounter3}`,
          DebugLevel.DETAIL,
        );
        break;
      default:
        break;
    }
  }
}
