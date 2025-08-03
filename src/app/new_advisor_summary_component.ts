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

import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {
  DebugLevel,
  formatRating,
  getAdvisorId,
  log,
  ratingColor,
} from '../common/Common';
import type {ReviewSummary} from '../common/ReviewSummary';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent } from '@angular/material/expansion';
import { MatTooltip } from '@angular/material/tooltip';
import { MatError } from '@angular/material/form-field';
import { NewAdvisorListComponent } from './new_advisor_list_component';

/** this component holds the summary of a New Advisor, including the list
 * of reviews that make up the summary
 */
@Component({
    selector: 'app-new-advisor-summary-component',
    templateUrl: './new_advisor_summary_component.ng.html',
    styleUrls: ['./new_advisor_summary_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatTooltip,
        MatExpansionPanelContent,
        MatError,
        NewAdvisorListComponent,
    ],
})
export class NewAdvisorSummaryComponent implements OnInit {
  @Input({required: true}) reviewSummary: ReviewSummary = {
    reviews: [],
    rating: 0,
    type: '',
    clause: '',
    sortKey: 0,
  };
  @Output() readonly advisorIdEvent = new EventEmitter<string>();

  broken = false;
  error = '';

  ngOnInit() {}

  getSummaryTitle() {
    return `${this.reviewSummary.type} - ${this.reviewSummary.clause}`;
  }

  getRatingRGB() {
    return ratingColor(this.reviewSummary.rating);
  }

  getRatingStr() {
    return formatRating(this.reviewSummary.rating);
  }

  emitId() {
    const httpsPrefix = 'https://';
    let id = '';
    for (const review of this.reviewSummary.reviews) {
      for (const site of review.review.sites ?? []) {
        // since site urls are normalized, we need to add the https prefix
        // back in
        id = getAdvisorId(httpsPrefix + site);
        if (id.length > 0) {
          log(`found advisor id: ${id} from site: ${site}`, DebugLevel.INFO);
          break;
        }
      }
    }
    if (id.length > 0) {
      log(`emitting advisor id: ${id}`, DebugLevel.INFO);
      this.advisorIdEvent.emit(id);
    } else {
      log(
        `new advisor summary has no advisor id: ${JSON.stringify(this.reviewSummary)}`,
        DebugLevel.ERROR,
      );
      this.broken = true;
      this.error = "Broken advisor id. Can't add it.";
    }
  }
}
