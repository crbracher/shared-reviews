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
import {formatRating, ratingColor} from '../common/Common';
import type {ReviewSummary} from '../common/ReviewSummary';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent } from '@angular/material/expansion';
import { ReviewListComponent } from './review_list_component';

/** Review Summary component */
@Component({
    selector: 'app-review-summary-component',
    templateUrl: './review_summary_component.ng.html',
    styleUrls: ['./review_summary_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatExpansionPanelContent,
        ReviewListComponent,
    ],
})
export class ReviewSummaryComponent implements OnInit {
  @Input() reviewSummary: ReviewSummary = {
    reviews: [],
    rating: 0,
    type: '',
    clause: '',
    sortKey: 0,
  };
  @Input({required: true}) sidePanel = false;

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
}
