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
  inject,
  Input,
  OnChanges,
  OnInit,
} from '@angular/core';
import {MatSnackBar} from '@angular/material/snack-bar';
import {BaseInfo} from '../common/BaseInfo';
import {DebugLevel, log} from '../common/Common';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {ReviewSummary} from '../common/ReviewSummary';
import {showSnackbar} from './utilities';
import { AddReviewComponent } from './add_review_component';
import { MatTooltip } from '@angular/material/tooltip';
import { MatAccordion } from '@angular/material/expansion';
import { ReviewSummaryComponent } from './review_summary_component';

/** this component holds the list of ReviewSummaries for the tab */
@Component({
    selector: 'app-review-pane-component',
    templateUrl: './review_pane_component.ng.html',
    styleUrls: ['./review_pane_component.scss', './global.css'],
    imports: [
        AddReviewComponent,
        MatTooltip,
        MatAccordion,
        ReviewSummaryComponent,
    ],
})
export class ReviewPaneComponent implements OnInit, OnChanges {
  @Input({required: true}) tabCounter = 0;
  @Input({required: true}) sidePanel = false;
  private readonly snackBar = inject(MatSnackBar);
  addingReview = false;

  // reviews for the current tab
  reviewList: ReviewSummary[] = [];

  // can we make a review? Do we have our own Advisors where we can
  // edit the spreadsheet?
  ownedAdvisors: BaseInfo[] = [];

  constructor(private readonly changeDetectorRef: ChangeDetectorRef) {}

  async ngOnInit() {
    await this.getReviews();
    await this.getOwnedAdvisors();
  }

  async ngOnChanges() {
    this.addingReview = false;

    // no point in refreshing reviews for a non-side-panel, since its stuck
    // on the same cached tab-id review
    if (this.sidePanel) {
      log(
        `refreshing reviews for tabCounter: ${this.tabCounter}`,
        DebugLevel.INFO,
      );
      await this.getReviews();
      this.changeDetectorRef.detectChanges();
    } else {
      log(
        `not refreshing reviews for tabCounter: ${this.tabCounter}`,
        DebugLevel.INFO,
      );
    }
    // refresh the owned advisors in case we have added one
    await this.getOwnedAdvisors();
  }

  canMakeReview() {
    return this.ownedAdvisors.length > 0;
  }

  addReview() {
    this.addingReview = true;
  }

  async getOwnedAdvisors() {
    log(`calling getOwnedAdvisors`, DebugLevel.INFO);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('GET_OWNED_ADVISORS').serialize(),
      );
      log(
        `raw response to getOwnedAdvisors: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      this.ownedAdvisors = Response.fromSerialized(
        raw,
      ).getPayload() as BaseInfo[];
    } catch (error) {
      if (error instanceof Error) {
        showSnackbar(
          this.snackBar,
          `Error getting owned advisors: ${error.message}`,
        );
      } else {
        showSnackbar(this.snackBar, `Unknown error getting owned advisors`);
      }
    }
  }

  addReviewDone(success: boolean) {
    this.addingReview = false;
    if (success) {
      this.getReviews();
    }
  }

  async getReviews() {
    log(`calling GET_REVIEWS_FOR_TAB`, DebugLevel.INFO);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request(
          'GET_REVIEWS_FOR_TAB',
          {},
          this.sidePanel.toString(),
        ).serialize(),
      );
      log(
        `raw response to getting reviews for tab: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      if (!response.isText()) {
        this.reviewList = Response.fromSerialized(
          raw,
        ).getPayload() as ReviewSummary[];
      } else {
        // didn't get any reviews, so clear the list
        this.reviewList = [];
      }
    } catch (error) {
      if (error instanceof Error) {
        showSnackbar(this.snackBar, `Error getting reviews: ${error.message}`);
      } else {
        showSnackbar(this.snackBar, `Unknown error getting reviews`);
      }
    }
  }
}
