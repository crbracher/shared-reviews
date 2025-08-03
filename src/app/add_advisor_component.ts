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

/// <reference types="@types/chrome" />

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, ValidationErrors, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {MatSnackBar} from '@angular/material/snack-bar';
import {merge} from 'rxjs';
import {AdvisorDataInt} from '../common/AdvisorDataInt';
import {
  DebugLevel,
  emptyAdvisorDataInt,
  getAdvisorId,
  log,
  sanitizeStr,
} from '../common/Common';
import {FetchError, isFetchError} from '../common/FetchError';
import {getAdvisor} from '../common/HttpFetcher';
import {Request} from '../common/Request';
import {Response} from '../common/Response';
import {ReviewSummary} from '../common/ReviewSummary';
import {showSnackbar} from './utilities';
import { MatTooltip } from '@angular/material/tooltip';
import { MatFormField, MatLabel, MatHint, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatAccordion } from '@angular/material/expansion';
import { NewAdvisorSummaryComponent } from './new_advisor_summary_component';
import { AdvisorFormComponent } from './advisor_form_component';

/**
 * Add Advisor component. Can take a manually entered url or a spreadsheet id.
 * Also shows a list of recommended advisors if there are any.
 * Calls the advisor form component to do the review the data before loading it.
 */
@Component({
    selector: 'app-add-advisor-component',
    templateUrl: './add_advisor_component.ng.html',
    styleUrls: ['./add_advisor_component.scss', './global.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        FormsModule,
        MatTooltip,
        MatFormField,
        MatLabel,
        MatInput,
        ReactiveFormsModule,
        MatHint,
        MatError,
        MatAccordion,
        NewAdvisorSummaryComponent,
        AdvisorFormComponent,
    ],
})
export class AddAdvisorComponent implements OnInit, OnChanges {
  @Input({required: true}) tabCounter = 0;
  @Input({required: true}) sidePanel = false;
  private readonly snackBar = inject(MatSnackBar);

  advisor = emptyAdvisorDataInt();
  reviewSummaries: ReviewSummary[] = [];

  summary = {
    reviews: [],
    rating: 0,
    type: 'Advisor',
    clause: 'type=advisor',
    sortKey: 0,
  };

  // are we getting the advisor id from the user, or using it to add the advisor?
  doHaveAdvisor = signal(false);

  constructor() {
    merge(this.advisorId.statusChanges, this.advisorId.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.updateErrorMessage();
      });
  }

  async ngOnInit() {
    // first load this tab won't be selected, so we don't want to reload the
    // page.
    if (this.tabCounter) {
      await this.reloadPage();
    }
  }

  async ngOnChanges() {
    await this.reloadPage();
  }

  reloadCounter = 0;
  async reloadPage() {
    log(`reloadPage ${this.reloadCounter}`, DebugLevel.DETAIL);
    this.reviewSummaries = await this.getNewAdvisors();
    this.doHaveAdvisor.set(false);
    this.advisor = emptyAdvisorDataInt();
    this.reset();
  }

  // Form management -------------------------------------------------------------

  // following examples on https://material.angular.io/components/form-field/examples
  advisorId = new FormControl('test value', [
    Validators.required,
    this.advisorIdValidator.bind(this),
  ]);
  errorMessage = signal('');
  updateErrorMessage() {
    if (this.advisorId.hasError('required')) {
      this.errorMessage.set('No advisor id provided');
    } else if (this.advisorId.hasError('noAdvisorId')) {
      this.errorMessage.set('No advisor id provided');
    } else if (this.advisorId.hasError('notSpreadsheetUrl')) {
      this.errorMessage.set('only Google Spreadsheet url');
    } else if (this.advisorId.hasError('badChar')) {
      this.errorMessage.set('Not expecting /, ?, &, :, # in the id');
    }
  }

  advisorIdValidator(control: AbstractControl): ValidationErrors | null {
    log('calling advisorIdValidator', DebugLevel.DETAIL);
    const id = getAdvisorId(control.value ?? '');
    log(`calling advisorIdValidator id: ${id}`, DebugLevel.DETAIL);
    if (id.length === 0) {
      return {'noAdvisorId': true};
    }
    if (id.indexOf('https://') > -1 || id.indexOf('http://') > -1) {
      return {'notSpreadsheetUrl': true};
    }
    const badChars = ['/', '?', '&', ':', '#']; // not allowed in spreadsheet id
    for (let i = 0; i < badChars.length; i++) {
      if (id.indexOf(badChars[i]) > -1) {
        return {'badChar': true};
      }
    }
    return null;
  }

  // we have an advisor id, so go to the advisor form component
  async onSubmit() {
    const FORCE_PREFIX = 'force__';
    const id = getAdvisorId(this.advisorId.value ?? '');
    if (id) {
      if (id.startsWith(FORCE_PREFIX)) {
        // this is for testing where we can't load sheets in the extension
        // which are owned by the dev user (they can't be shared globally)
        await this.addTestAdvisor(id.substring(FORCE_PREFIX.length));
      } else {
        await this.addAdvisorImp(id);
      }
    }
  }

  // don't reset advisor id or doHaveAdvisor
  reset() {
    this.advisorId.reset();
    this.errorMessage.set('');
  }

  haveAdvisor() {
    return this.doHaveAdvisor();
  }

  // Manage the list of recommended advisors ----------------------------------

  // for the part of the form that offers new afvisors based on current
  // advisor recommendations
  async getNewAdvisors(): Promise<ReviewSummary[]> {
    log(`calling getNewAdvisors`, DebugLevel.INFO);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('GET_NEW_ADVISORS').serialize(),
      );
      const payload = Response.fromSerialized(raw).getPayload();
      log(
        `payload baseInfos: ${JSON.stringify(payload)} isArray: ${Array.isArray(
          payload,
        )} `,
        DebugLevel.DETAIL,
      );
      // reviews of advisors
      let reviewSummaries: ReviewSummary[] = [];
      if (Array.isArray(payload)) {
        reviewSummaries = payload as ReviewSummary[];
      }
      log(
        `addable advisors: ${JSON.stringify(reviewSummaries)}`,
        DebugLevel.DETAIL,
      );
      return reviewSummaries;
    } catch (error) {
      let message = '';
      if (error instanceof Error) {
        message = error.message;
      } else {
        message = 'unknown error getting addable advisors';
      }
      log(`error getting addable advisors: ${message}`, DebugLevel.ERROR);
      showSnackbar(this.snackBar, `Error getting addable advisors: ${message}`);
    }
    return [];
  }

  // an advisor was passed up. Add the advisor and reload the page
  async addAdvisor(id: string) {
    await this.addAdvisorImp(id);
  }

  // manage adding of new advisores -------------------------------------------

  // actual function to add the advisor
  // checks if already present
  async addAdvisorImp(id: string) {
    log(`addAdvisor: ${id}`, DebugLevel.DETAIL);
    const exists = await this.advisorExists(id);
    if (exists) {
      this.reset();
      this.errorMessage.set('Advisor already present');
      return;
    }
    if (id.length > 0) {
      const response = await getAdvisor(id);
      if (isFetchError(response)) {
        const fetchError = response as FetchError;
        this.reset();
        this.errorMessage.set(`Failed to add advisor: ${fetchError.status}`);
        return;
      }
      this.advisor = response as AdvisorDataInt;
      this.advisor.baseInfo.nr = this.advisor.reviews.length;
      // turn on auto sync for new advisors by default
      this.advisor.baseInfo.autoSync = true;
      this.doHaveAdvisor.set(true);
    } else {
      // don't have to reload the page, since the advisors didn't change
      this.reset();
      this.errorMessage.set('No advisor id provided');
    }
  }

  // advisor form component is done, so go back to the add advisor component
  async addAdvisorDone(success: boolean) {
    const lastAdvisor = sanitizeStr(this.advisor.baseInfo.n);
    // may not need full reload for cancel case, but avoid potential issues
    // where some state persists
    await this.reloadPage();
    if (success) {
      showSnackbar(
        this.snackBar,
        `Added: ${lastAdvisor}. Reload pages to see ratings.`,
      );
    } else {
      showSnackbar(this.snackBar, `Canceled: ${lastAdvisor}.`);
    }
  }

  // check if the advisor is already present
  async advisorExists(id: string) {
    log(`calling advisorExists for: ${id}`, DebugLevel.INFO);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('ADVISOR_EXISTS', {}, id).serialize(),
      );
      log(
        `raw response to advisorExists: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const existsStr = Response.fromSerialized(raw).getText();
      return existsStr === 'true';
    } catch (error) {
      if (error instanceof Error) {
        this.errorMessage.set(
          `Error checking if advisor present: ${error.message}`,
        );
      } else {
        this.errorMessage.set('Unknown error checking if advisor present');
      }
    }
    return false;
  }

  // manage the adding of test advisors -----------------------------------------

  // add a test advisor. This is for testing where we can't load sheets in the
  // extension which are owned by the dev user (they can't be shared globally)
  async addTestAdvisor(id: string) {
    log(`addTestAdvisor: ${id}`, DebugLevel.DETAIL);
    const advisor = emptyAdvisorDataInt();
    advisor.baseInfo.id = id;
    advisor.baseInfo.n = 'My Test Advisor';
    advisor.baseInfo.a =
      'Test Advisor. Note that this is a test advisor which likely will not sync';
    advisor.baseInfo.r = 5;
    advisor.baseInfo.nr = 0;
    advisor.baseInfo.consent = true;
    advisor.baseInfo.consentText = 'test';
    advisor.baseInfo.directory = true;
    advisor.baseInfo.autoSync = true;
    const exists = await this.advisorExists(id);
    if (exists) {
      this.reset();
      this.errorMessage.set('Advisor already present');
      return;
    }
    await this.storeTestAdvisor(advisor);
  }
  async storeTestAdvisor(advisor: AdvisorDataInt) {
    log(
      `for test advisor: calling upsertAdvisor with: ${JSON.stringify(advisor)}`,
      DebugLevel.INFO,
    );
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('ADD_ADVISOR', advisor).serialize(),
      );
      log(
        `raw response to uploading advisor: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const loadedStr = Response.fromSerialized(raw).getText();
      const loaded = loadedStr === 'true';
      if (loaded) {
        showSnackbar(this.snackBar, `Loaded test advisor`);
      } else {
        showSnackbar(this.snackBar, `Failed to load test advisor`);
      }
    } catch (error) {
      if (error instanceof Error) {
        showSnackbar(
          this.snackBar,
          `Failed to load test advisor: ${error.message}`,
        );
      } else {
        showSnackbar(this.snackBar, `Unknown error uploading test advisor`);
      }
    }
  }
}
