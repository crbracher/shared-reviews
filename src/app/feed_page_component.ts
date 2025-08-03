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

import {ChangeDetectorRef, Component, OnChanges, OnInit} from '@angular/core';
import { MatTabChangeEvent, MatTabGroup, MatTab } from '@angular/material/tabs';
import {DebugLevel, log, setDebugLevel} from '../common/Common';
import {PageChanged} from '../common/PageChanged';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {AppComponent} from './app.component';
import { FeedPaneComponent } from './feed_pane_component';
import { ReviewPaneComponent } from './review_pane_component';
import { AdvListComponent } from './adv_list_component';
import { AddAdvisorComponent } from './add_advisor_component';
import { SchemaPageComponent } from './schema_page_component';

/**
 * main overview tab with the options a user switches between, including the feed. Adding new advisors, looking at advisors and looking at reviews.
 */
@Component({
    selector: 'app-feed-page-component',
    templateUrl: './feed_page_component.ng.html',
    styleUrls: ['./feed_page_component.scss'],
    imports: [
        MatTabGroup,
        MatTab,
        FeedPaneComponent,
        ReviewPaneComponent,
        AdvListComponent,
        AddAdvisorComponent,
        SchemaPageComponent,
    ],
})
export class FeedPageComponent implements OnInit, OnChanges {
  tabCounter0 = 0;
  tabCounter1 = 0;
  tabCounter2 = 0;
  tabCounter3 = 0;
  tabCounter4 = 0;
  lastTabIndex = 0;
  currentTabId = -1;

  isListening = false;

  constructor(private readonly changeDetectorRef: ChangeDetectorRef) {
    setDebugLevel(DebugLevel.DETAIL);
  }

  ngOnChanges() {
    log(`ngOnChanges`, DebugLevel.DETAIL);
  }
  async ngOnInit() {
    if (!this.isListening) {
      this.currentTabId = await AppComponent.getCurrentTabId();
      log(
        `is sidepanel, listening for PAGE_CHANGED messages on tab: ${this.currentTabId}`,
        DebugLevel.DETAIL,
      );
      //for listening any message which comes from runtime
      this.isListening = true;
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        this.processMessage(request, sender, sendResponse);
        return true; // return false to indicate response is asynchronous
      });
    }
  }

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
      case 4:
        this.tabCounter4++;
        log(
          `onTabChange: 4, tabCounter4: ${this.tabCounter4}`,
          DebugLevel.DETAIL,
        );
        break;
      default:
        break;
    }
  }

  async processMessage(
    // tslint:disable-next-line:no-any
    message: any,
    sender: chrome.runtime.MessageSender,
    // tslint:disable-next-line:no-any
    sendResponse: (response?: any) => void,
  ) {
    let triggerRefresh = false;
    // max length of log contents
    const LOG_LEN = 600;
    try {
      const request = Request.fromSerialized(message);
      log(
        `SidePanel receiving command: ${JSON.stringify(request).substring(
          0,
          LOG_LEN,
        )} from ${JSON.stringify(sender)}`,
        DebugLevel.DETAIL,
      );
      switch (request.command) {
        case 'PAGE_CHANGED': {
          const pageChanged = request.payload as PageChanged;
          log(
            `PAGE_CHANGED with tabIndex: ${this.lastTabIndex}`,
            DebugLevel.DETAIL,
          );
          if (pageChanged.tabId === this.currentTabId) {
            switch (this.lastTabIndex) {
              case 0:
                // refresh not needed here
                log(
                  `ignoring page change: onTabChange: 0, tabCounter0: ${this.tabCounter0}`,
                  DebugLevel.DETAIL,
                );
                break;
              case 1:
                triggerRefresh = true;
                this.tabCounter1 = this.tabCounter1 + 1;
                log(
                  `onTabChange: 1, tabCounter1: ${this.tabCounter1}`,
                  DebugLevel.DETAIL,
                );
                break;
              case 2:
                // refresh not needed here
                log(
                  `ignoring page change: onTabChange: 2, tabCounter2: ${this.tabCounter2}`,
                  DebugLevel.DETAIL,
                );
                break;
              case 3:
                // refresh not needed here
                log(
                  `ignoring page change: onTabChange: 3, tabCounter3: ${this.tabCounter3}`,
                  DebugLevel.DETAIL,
                );
                break;
              case 4:
                triggerRefresh = true;
                this.tabCounter4 = this.tabCounter4 + 1;
                log(
                  `onTabChange: 4, tabCounter4: ${this.tabCounter4}`,
                  DebugLevel.DETAIL,
                );
                break;
              default:
                break;
            }
            sendResponse(new Response(true.toString()).serialize());
          }
          break;
        }
        default:
          // only listening for PAGE_CHANGED, ignore everything else
          break;
      }
    } catch (e: unknown) {
      if (e instanceof Error) {
        log(`error in processMessage: ${e.message}`, DebugLevel.ERROR);
      } else {
        log(
          `unknown error in processMessage: ${JSON.stringify(e)}`,
          DebugLevel.ERROR,
        );
      }
    }
    if (triggerRefresh) {
      log(
        `Sidepanel: triggering refresh in tab: ${this.currentTabId} for tabIndex: ${this.lastTabIndex}`,
        DebugLevel.DETAIL,
      );
      this.changeDetectorRef.detectChanges();
    }
  }
}
