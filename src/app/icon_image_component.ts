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

import {Component, Input, OnChanges, OnInit} from '@angular/core';
import {MatCardAvatar} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import type {IconData} from '../common/BaseInfo';
import {DebugLevel, hashCode, log} from '../common/Common';

/** shows either an image from the advisor, or a brief text snippet, or else a icon with colors specified.
 *  Check icon names at https://material.io/icons
 *  Note that this value comes from the advisor.baseInfo.iconData field.
 */
@Component({
    selector: 'app-icon-image-component',
    templateUrl: './icon_image_component.ng.html',
    styleUrls: ['./icon_image_component.scss', './global.css'],
    imports: [
        MatCardAvatar,
        MatTooltip,
        MatIconModule,
    ],
})
export class IconImageComponent implements OnInit, OnChanges {
  @Input() iconData: IconData = {};
  @Input() advisorName = '';

  // for an icon
  iconName = '';
  color = '';
  backgroundColor = '';

  // for a text snippet
  iconText = '';
  font = '';

  // TODO - get max iconText length from common repository
  MAX_ICON_TEXT_LENGTH = 5;

  // for an image
  iconUrl = '';

  // tool tip from advisor name
  toolTip = '';

  reset() {
    this.iconUrl = '';
    this.iconName = '';
    this.iconText = '';
    this.color = '';
    this.backgroundColor = '';
    this.font = '';
    this.toolTip = '';
  }

  makeSnippet(str: string) {
    const parts = str.split(' ');
    if (parts.length > 1) {
      let str = '';
      for (
        let i = 0;
        i < Math.min(parts.length, this.MAX_ICON_TEXT_LENGTH);
        i++
      ) {
        str += parts[i].slice(0, 1).toUpperCase();
      }
      return str;
    }
    return str
      .toUpperCase()
      .replaceAll(' ', '')
      .slice(0, this.MAX_ICON_TEXT_LENGTH);
  }

  // list of light colors from https://htmlcolorcodes.com/color-names/
  static COLORS = [
    'IndianRed',
    'LightCoral',
    'Salmon',
    'DarkSalmon',
    'Pink',
    'Orange',
    'Coral',
    'Tomato',
    'Gold',
    'Yellow',
    'Lavender',
    'Plum',
    'GreenYellow',
    'Cyan',
    'PowderBlue',
    'Bisque',
    'LightGray',
    'Khaki',
  ];
  randomColor() {
    const color =
      IconImageComponent.COLORS[
        hashCode(this.iconText) % IconImageComponent.COLORS.length
      ];
    log(`randomColor: ${this.iconText} => ${color}`, DebugLevel.DEEP);
    return color;
  }

  ngOnChanges() {
    this.reset();
    this.init();
  }

  ngOnInit() {
    this.init();
  }

  init() {
    log(
      `IconImageComponent: iconData: ${JSON.stringify(this.iconData)} advisorName: ${this.advisorName}`,
      DebugLevel.DETAIL,
    );
    this.toolTip = this.advisorName;
    this.iconUrl = this.iconData.iconUrl ?? '';
    this.iconName = this.iconData.iconName ?? '';
    this.iconText = (this.iconData.iconText ?? '').slice(
      0,
      this.MAX_ICON_TEXT_LENGTH,
    );
    this.color = this.iconData.color ?? '';
    this.backgroundColor = this.iconData.backgroundColor ?? '';
    this.font = this.iconData.font ?? '';

    const wasSet =
      this.iconUrl.length > 0 ||
      this.iconName.length > 0 ||
      this.iconText.length > 0;
    if (!wasSet) {
      this.iconText = this.makeSnippet(this.advisorName);
    }
    if (this.iconText.length > 0 || this.iconName.length > 0) {
      if (this.color === '') {
        this.color = 'black';
      }
      if (this.backgroundColor === '') {
        this.backgroundColor = this.randomColor();
      }
      if (this.font === '') {
        this.font = 'ariel';
      }
    }
  }
}
