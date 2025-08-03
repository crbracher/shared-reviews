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
import {MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelContent} from '@angular/material/expansion';
import {MatListItemMeta} from '@angular/material/list';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {relAttrs} from '../common/Common';
import {SchemaInst} from '../common/SchemaInst';
import type {SchemaInstInt} from '../common/SchemaInstInt';
import type {SchemaSuggestedKeys} from '../common/SchemaSuggestedKeys';
import { SchemaPageDataKeyComponent } from './schema_page_data_key_component';

/** display page for a SchemaInstInt that we picked up on the page */
@Component({
    selector: 'app-schema-page-data-obj-component',
    templateUrl: './schema_page_data_obj_component.ng.html',
    styleUrls: ['./schema_page_data_obj_component.scss', './global.css'],
    imports: [
        MatExpansionPanel,
        MatExpansionPanelHeader,
        MatCard,
        MatCardContent,
        MatExpansionPanelContent,
        MatCardActions,
        MatButton,
        MatTooltip,
        MatListItemMeta,
        MatIconModule,
        SchemaPageDataKeyComponent,
    ],
})
export class SchemaPageDataObjComponent implements OnInit {
  @Input() schemaInst: SchemaInstInt = {
    type: '',
    keys: [],
    originalKeys: [],
    details: {},
    sortKey: 0,
  };

  suggestedKeys: SchemaSuggestedKeys[] = [];

  hasSchemaDetails() {
    return Object.keys(this.schemaInst.details).length > 0;
  }
  hasOriginalKeys() {
    return this.schemaInst.originalKeys.length > 0;
  }

  showFullSchema = false;
  showMatchedSchema = false;
  showTransform = false;
  showKeyDetails = false;

  setShowKeyDetails(show: boolean) {
    this.showKeyDetails = show;
    this.showFullSchema = false;
    this.showMatchedSchema = false;
    this.showTransform = false;
  }
  setShowFullSchema(show: boolean) {
    this.showFullSchema = show;
    this.showMatchedSchema = false;
    this.showKeyDetails = false;
    this.showTransform = false;
  }

  setShowMatchedSchema(show: boolean) {
    this.showMatchedSchema = show;
    this.showFullSchema = false;
    this.showKeyDetails = false;
    this.showTransform = false;
  }

  setShowTransform(show: boolean) {
    this.showTransform = show;
    this.showKeyDetails = false;
    this.showFullSchema = false;
    this.showMatchedSchema = false;
  }

  // do we have any data with which to recommend a key?
  // have to have a transform plus some original keys that are set
  hasKeyData() {
    return this.schemaInst.originalKeys.length > 0;
  }

  // did we find any matched data with the transform?
  // even if no key data matched, could have picked up some descriptive data
  hasMatchedData() {
    return Object.keys(this.schemaInst.details).length > 0;
  }

  getTransformDisplay() {
    return JSON.stringify(this.schemaInst.transform ?? {}, null, 2);
  }

  getMatchedSchemaDisplay() {
    const matchedData: string[] = [];
    for (const [key, value] of Object.entries(this.schemaInst.details)) {
      matchedData.push(`${key} => '${value}'`);
    }
    if (matchedData.length > 0) {
      return JSON.stringify(matchedData, null, 2);
    }
    return 'No data matched the transform';
  }

  getFullSchemaDisplay() {
    return JSON.stringify(this.schemaInst.schemaData ?? {}, null, 2);
  }

  getKeyDetailsDisplay() {
    return JSON.stringify(this.schemaInst.originalKeys ?? {}, null, 2);
  }

  getRelAttrs() {
    return relAttrs();
  }

  ngOnInit() {
    this.suggestedKeys = SchemaInst.computeSuggestedKeys(
      this.schemaInst.transform ??
        SchemaInst.dummyTransform(this.schemaInst.type),
      this.schemaInst.originalKeys,
    );
  }
}
