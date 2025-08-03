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
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {MatCheckboxChange, MatCheckbox} from '@angular/material/checkbox';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {MatMenuTrigger, MatMenu, MatMenuItem} from '@angular/material/menu';
import {MatSlider, MatSliderThumb} from '@angular/material/slider';
import {MatTooltip} from '@angular/material/tooltip';
import {merge} from 'rxjs';
import {extractAddresses} from '../common/AddressExtractor';
import {BaseInfo} from '../common/BaseInfo';
import {
  breakOutUrl,
  DebugLevel,
  formatRating,
  getTimestamp,
  log,
  normalizeKey,
  ratingColor,
} from '../common/Common';
import {
  MAX_LONG_TEXT_LEN,
  MAX_REVIEW_TITLE_LEN,
  MAX_TEXT_LEN,
} from '../common/Constants';
import {extractExtraFields} from '../common/ExtractExtras';
import {PageInfo} from '../common/PageInfo';
import {Request} from '../common/Request';
import {ReviewImp} from '../common/ReviewImp';
import {SchemaInst} from '../common/SchemaInst';
import {getFormattedKey} from '../common/SchemaSuggestedKeys';
import {sendReview} from '../common/SheetUpdate';
import {extractSnippet} from '../common/Snippet';
import { blankMenuResult, MenuData, MenuResult, namedMenuData, AddReviewMenuComponent } from './add_review_menu_component';
import {SchemaPageComponent} from './schema_page_component';

/** Adds a review */
@Component({
    selector: 'app-add-review-component',
    templateUrl: './add_review_component.ng.html',
    styleUrls: ['./add_review_component.scss', './global.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatButton,
        MatMenuTrigger,
        MatTooltip,
        MatIconModule,
        MatMenu,
        MatMenuItem,
        AddReviewMenuComponent,
        MatCheckbox,
        MatError,
        MatSlider,
        MatSliderThumb,
        MatFormField,
        MatLabel,
        MatInput,
    ],
})
export class AddReviewComponent implements OnInit {
  @Input({required: true}) ownedAdvisors: BaseInfo[] = [];
  @Output() readonly doneEvent = new EventEmitter<boolean>();

  // user data
  // if only one possible advisor, we select it automatically
  selectedUser = signal(
    this.ownedAdvisors.length === 1 ? this.ownedAdvisors[0].id : '',
  );
  DEFAULT_USER_TOOLTIP =
    'Select the advisor sheet which will store this review';
  selectedUserTooltip = signal(this.DEFAULT_USER_TOOLTIP);
  selectUser(id: string, name: string) {
    this.selectedUser.set(id);
    log(
      `id: ${id} selectedUser: ${this.selectedUser()} selected name: ${name}`,
      DebugLevel.DETAIL,
    );
    this.selectedUserTooltip.set(`Selected User: ${name}`);
  }

  // page data
  typeInfos: MenuData[] = [];
  url = '';
  urlOptions: string[] = [];
  selectedUrl = signal('');
  DEFAULT_URL_TOOLTIP = 'Select the most specific url for this review';
  selectedUrlTooltip = signal(this.DEFAULT_URL_TOOLTIP);
  selectedType = signal('');
  DEFAULT_TYPE_TOOLTIP =
    'Optionally select the type and purpose for the review';
  selectedTypeTooltip = signal(this.DEFAULT_TYPE_TOOLTIP);
  // this is the selected menu data for types from the menu component
  selectedMenuResult = blankMenuResult();

  typesOnSite = signal(false);
  hasTypes = signal(false);

  // rating slider
  rating = 2.5; // initialize in the middle, an average rating
  userRatingStr = formatRating(0);
  ratingRGB = ratingColor(0);

  constructor(private readonly formBuilder: FormBuilder) {
    this.reviewForm = this.formBuilder.group({
      title: [
        '',
        [Validators.required, Validators.maxLength(MAX_REVIEW_TITLE_LEN)],
      ],
      content: ['', [Validators.maxLength(MAX_LONG_TEXT_LEN)]],
      keyword: ['', [Validators.maxLength(MAX_TEXT_LEN)]],
    });
    merge(this.reviewForm.statusChanges, this.reviewForm.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.updateErrorMessages();
      });
  }

  async ngOnInit() {
    this.setPageData(await SchemaPageComponent.getPageInfo());
  }

  // slider related functions ---------------------------------------------------
  getRatingStr() {
    return formatRating(this.rating);
  }
  getRatingRGB() {
    return ratingColor(this.rating);
  }
  myFormatRating(rating: number) {
    return formatRating(rating);
  }

  // capture the change once the user is done dragging
  // tslint:disable-next-line:no-any
  async onSliderChange(event: any) {
    if (typeof event.value === 'number') {
      this.rating = event.value;
      log(`updating rating: ${this.rating}`, DebugLevel.DETAIL);
    }
  }

  // page info related functions ------------------------------------------------

  // converts the pageInfo into a list of PageData objects, one per schemaInst
  // and one for the url itself.
  NO_URL_OPTION = 'No URL (only match types)';
  TYPES_NONE = 'None';
  setPageData(pageInfo: PageInfo | null) {
    this.typeInfos = [];
    this.url = '';
    if (!pageInfo) {
      log('no pageInfo found', DebugLevel.ERROR);
      return;
    }
    this.typeInfos.push(namedMenuData(this.TYPES_NONE));
    for (const schemaInst of pageInfo.schemaInsts) {
      const typeInfo: MenuData = {
        'name': schemaInst.type,
        'menuPairs': [],
        'geoCoordinates': extractAddresses(schemaInst.schemaData),
        'extraFields': extractExtraFields(schemaInst.schemaData),
        'snippet': extractSnippet(
          schemaInst.schemaData,
          schemaInst,
          schemaInst.transform ?? SchemaInst.dummyTransform(schemaInst.type),
        ),
      };

      const suggestedKeys = SchemaInst.computeSuggestedKeys(
        schemaInst.transform ?? SchemaInst.dummyTransform(schemaInst.type),
        schemaInst.originalKeys,
      );
      for (const suggestedKey of suggestedKeys) {
        log(`suggestedKey: ${JSON.stringify(suggestedKey)}`, DebugLevel.DETAIL);
        log(`typeInfo: ${JSON.stringify(typeInfo)}`, DebugLevel.DETAIL);
        const menuPair = {
          'label': suggestedKey.purpose,
          'value': getFormattedKey(suggestedKey),
        };
        log(`menuPair: ${JSON.stringify(menuPair)}`, DebugLevel.DETAIL);
        typeInfo.menuPairs.push(menuPair);
      }
      this.typeInfos.push(typeInfo);
    }
    if (this.typeInfos.length > 1) {
      this.hasTypes.set(true);
    }
    log(`typeInfos: ${JSON.stringify(this.typeInfos)}`, DebugLevel.DETAIL);
    this.url = pageInfo.url;
    this.urlOptions = breakOutUrl(this.url);
    this.urlOptions.push(this.NO_URL_OPTION);
    log(`urlOptions: ${this.urlOptions}`, DebugLevel.DETAIL);
    if (this.urlOptions.length > 1) {
      this.selectedUrl.set(this.urlOptions[0]);
      this.selectedUrlTooltip.set(`Selected URL: ${this.selectedUrl()}`);
    }
  }

  selectUrl(url: string) {
    if (url !== this.NO_URL_OPTION) {
      this.selectedUrl.set(url);
      this.selectedUrlTooltip.set(`Selected URL: ${this.selectedUrl()}`);
    } else {
      this.selectedUrl.set('');
      this.selectedUrlTooltip.set(this.DEFAULT_URL_TOOLTIP);
    }
  }

  selectTypeAndKeys(menuResult: MenuResult) {
    if (menuResult.menuData.name !== this.TYPES_NONE) {
      this.selectedMenuResult = menuResult;
      this.selectedType.set(menuResult.menuData.name);
      const selectedPurpose = menuResult.menuPair.label;
      const selectedKeys = menuResult.menuPair.value;
      this.selectedTypeTooltip.set(
        `Selected Type: ${this.selectedType()} Purpose: ${selectedPurpose} Keys: ${selectedKeys}`,
      );
    } else {
      this.selectedType.set('');
      this.selectedMenuResult = blankMenuResult();
      this.selectedTypeTooltip.set(this.DEFAULT_TYPE_TOOLTIP);
    }
  }

  setTypesOnSite(typesOnSite: MatCheckboxChange) {
    this.typesOnSite.set(typesOnSite.checked);
  }

  // need one of the other fields
  missingRequiredFields() {
    return this.selectedUrl() === '' && this.selectedType() === '';
  }

  // review form related functions ---------------------------------------------
  reviewForm;

  submitMessage = signal('');
  updateErrorMessages() {
    this.checkTitleErrors();
    this.checkContentErrors();
    this.checkKeywordsErrors();
    if (this.reviewForm.invalid) {
      this.submitMessage.set('Fix errors before submitting');
    } else {
      this.submitMessage.set('');
    }
  }

  titleInvalid = signal(false);
  titleErrorMessage = signal('');
  checkTitleErrors() {
    if (this.reviewForm.controls['title'].hasError('required')) {
      this.titleInvalid.set(true);
      this.titleErrorMessage.set(`Title is required`);
    } else if (this.reviewForm.controls['title'].hasError('maxlength')) {
      this.titleInvalid.set(true);
      this.titleErrorMessage.set(
        `Title too long, max ${MAX_REVIEW_TITLE_LEN} characters`,
      );
    } else {
      this.titleInvalid.set(false);
      this.titleErrorMessage.set('');
    }
  }
  contentInvalid = signal(false);
  contentErrorMessage = signal('');
  checkContentErrors() {
    if (this.reviewForm.controls['content'].hasError('maxlength')) {
      this.contentInvalid.set(true);
      this.contentErrorMessage.set(
        `Content too long, max ${MAX_LONG_TEXT_LEN} characters`,
      );
    } else {
      this.contentInvalid.set(false);
      this.contentErrorMessage.set('');
    }
  }
  keywordsInvalid = signal(false);
  keywordsErrorMessage = signal('');
  checkKeywordsErrors() {
    if (this.reviewForm.controls['keyword'].hasError('maxlength')) {
      this.keywordsInvalid.set(true);
      this.keywordsErrorMessage.set(
        `Keywords too long, max ${MAX_TEXT_LEN} characters`,
      );
    } else {
      this.keywordsInvalid.set(false);
      this.keywordsErrorMessage.set('');
    }
  }

  async onSubmit() {
    log('onSubmit', DebugLevel.DETAIL);
    const review = new ReviewImp(
      this.reviewForm.value['title'] ?? '',
      this.reviewForm.value['content'] ?? '',
      this.rating,
      getTimestamp(),
    );
    const keywordsVals = (this.reviewForm.value['keyword'] ?? '').split(',');
    for (const keywordVal of keywordsVals) {
      const useKeyword = normalizeKey(keywordVal);
      if (useKeyword !== '') {
        review.kw.push(useKeyword);
      }
    }
    const selectedUrl = this.selectedUrl();
    if (selectedUrl !== '') {
      review.sites = [selectedUrl];
    }
    if (this.selectedType() !== '') {
      review.type = this.selectedType();
      if (this.selectedMenuResult.menuPair.value !== '') {
        review.keys = this.selectedMenuResult.menuPair.value.split(' || ');
      }
      if (this.typesOnSite() && selectedUrl !== '') {
        review.typesOnSite = true;
      }
      review.inputGeoCoords = this.selectedMenuResult.menuData.geoCoordinates;
      if (this.selectedMenuResult.menuData.snippet !== null) {
        review.snippet = this.selectedMenuResult.menuData.snippet;
      }
      if (this.selectedMenuResult.menuData.extraFields.urls.length > 0) {
        review.sites.push(...this.selectedMenuResult.menuData.extraFields.urls);
      }
      if (this.selectedMenuResult.menuData.extraFields.keywords.length > 0) {
        review.kw.push(
          ...this.selectedMenuResult.menuData.extraFields.keywords,
        );
      }
    } else {
      const SITE_TYPE = 'Site';
      review.type = SITE_TYPE;
    }
    const sheetId = this.selectedUser();
    if (sheetId !== '') {
      await sendReview(sheetId, review);
      log(
        `sent-review: ${JSON.stringify(review)} ${new Date().toISOString()}`,
        DebugLevel.DETAIL,
      );
      // don't wait for the result of requestCheck (happens in background)
      this.requestCheck(sheetId);
      log(
        `sent-review requestCheck done ${new Date().toISOString()}`,
        DebugLevel.DETAIL,
      );
    }
    this.doneEvent.emit(true);
  }

  cancelReview() {
    this.doneEvent.emit(false);
  }

  requestCheck(sheetId: string) {
    try {
      // do not wait for the result
      chrome.runtime.sendMessage(
        new Request('REQUEST_CHECK', {}, sheetId).serialize(),
      );
    } catch (error) {
      let message = '';
      if (error instanceof Error) {
        message = error.message;
      } else {
        message = 'unknown error getting addable advisors';
      }
      log(`error requesting check on ${sheetId}: ${message}`, DebugLevel.ERROR);
    }
  }
}
