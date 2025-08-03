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

import {Component, ElementRef, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {DebugLevel, log} from '../common/Common';
import { MatTooltip } from '@angular/material/tooltip';
import { ReviewPageComponent } from './review_page_component';
import { FeedPageComponent } from './feed_page_component';

/**
 * The root component.
 */
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    imports: [
        MatTooltip,
        ReviewPageComponent,
        FeedPageComponent,
        RouterOutlet,
    ],
})
export class AppComponent implements OnInit {
  title = 'Shared Reviews';
  sidePanel = false;

  constructor(private readonly elementRef: ElementRef) {
    const sidePanel = this.elementRef.nativeElement.getAttribute('sidePanel');
    if (sidePanel === 'true') {
      this.sidePanel = true;
    }
    log(`AppComponent constructor, sidePanel: ${this.sidePanel}`, DebugLevel.INFO);
  }
  ngOnInit() {
    log(`sidePanel: ${this.sidePanel}`, DebugLevel.INFO);
  }

  // use this for getting the tab id where the popup is calling from. The sender
  // is null when the popup calls the background script.
  static async getCurrentTabId() {
    const queryOptions = {active: true, lastFocusedWindow: true};
    // `tab` will either be a `tabs.Tab` instance or `undefined`.
    const [tab] = await chrome.tabs.query(queryOptions);
    const tabId = tab?.id ?? -1;
    log(`getCurrentTabId (from popup): ${tabId}`, DebugLevel.DETAIL);
    return tabId;
  }

  async openSidePanel() {
    log(`calling openSidePanel`, DebugLevel.INFO);
    const currentTabId = await AppComponent.getCurrentTabId();
    const sidePanel = 'sidepanel.html';
    await chrome.sidePanel.setOptions({
      tabId: currentTabId,
      path: sidePanel,
      enabled: true,
    });
    await chrome.sidePanel.open({tabId: currentTabId});
    window.close();
  }
}
