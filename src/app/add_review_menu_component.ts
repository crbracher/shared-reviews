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
import {ExtraFields} from '../common/ExtractExtras';
import {GeoCoordinates} from '../common/GeoCoordinates';
import {Snippet} from '../common/Snippet';
import { MatMenuItem, MatMenuTrigger, MatMenu } from '@angular/material/menu';

/** data for a menu item */
export declare interface MenuData {
  name: string;
  menuPairs: MenuPair[];
  geoCoordinates: GeoCoordinates[];
  snippet: Snippet | null;
  extraFields: ExtraFields;
}

/** blank menu data */
export function blankMenuData(): MenuData {
  return {
    name: '',
    menuPairs: [],
    geoCoordinates: [],
    snippet: null,
    extraFields: {urls: [], keywords: []},
  };
}

/** named menu data */
export function namedMenuData(name: string): MenuData {
  const menuData = blankMenuData();
  menuData.name = name;
  return menuData;
}

/** data for a menu pair */
export declare interface MenuPair {
  label: string;
  value: string;
}

/** menu result */
export declare interface MenuResult {
  menuData: MenuData;
  menuPair: MenuPair;
}

/** blank menu result */
export function blankMenuResult(): MenuResult {
  return {
    menuData: blankMenuData(),
    menuPair: {'label': '', 'value': ''},
  };
}

/** manages the nested menu for the add review component */
@Component({
    selector: 'app-add-review-menu-component',
    templateUrl: './add_review_menu_component.ng.html',
    styleUrl: './add_review_menu_component.scss',
    imports: [
        MatMenuItem,
        MatMenuTrigger,
        MatMenu,
    ],
})
export class AddReviewMenuComponent implements OnInit {
  @Input({required: true}) menuData: MenuData = blankMenuData();
  @Output() readonly pickedPair = new EventEmitter<MenuResult>();

  ngOnInit() {}

  static readonly TYPES_NONE = 'None';

  isNoneCase() {
    return this.menuData.name === AddReviewMenuComponent.TYPES_NONE;
  }

  picked(label: string, value = '') {
    const menuPair: MenuPair = {
      'label': label,
      'value': value,
    };
    const menuResult: MenuResult = {
      'menuData': this.menuData,
      'menuPair': menuPair,
    };
    this.pickedPair.emit(menuResult);
  }
}
