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
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatCardActions} from '@angular/material/card';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatIconModule} from '@angular/material/icon';
import {MatListItemMeta} from '@angular/material/list';
import {MatSlider, MatSliderThumb} from '@angular/material/slider';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatTooltip} from '@angular/material/tooltip';
import type {IconData} from '../common/BaseInfo';
import {
  DebugLevel,
  emptyAdvisorDataInt,
  formatRating,
  log,
  ratingColor,
  sanitizeNumber,
  sanitizeTagField,
} from '../common/Common';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {showSnackbar} from './utilities';
import { TitleComponent } from './title_component';
import { MdComponent } from './md_component';
import { IconLinkComponent } from './icon_link_component';

/**
 * form that starts pulling advisor data from someones spreadsheet
 */
@Component({
    selector: 'app-advisor-form-component',
    templateUrl: './advisor_form_component.ng.html',
    styleUrls: ['./advisor_form_component.scss', './global.css'],
    imports: [
        MatCard,
        MatCardHeader,
        MatCardTitle,
        TitleComponent,
        MatCardContent,
        MdComponent,
        MatCardActions,
        IconLinkComponent,
        MatButton,
        MatTooltip,
        MatListItemMeta,
        MatIconModule,
        MatSlider,
        MatSliderThumb,
        MatCheckbox,
        FormsModule,
    ],
})
export class AdvisorFormComponent implements OnInit, OnChanges {
  @Input({required: true}) advisor = emptyAdvisorDataInt();
  @Input({required: true}) sidePanel = false;
  @Output() readonly doneEvent = new EventEmitter<boolean>();
  private readonly snackBar = inject(MatSnackBar);

  model = {didVerify: false};
  lastUpdate = '';

  lastSourceUpdate = '';
  lastCheck = '';
  numberOfReviews = 0;
  userRating = 0;
  userRatingStr = '';
  ratingRGB = ratingColor(0);
  isSyncEnabled = false;
  useAdvisorName = '';
  useIconData: IconData = {};
  didConsent = false;
  consentText = '';
  directoryOpt = false;
  isMine = false;

  // we need to confirm that the user has verified the spreadsheet
  needVerify() {
    return !this.model.didVerify;
  }

  async ngOnInit() {
    await this.init();
  }

  ngOnChanges() {
    this.init();
  }

  async init() {
    this.reset();
    this.advisor.baseInfo.nr = Number(this.advisor.reviews.length) ?? 0;
    this.setFields();
  }

  reset() {
    this.model = {didVerify: false};
  }

  setFields() {
    this.lastSourceUpdate = this.getLastUpdated();
    this.numberOfReviews = this.getNumberOfReviews();
    this.userRating = this.getUserRating();
    this.userRatingStr = formatRating(this.userRating);
    this.ratingRGB = ratingColor(this.userRating);
    this.isMine = this.advisor.baseInfo.me ?? false;
    this.isSyncEnabled = Boolean(this.advisor.baseInfo.autoSync) ?? false;
    this.useAdvisorName = sanitizeTagField(this.advisor.baseInfo.n ?? '');
    this.useIconData = this.advisor.baseInfo.iconData ?? {};
    this.didConsent = this.advisor.baseInfo.consent ?? false;
    this.consentText = this.advisor.baseInfo.consentText ?? '';
    this.directoryOpt = this.advisor.baseInfo.directory ?? false;
  }

  // capture the change once the user is done dragging
  // tslint:disable-next-line:no-any
  async onSliderChange(event: any) {
    if (typeof event.value === 'number') {
      const tmpRating = event.value;
      this.userRatingStr = formatRating(tmpRating);
      this.ratingRGB = ratingColor(tmpRating);
      this.userRating = event.value;
      this.advisor.baseInfo.r = this.userRating;
      log(`updating rating advisor: ${this.userRating}`, DebugLevel.DETAIL);
    }
  }

  formatRating(rating: number) {
    return formatRating(rating);
  }

  // for title component
  widthCalcValue = 'calc(min(95vw - 170px, 320px)';
  getUserRating() {
    return sanitizeNumber(this.advisor.baseInfo.r ?? 0);
  }
  getMainTooltip() {
    return 'Sets weight for the ratings of this advisor for the overall personalized rating for you';
  }
  // if wasDeleted, show close icon. Otherwise, if isMine, show person icon.
  getExtraIcon() {
    if (this.isMine) {
      return 'person';
    }
    return '';
  }
  getExtraIconStyle() {
    if (this.isMine) {
      return 'color: green; padding: 2px;';
    }
    return '';
  }
  getExtraIconTooltip() {
    if (this.isMine) {
      return 'Advisor is yours. Toggle off to set as not yours.';
    }
    return '';
  }

  // detail fields
  getLastUpdated() {
    const useTime = sanitizeNumber(this.advisor.baseInfo.ts ?? 0);
    if (!useTime) {
      return 'Not Set';
    } else {
      return new Date(useTime * 1000).toLocaleString();
    }
  }

  getNumberOfReviews() {
    return sanitizeNumber(this.advisor.baseInfo.nr ?? 0);
  }

  async confirmLoad() {
    log(
      `calling upsertAdvisor with: ${JSON.stringify(this.advisor)}`,
      DebugLevel.INFO,
    );
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('ADD_ADVISOR', this.advisor).serialize(),
      );
      log(
        `raw response to uploading advisor: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const loadedStr = Response.fromSerialized(raw).getText();
      const loaded = loadedStr === 'true';
      if (loaded) {
        this.doneEvent.emit(true);
        this.reset();
      } else {
        showSnackbar(this.snackBar, `Failed to load advisor`);
      }
    } catch (error) {
      if (error instanceof Error) {
        showSnackbar(this.snackBar, `Failed to load advisor: ${error.message}`);
      } else {
        showSnackbar(this.snackBar, `Unknown error uploading advisor`);
      }
    }
  }

  cancelLoad() {
    this.doneEvent.emit(false);
    this.reset();
  }

  setThisIsMine(isMine: boolean) {
    if (isMine) {
      this.advisor.baseInfo.me = true;
      this.isMine = true;
      showSnackbar(this.snackBar, `Advisor set as yours`);
    } else {
      this.advisor.baseInfo.me = false;
      this.isMine = false;
      showSnackbar(this.snackBar, `Advisor set as not yours`);
    }
  }
  autoSyncAdvisor(sync: boolean) {
    if (sync) {
      this.advisor.baseInfo.autoSync = true;
      this.isSyncEnabled = true;
      showSnackbar(this.snackBar, `Advisor sync turned on`);
    } else {
      this.advisor.baseInfo.autoSync = false;
      this.isSyncEnabled = false;
      showSnackbar(this.snackBar, `Advisor sync turned off`);
    }
  }
}
