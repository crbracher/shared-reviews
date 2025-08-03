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
import {MatIconModule} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import type {IconData} from '../common/BaseInfo';
import {formatRating, ratingColor} from '../common/Common';
import {IconImageComponent} from './icon_image_component';

/** Title component used in accordion widgets. Main goal is to show a rating,
 * a title and a following icon along with a potential extra icon. Captured
 * here since the same pattern was repeated in multiple places.
 */
@Component({
    selector: 'app-title-component',
    templateUrl: './title_component.ng.html',
    styleUrls: ['./title_component.scss', './global.css'],
    imports: [
        MatTooltip,
        IconImageComponent,
        MatIconModule,
    ],
})
export class TitleComponent implements OnInit {
  @Input({required: true}) rating = 0;
  @Input({required: true}) title = '';
  @Input({required: true}) iconData: IconData = {};
  @Input({required: true}) advisorName = '';
  @Input() mainTooltip = '';
  // calc for width of the title text, could just be a number
  // make sure to take account of the extra icon if you have one
  @Input({required: true}) widthCalc = 'calc(min(95vw - 170px, 350px)';
  // optional extra icon which will be shown after left icon
  @Input() extraIcon = '';
  @Input() extraIconTooltip = '';
  @Input() extraIconStyle = '';

  ngOnInit() {}

  hasExtraIcon() {
    return this.extraIcon !== '';
  }

  getExtraIcon() {
    return this.extraIcon.replaceAll(' ', '_').toLowerCase();
  }

  getRatingRGB() {
    return ratingColor(this.rating);
  }
  getRatingStr() {
    return formatRating(this.rating);
  }
}
