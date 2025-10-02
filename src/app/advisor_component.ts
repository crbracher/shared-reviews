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

import {Component, inject, Input, OnInit} from '@angular/core';
import {MatButton } from '@angular/material/button';
import {MatCard, MatCardContent, MatCardActions} from '@angular/material/card';
import {MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent} from '@angular/material/expansion';
import {MatIconModule} from '@angular/material/icon';
import {MatListItemMeta, MatList, MatListItem} from '@angular/material/list';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatSlider, MatSliderThumb} from '@angular/material/slider';
import {MatTooltip} from '@angular/material/tooltip';
import type {BaseInfo, IconData} from '../common/BaseInfo';
import {BaseInfoImp} from '../common/BaseInfoImp';
import {DebugLevel, formatRating, log} from '../common/Common';
import {FetchError, isFetchError} from '../common/FetchError';
import {requestCheck} from '../common/HttpFetcher';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {refreshSheet} from '../common/SheetRefresh';
import {showSnackbar} from './utilities';
import { TitleComponent } from './title_component';
import { MdComponent } from './md_component';
import { IconLinkComponent } from './icon_link_component';

/** Advisor component. */
@Component({
    selector: 'app-advisor-component',
    templateUrl: './advisor_component.ng.html',
    styleUrls: ['./advisor_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatCard,
        TitleComponent,
        MatExpansionPanelContent,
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
        MatList,
        MatListItem,
    ],
})
export class AdvisorComponent implements OnInit {
  @Input() advisor: BaseInfo = new BaseInfoImp();
  @Input({required: true}) sidePanel = false;
  wasDeleted = false;
  showDetails = false;
  private readonly snackBar = inject(MatSnackBar);

  lastSourceUpdate = '';
  lastCheck = '';
  lastUpdate = '';
  numberOfReviews = 0;
  lastError = '';
  reviewPrefix = '';
  reviewSuffix = '';
  userRating = 0;
  isMine = false;
  isSyncEnabled = false;
  useAdvisorName = '';
  useIconData: IconData = {};
  didConsent = false;
  consentText = '';
  directoryOpt = false;

  setFields() {
    this.lastSourceUpdate = this.getLastUpdated();
    this.lastCheck = this.getLastCheck();
    this.lastUpdate = this.getLastGoodCheck();
    this.numberOfReviews = this.getNumberOfReviews();
    this.lastError = this.getLastError();
    this.reviewPrefix = this.getReviewPrefix();
    this.reviewSuffix = this.getReviewSuffix();
    this.userRating = this.getUserRating();
    this.isMine = this.advisor.me ?? false;
    this.isSyncEnabled = this.advisor.autoSync ?? false;
    this.useAdvisorName = this.advisor.n ?? '';
    this.useIconData = this.advisor.iconData ?? '';
    this.didConsent = this.advisor.consent ?? false;
    this.consentText = this.advisor.consentText ?? '';
    this.directoryOpt = this.advisor.directory ?? false;
  }

  // capture the change once the user is done dragging
  // tslint:disable-next-line:no-any
  async onSliderChange(event: any) {
    if (typeof event.value === 'number') {
      const tmpRating = event.value;
      log(`slider change: ${tmpRating}`, DebugLevel.DETAIL);
      try {
        const advisorTmp = new BaseInfoImp();
        advisorTmp.id = this.advisor.id;
        advisorTmp.r = tmpRating;
        const raw = await chrome.runtime.sendMessage(
          new Request('UPDATE_ADVISOR_RATING', advisorTmp).serialize(),
        );
        log(
          `raw response to update rating: ${JSON.stringify(raw)}`,
          DebugLevel.DETAIL,
        );
        const response = Response.fromSerialized(raw);
        const updated = response.getText();
        if (updated === 'true') {
          this.userRating = event.value;
          this.advisor.r = this.userRating;
          log(`updating rating advisor: ${this.userRating}`, DebugLevel.ERROR);
        } else {
          log(
            `failed updating rating advisor: ${response.getError()}`,
            DebugLevel.ERROR,
          );
        }
      } catch (e: unknown) {
        log(
          `error updating advisor rating: id: ${this.advisor.id} ${JSON.stringify(e)}`,
          DebugLevel.DETAIL,
        );
      }
    }
  }

  // section for details
  setShowDetails(show: boolean) {
    this.showDetails = show;
  }

  getLastUpdated() {
    if (!this.advisor.ts) {
      return 'Not Set';
    } else {
      return new Date(this.advisor.ts * 1000).toLocaleString();
    }
  }

  getLastCheck() {
    if (!this.advisor.checkTs) {
      return 'Not Set';
    } else {
      return new Date(this.advisor.checkTs * 1000).toLocaleString();
    }
  }

  getLastGoodCheck() {
    if (!this.advisor.lastGoodTs) {
      return 'Not Set';
    } else {
      return new Date(this.advisor.lastGoodTs * 1000).toLocaleString();
    }
  }

  getNumberOfReviews() {
    return this.advisor.nr ?? 0;
  }

  // for title component
  widthCalcValue = 'calc(min(95vw - 170px, 320px)';
  getUserRating() {
    return this.advisor.r ?? 0;
  }
  getMainTooltip() {
    return 'Sets weight for the ratings of this advisor for the overall personalized rating for you';
  }
  // if wasDeleted, show close icon. Otherwise, if isMine, show person icon.
  getExtraIcon() {
    if (this.wasDeleted) {
      return 'close';
    } else if (this.isMine) {
      return 'person';
    }
    return '';
  }
  getExtraIconStyle() {
    if (this.wasDeleted) {
      return 'color: red; padding: 2px;';
    } else if (this.isMine) {
      return 'color: green; padding: 2px;';
    }
    return '';
  }
  getExtraIconTooltip() {
    if (this.wasDeleted) {
      return "Advisor was deleted. To restore, go to the 'Add Advisor' tab to reenter the url or select the advisor from the list.";
    } else if (this.isMine) {
      return 'Advisor is yours. Toggle off to set as not yours.';
    }
    return '';
  }

  // for slider
  formatRating(rating: number) {
    return formatRating(rating);
  }

  getLastError() {
    if (this.advisor.lastError) {
      const errorData: string[] = [];
      if (this.advisor.lastError.code) {
        errorData.push('code: ' + this.advisor.lastError.code.toString());
      }
      if (this.advisor.lastError.message) {
        errorData.push('message: ' + this.advisor.lastError.message);
      }
      if (this.advisor.lastError.status) {
        errorData.push('status: ' + this.advisor.lastError.status.toString());
      }
      return errorData.join(', ');
    }
    return 'No Error';
  }

  getReviewPrefix() {
    return this.advisor.rp ?? 'No Review Prefix';
  }

  getReviewSuffix() {
    return this.advisor.rs ?? 'No Review Suffix';
  }

  // get the current advisor from the background script
  // Used for cases where the refresh failed but we want to show updated
  // data for failed syncing, including the latest error
  async showCurrentAdvisor() {
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('GET_ADVISOR', {}, this.advisor.id).serialize(),
      );
      log(
        `raw response to showCurrentAdvisor: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      if (response.isText() && response.getText() === 'false') {
        this.wasDeleted = true;
        return;
      } else if (response.isText()) {
        log(
          `unexpected response to showCurrentAdvisor: ${response.getText()}`,
          DebugLevel.ERROR,
        );
      } else {
        const tmpAdvisor = response.getPayload() as BaseInfo;
        if (tmpAdvisor.id === this.advisor.id) {
          log(
            `showCurrentAdvisor with base info: ${JSON.stringify(tmpAdvisor)}`,
            DebugLevel.DETAIL,
          );
          this.advisor = tmpAdvisor;
          this.setFields();
        } else {
          log(
            `failed showCurrentAdvisor: ${response.getError()}`,
            DebugLevel.ERROR,
          );
        }
      }
    } catch (e: unknown) {
      log(
        `error showCurrentAdvisor: id: ${this.advisor.id} ${JSON.stringify(e)}`,
        DebugLevel.DETAIL,
      );
    }
  }

  async refreshAdvisor() {
    log('Refreshing advisor:' + this.advisor.id, DebugLevel.DETAIL);
    try {
      // have to call webapp here. If called on the backend, the permissions for the refresh call won't pop up
      if (this.isMine) {
        const response = await refreshSheet(this.advisor.id);
        if (response.completed) {
          // TODO get returned JSON time to check against what we refresh to
          // make sure we have the latest version locally and that our latest changes
          // are visible to others via requestCheck
          await requestCheck(this.advisor.id);
        } else if (response.noPermission) {
          // TODO check other problematic conditions
          showSnackbar(this.snackBar, `No Permissions on this sheet`);
        }
      }
    } catch (e: unknown) {
      log(
        `error refreshing advisor: id: ${this.advisor.id} ${JSON.stringify(e)}`,
        DebugLevel.DETAIL,
      );
      showSnackbar(this.snackBar, `Unknown error calling refreshing advisor`);
    }

    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('REFRESH_ADVISOR', {}, this.advisor.id).serialize(),
      );
      log(
        `raw response to refreshing advisor: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      if (response.isText() && response.getText() === 'false') {
        showSnackbar(this.snackBar, `Advisor already up to date`);
        await this.showCurrentAdvisor();
        return;
      }
      if (isFetchError(response.getPayload())) {
        // handle failure toast message
        const fetchError = response.getPayload() as FetchError;
        showSnackbar(
          this.snackBar,
          `Failed to refresh advisor: ${fetchError.status}`,
        );
        await this.showCurrentAdvisor();
        return;
      }
      // handle success toast message
      const tmpAdvisor = response.getPayload() as BaseInfo;
      if (tmpAdvisor.id === this.advisor.id) {
        log(
          `refreshing advisor with base info: ${JSON.stringify(tmpAdvisor)}`,
          DebugLevel.DETAIL,
        );
        showSnackbar(this.snackBar, `Advisor refreshed`);
        this.advisor = tmpAdvisor;
        this.setFields();
      } else {
        log(
          `failed refreshing advisor: ${response.getError()}`,
          DebugLevel.ERROR,
        );
        showSnackbar(this.snackBar, `Failed to refresh advisor`);
      }
    } catch (e: unknown) {
      log(
        `error refreshing advisor: id: ${this.advisor.id} ${JSON.stringify(e)}`,
        DebugLevel.DETAIL,
      );
      showSnackbar(this.snackBar, `Unknown error refreshing advisor`);
    }
  }

  async setThisIsMine(isMine: boolean) {
    log(
      'Setting this is mine for advisor:' + this.advisor.id,
      DebugLevel.DETAIL,
    );
    try {
      const command = isMine ? 'SET_IS_MINE' : 'SET_NOT_MINE';
      const raw = await chrome.runtime.sendMessage(
        new Request(command, {}, this.advisor.id).serialize(),
      );
      log(
        `raw response to setting this is mine: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      if (response.isText() && response.getText() === 'true') {
        if (isMine) {
          this.advisor.me = true;
          this.isMine = true;
          showSnackbar(this.snackBar, `Advisor set as yours`);
        } else {
          this.advisor.me = false;
          this.isMine = false;
          showSnackbar(this.snackBar, `Advisor set as not yours`);
        }
      } else {
        log(
          `failed setting this is mine: ${response.getError()}`,
          DebugLevel.ERROR,
        );
        showSnackbar(this.snackBar, `Failed to set this as yours`);
      }
    } catch (e: unknown) {
      log(
        `error setting this is yours: id: ${this.advisor.id} ${JSON.stringify(e)}`,
        DebugLevel.DETAIL,
      );
      showSnackbar(this.snackBar, `Unknown error setting this as yours`);
    }
  }

  async autoSyncAdvisor(sync: boolean) {
    log('Auto syncing advisor:' + this.advisor.id, DebugLevel.DETAIL);
    try {
      const syncOptStr = sync ? 'SYNC_ADVISOR_ON' : 'SYNC_ADVISOR_OFF';
      const raw = await chrome.runtime.sendMessage(
        new Request(syncOptStr, {}, this.advisor.id).serialize(),
      );
      log(
        `raw response to sync change: ${syncOptStr} ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      if (response.getText() === 'true') {
        this.advisor.autoSync = sync;
        this.isSyncEnabled = this.advisor.autoSync ?? false;
        if (this.isSyncEnabled) {
          showSnackbar(this.snackBar, `Advisor sync turned on`);
        } else {
          showSnackbar(this.snackBar, `Advisor sync turned off`);
        }
      }
    } catch (e: unknown) {
      log(
        `error turning on syncing for advisor: ${JSON.stringify(e)}`,
        DebugLevel.DETAIL,
      );
      showSnackbar(this.snackBar, `Failed to change sync setting`);
    }
  }

  async deleteAdvisor() {
    log('Deleting advisor:' + this.advisor.id, DebugLevel.DETAIL);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('DROP_ADVISOR', {}, this.advisor.id).serialize(),
      );
      log(
        `raw response to deleting advisor: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const droppedStr = Response.fromSerialized(raw).getText();
      this.wasDeleted = droppedStr === 'true';
      showSnackbar(this.snackBar, `Advisor deleted`);
    } catch (e: unknown) {
      log(`error deleting advisor: ${JSON.stringify(e)}`, DebugLevel.DETAIL);
      showSnackbar(this.snackBar, `Failed to delete advisor`);
    }
  }
  ngOnInit() {
    this.setFields();
  }
}
