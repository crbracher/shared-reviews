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
import type {ReviewExtBase} from '../common/ReviewExt';
import {ReviewExtImp} from '../common/ReviewExtImp';
import {locToString} from '../common/ReviewLoc';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent } from '@angular/material/expansion';
import { MatCard, MatCardContent, MatCardActions } from '@angular/material/card';
import { TitleComponent } from './title_component';
import { MdComponent } from './md_component';
import { IconLinkComponent } from './icon_link_component';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { SnippetComponent } from './snippet_component';

/** Review Entry component */
@Component({
    selector: 'app-review-entry-component',
    templateUrl: './review_entry_component.ng.html',
    styleUrls: ['./review_entry_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatCard,
        TitleComponent,
        MatExpansionPanelContent,
        MatCardContent,
        MdComponent,
        IconLinkComponent,
        MatTooltip,
        MatButton,
        SnippetComponent,
        MatCardActions,
    ],
})
export class ReviewEntryComponent implements OnInit {
  ngOnInit() {}

  @Input() review: ReviewExtBase = ReviewExtImp.makeEmptyReviewExt();
  @Input({required: true}) sidePanel = false;

  getContent() {
    // advisors rating prefix, review content, advisors rating suffix
    return [
      this.review.baseInfo.rp ?? '',
      this.review.review.content ?? '',
      this.review.baseInfo.rs ?? '',
    ].join('\n');
  }

  getSnippet() {
    return this.review.review.snippet ?? {textPairs: []};
  }

  // passes width of text field to title component
  widthCalcValue = 'calc(min(95vw - 195px, 305px)';
  getReviewRating() {
    return this.review.review.rating ?? 0;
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

  hasType() {
    return this.review.review.type !== '';
  }
  getType() {
    return this.review.review.type ?? '';
  }

  getSingleSite() {
    if (!this.hasSites()) return '';
    const url = 'http://' + (this.review.review.sites?.[0] ?? '');
    return url;
  }

  hasSites() {
    return this.review.review.sites && this.review.review.sites.length > 0;
  }

  hasMultipleSites() {
    return this.review.review.sites && this.review.review.sites.length > 1;
  }

  getSites() {
    return this.review.review.sites
      ? this.review.review.sites.join(' OR ')
      : '';
  }

  hasKeys() {
    return this.review.review.keys.length > 0;
  }
  getKeys() {
    return this.review.review.keys.join(' OR ');
  }

  hasKeywords() {
    return this.review.review.kw && this.review.review.kw?.length > 0;
  }
  getKeywords() {
    return this.review.review.kw?.join(', ') ?? '';
  }

  hasLocation() {
    return this.review.review.locs && this.review.review.locs?.length > 0;
  }
  getLocations() {
    const locStrs: string[] = [];
    for (const loc of this.review.review.locs ?? []) {
      const locstr = locToString(loc);
      if (locstr) locStrs.push(locstr);
    }
    return locStrs.join(' OR ');
  }

  hasReviewDate() {
    return (
      Number(this.review.review.dt) > 0 && !isNaN(Number(this.review.review.dt))
    );
  }
  getReviewDate() {
    if (!this.hasReviewDate()) return '';
    // time is in second, switch to milliseconds
    const d = new Date(Number(this.review.review.dt * 1000));
    return d.toLocaleString();
  }
}
