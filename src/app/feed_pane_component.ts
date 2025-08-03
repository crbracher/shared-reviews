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
import {MatAccordion} from '@angular/material/expansion';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardActions, MatCardContent} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {MatListItemMeta} from '@angular/material/list';
import {MatTooltip} from '@angular/material/tooltip';
import {
  arraysEqual,
  DebugLevel,
  getPrefixAndTerm,
  log,
  makeToken,
} from '../common/Common';
import {FeedQuery} from '../common/FeedQuery';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {ReviewExtBase} from '../common/ReviewExt';
import {ReviewLoc} from '../common/ReviewLoc';
import {ReviewLocImp} from '../common/ReviewLocImp';
import {ButtonCloudComponent} from './button_cloud_component';
import {ReviewEntryComponent} from './review_entry_component';

/** this component holds the list of feed reviews for the tab */
@Component({
    selector: 'app-feed-pane-component',
    templateUrl: './feed_pane_component.ng.html',
    styleUrls: ['./feed_pane_component.scss', './global.css'],
    imports: [
        MatCard,
        MatCardActions,
        MatButton,
        MatTooltip,
        MatListItemMeta,
        MatIconModule,
        ButtonCloudComponent,
        MatCardContent,
        MatAccordion,
        ReviewEntryComponent,
    ],
})
export class FeedPaneComponent implements OnInit {
  @Input({required: true}) tabCounter = 0;
  @Input({required: true}) sidePanel = false;

  // this is a potentially shortened list of reviews from the feedQuery results.
  // it is used to display the list of reviews in the feed pane and has the
  // accurate results which are the first numResults results.
  reviewList: ReviewExtBase[] = [];

  feedQuery = FeedPaneComponent.blankQuery();

  // these are the query terms that are used in feedQuery.queryKeys
  queryTerms: string[] = [];

  // these are the location terms that are used in feedQuery.reviewloc
  locTerms: string[] = [];

  // this is the state of the filters in the feed pane
  showFilters = false;

  message = '';

  static PAGE_SIZE = 20;
  static RANGE_IN_MILES = 100;

  async ngOnInit() {
    await this.pullFeed();
  }

  setShowFilters(show: boolean) {
    this.showFilters = show;
  }

  nextPage() {
    this.feedQuery.numResults += FeedPaneComponent.PAGE_SIZE;
    this.pullFeed();
  }

  // same feed query but starting over from the beginning
  refreshFeed() {
    this.feedQuery.numResults = FeedPaneComponent.PAGE_SIZE;
    this.feedQuery.exhausted = false;
    this.feedQuery.results = [];
    this.feedQuery.pullInfo = [];
    this.feedQuery.wordCloud = {};
    this.feedQuery.locWordCloud = {};
    this.reviewList = [];
    this.pullFeed();
  }

  // clears feed query and starts with no restrictions
  resetFeed() {
    this.feedQuery = FeedPaneComponent.blankQuery();
    this.queryTerms = [];
    this.locTerms = [];
    this.pullFeed();
  }

  static blankQuery(): FeedQuery {
    const blank: FeedQuery = {
      queryKeys: [],
      numResults: FeedPaneComponent.PAGE_SIZE,
      pageSize: FeedPaneComponent.PAGE_SIZE,
      reviewloc: {},
      rangeInMiles: FeedPaneComponent.RANGE_IN_MILES,
      pullInfo: [],
      exhausted: false,
      results: [],
      wordCloud: {},
      locWordCloud: {},
    };
    return blank;
  }

  allPulled() {
    return (
      this.feedQuery.exhausted &&
      this.feedQuery.results.length === this.reviewList.length
    );
  }

  async pullFeed() {
    log(`calling GET_FEED`, DebugLevel.INFO);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('GET_FEED', this.feedQuery).serialize(),
      );
      log(
        `raw response to getting feed for tab: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      // update feedQuery with the new results
      this.feedQuery = Response.fromSerialized(raw).getPayload() as FeedQuery;
      this.reviewList = this.feedQuery.results.slice(
        0,
        this.feedQuery.numResults,
      );
    } catch (error) {
      if (error instanceof Error) {
        this.message = error.message;
      } else {
        this.message = 'unknown error getting feed';
      }
    }
  }

  // get the base terms for the word cloud
  getBaseTerms() {
    const baseTerms = new Map<string, number>();
    for (const [token, count] of Object.entries(this.feedQuery.wordCloud)) {
      baseTerms.set(token, count);
    }
    for (const [token, count] of Object.entries(this.feedQuery.locWordCloud)) {
      baseTerms.set(token, count);
    }
    return baseTerms;
  }

  updateTerms(newTerms: string[]) {
    this.showFilters = false;
    log(`updateTerms: ${JSON.stringify(newTerms)}`, DebugLevel.DETAIL);

    const emptyLoc: ReviewLoc = {};
    const reviewLoc = new ReviewLocImp(emptyLoc);
    const newQueryTerms: string[] = [];
    const newLocTerms: string[] = [];
    for (const term of newTerms) {
      const [prefix, val] = getPrefixAndTerm(term);
      if (reviewLoc.setTerm(prefix, val)) {
        newLocTerms.push(term);
      } else {
        newQueryTerms.push(term);
      }
    }
    ReviewLocImp.normalize(reviewLoc);
    if (
      !arraysEqual(newQueryTerms, this.queryTerms) ||
      !arraysEqual(newLocTerms, this.locTerms)
    ) {
      this.queryTerms = newQueryTerms;
      this.locTerms = newLocTerms;
      const tokens: string[] = [];
      for (const term of this.queryTerms) {
        tokens.push(makeToken(term));
      }
      this.feedQuery.queryKeys = tokens;
      this.feedQuery.reviewloc = reviewLoc;
      this.refreshFeed();
    }
  }
}
