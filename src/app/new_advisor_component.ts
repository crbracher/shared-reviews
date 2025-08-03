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
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardContent, MatCardActions} from '@angular/material/card';
import {MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent } from '@angular/material/expansion';
import {MatIconModule} from '@angular/material/icon';
import {MatListItemMeta} from '@angular/material/list';
import {MatTooltip} from '@angular/material/tooltip';
import {formatRating, ratingColor} from '../common/Common';
import type {ReviewExt} from '../common/ReviewExt';
import {ReviewExtImp} from '../common/ReviewExtImp';
import {TitleComponent} from './title_component';

/** review of a potential new advisor */
@Component({
    selector: 'app-new-advisor-component',
    templateUrl: './new_advisor_component.ng.html',
    styleUrls: ['./new_advisor_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatCard,
        TitleComponent,
        MatExpansionPanelContent,
        MatCardContent,
        MatTooltip,
        MatCardActions,
        MatButton,
        MatListItemMeta,
        MatIconModule,
    ],
})
export class NewAdvisorComponent implements OnInit {
  @Input() review: ReviewExt = ReviewExtImp.makeEmptyReviewExt();

  ngOnInit() {}

  widthCalcValue = 'calc(min(95vw - 195px, 305px)';
  getReviewRating() {
    return this.review.review.rating;
  }
  getIconData() {
    return this.review.baseInfo.iconData ?? {};
  }
  getAdvisorName() {
    return this.review.baseInfo.n ?? '';
  }

  getAdvisorRatingRGB() {
    return ratingColor(this.review.baseInfo.r ?? 0);
  }
  getAdvisorRatingStr() {
    return formatRating(this.review.baseInfo.r ?? 0);
  }
}
