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
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import {Box, BoxGrid} from '../common/BoxGrid';
import {
  DebugLevel,
  getPrefixAndTerm,
  hashCode,
  log,
  mapsEqual,
} from '../common/Common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDivider } from '@angular/material/divider';
import { MatButton } from '@angular/material/button';

interface ButtonData {
  term: string;
  bareTerm: string;
  prefix: string;
  count: number;
  fontSize: number;
  x: number;
  y: number;
  hidden: boolean;
  color: string;
  bold: boolean;
  italic: boolean;
  skipped: boolean;
}

// style for buttons on top row
function getStyle(button: ButtonData) {
  let style =
    `font-size:${button.fontSize}px;` +
    `position:absolute;left:${button.x}px;top:${button.y}px;color:${button.color};`;
  if (button.bold) {
    style += 'font-weight:bold;';
  }
  if (button.italic) {
    style += 'font-style:italic;';
  }
  return style;
}

// style for selected buttons on bottom row
function getSelectedStyle(button: ButtonData) {
  let style = `font-size:14px; color:${button.color};padding:5px;`;
  if (button.bold) {
    style += 'font-weight:bold;';
  }
  if (button.italic) {
    style += 'font-style:italic;';
  }
  return style;
}

/**
 * This component is a cloud of buttons that can be used to select terms.
 * The terms are provided as a map of term to count.
 * The component will display the terms in descending order of count.
 * The component will also display the terms that are currently selected.
 * The component will emit an event when the selection changes.
 */
@Component({
    selector: 'app-button-cloud-component',
    templateUrl: './button_cloud_component.ng.html',
    styleUrl: './button_cloud_component.scss',
    imports: [
        MatTooltip,
        MatDivider,
        MatButton,
    ],
})
export class ButtonCloudComponent implements OnInit, OnChanges {
  @Input({required: true}) width = 300;
  @Input({required: true}) height = 300;
  @Input({required: true}) baseTerms = new Map<string, number>();
  @Input({required: true}) origSelectedTerms: string[] = [];
  @Output() readonly selectedTerms = new EventEmitter<string[]>();

  // check if the base terms have changed
  lastBaseTerms = new Map<string, number>();

  buttons: ButtonData[] = [];

  noneSelected() {
    return this.buttons.every((button) => button.hidden);
  }

  getButtonStyle(i: number) {
    if (i < this.buttons.length) {
      return getStyle(this.buttons[i]);
    } else {
      log(`getButtonStyle: ${i} out of range`, DebugLevel.ERROR);
      return '';
    }
  }
  getSelectedButtonStyle(i: number) {
    if (i < this.buttons.length) {
      return getSelectedStyle(this.buttons[i]);
    } else {
      log(`getButtonStyle: ${i} out of range`, DebugLevel.ERROR);
      return '';
    }
  }
  ngOnInit() {
    this.setButtons();
  }

  ngOnChanges() {
    if (this.stateChanged() || this.buttons.length === 0) {
      this.setButtons();
    }
  }

  // check if the base terms or selected terms have changed
  // if so, set the buttons based on the base terms and selected terms
  // otherwise, just set the buttons based on the selected terms
  stateChanged() {
    if (!mapsEqual(this.lastBaseTerms, this.baseTerms)) {
      return true;
    }
    return false;
  }

  // set the buttons based on the base terms and selected terms
  setButtons() {
    // mark that we are working for the new version
    this.lastBaseTerms = new Map<string, number>(this.baseTerms);

    const MAX_TERM_LENGTH = 25;
    let sumSpace = 0;
    this.buttons = [];
    for (const [termIn, countIn] of this.baseTerms.entries()) {
      let [prefixVal, bareTermVal] = getPrefixAndTerm(termIn);
      if (bareTermVal.length === 0) {
        // skip empty bare terms, since they won't show
        continue;
      } else if (bareTermVal.length > MAX_TERM_LENGTH + 3) {
        bareTermVal = bareTermVal.substring(0, MAX_TERM_LENGTH) + '...';
      }
      const logVal = Math.floor(Math.log(countIn + 1));
      sumSpace += bareTermVal.length * logVal;
      this.buttons.push({
        term: termIn,
        bareTerm: bareTermVal,
        prefix: prefixVal,
        count: countIn,
        fontSize: 11,
        bold: this.isBold(prefixVal),
        italic: this.isItalic(prefixVal),
        x: 0,
        y: 0,
        hidden: true, // initially all hidden since we will sort below
        color: this.getColor(prefixVal),
        skipped: false,
      });
    }
    // sort the buttons by count, largest first
    this.buttons = this.buttons.sort((a, b) => b.count - a.count);
    let usedSpace = 0;
    const sizes = [20, 16, 13, 11];
    let curSizeIndex = 0;
    let usedVisualSpace = 0;
    for (let i = 0; i < this.buttons.length; i++) {
      this.buttons[i].fontSize = sizes[curSizeIndex];
      usedSpace +=
        this.buttons[i].bareTerm.length *
        Math.floor(Math.log(this.buttons[i].count));
      if (usedSpace > sumSpace / sizes.length) {
        usedSpace = 0;
        if (curSizeIndex < sizes.length - 1) {
          curSizeIndex++;
        }
      }
      // estimates of the visual size of a character
      const charWidth = this.buttons[i].fontSize * BoxGrid.FONT_WIDTH_RATIO;
      const charHeight = this.buttons[i].fontSize * BoxGrid.FONT_HEIGHT_RATIO;
      usedVisualSpace +=
        charWidth * charHeight * this.buttons[i].bareTerm.length;
      // we can probably fill in 80% of the space
      if (usedVisualSpace > this.width * this.height * 0.8) {
        this.buttons = this.buttons.slice(0, i);
        break;
      }
    }
    const MAX_STEPS = 200;
    const yGridCount = 10;
    const boxGrid = new BoxGrid(
      this.width,
      this.height,
      yGridCount,
      BoxGrid.FONT_HEIGHT_RATIO * sizes[0],
      MAX_STEPS,
    );
    const MAX_FAILED_INSERTS = 40;
    let failedInserts = 0;
    for (let i = 0; i < this.buttons.length; i++) {
      this.setInitialPosition(this.buttons[i]);
      const box = boxGrid.insert(
        Box.makeBox(
          this.buttons[i].x,
          this.buttons[i].y,
          this.buttons[i].bareTerm.length,
          this.buttons[i].fontSize,
        ),
      );
      if (box === null) {
        failedInserts++;
        if (failedInserts >= MAX_FAILED_INSERTS) {
          log(
            `setButtons: failed to insert ${this.buttons[i].bareTerm}, giving up`,
            DebugLevel.DETAIL,
          );
          this.buttons = this.buttons.slice(0, i);
          break;
        } else {
          log(
            `setButtons: failed to insert ${this.buttons[i].bareTerm}, skipping`,
            DebugLevel.DETAIL,
          );
          this.buttons[i].skipped = true;
          continue;
        }
      }
      log(
        `term: ${this.buttons[i].bareTerm} box: ${box.x},${box.y} ${box.width},${box.height}`,
        DebugLevel.DETAIL,
      );
      this.buttons[i].x = box.x;
      this.buttons[i].y = box.y;
    }
    // sort the buttons by bareTerms for aesthetic purposes
    this.buttons = this.buttons.sort((a, b) =>
      a.bareTerm.localeCompare(b.bareTerm),
    );
    for (const button of this.buttons) {
      button.hidden = !this.origSelectedTerms.includes(button.term);
    }
  }

  // generally put buttons in the same place each time
  setInitialPosition(button: ButtonData) {
    button.x = Math.floor(
      hashCode(button.term + 'x') %
        (this.width -
          button.fontSize * BoxGrid.FONT_WIDTH_RATIO * button.bareTerm.length),
    );
    button.y = Math.floor(
      hashCode(button.term + 'y') %
        (this.height - button.fontSize * BoxGrid.FONT_HEIGHT_RATIO),
    );
  }

  // toggles the hidden state of a button
  selectSrcTerm(index: number) {
    log(`selectSrcTerm: ${index}`, DebugLevel.DETAIL);
    this.buttons[index].hidden = !this.buttons[index].hidden;
  }
  // deselects a button
  selectDestTerm(index: number) {
    log(`selectDestTerm: ${index}`, DebugLevel.DETAIL);
    this.buttons[index].hidden = true;
  }

  isBold(prefix: string): boolean {
    return hashCode(prefix + 'b') % 2 === 0;
  }

  isItalic(prefix: string): boolean {
    return hashCode(prefix + 'i') % 2 === 0;
  }

  // list of light colors from https://htmlcolorcodes.com/color-names/
  static COLORS = [
    'IndianRed',
    'LightCoral',
    'Salmon',
    'DarkSalmon',
    'Pink',
    'DeepPink',
    'Orange',
    'Coral',
    'Tomato',
    'Gold',
    'Lavender',
    'Plum',
    'GreenYellow',
    'Cyan',
    'Bisque',
    'LightGray',
    'Khaki',
    'Plum',
    'Violet',
    'Fuchsia',
    'BlueViolet',
    'SlateBlue',
    'SeaGreen',
    'Green',
    'Olive',
    'Teal',
    'Turquoise',
    'SteelBlue',
    'Sienna',
    'Maroon',
    'Gray',
    'Black',
  ];
  // consistent colors for the same prefixes to help recognize them
  static assignedColors = new Map<string, string>();
  static usedColors = new Set<string>();

  getColor(prefix: string) {
    let color = '';
    if (ButtonCloudComponent.assignedColors.has(prefix)) {
      color = ButtonCloudComponent.assignedColors.get(prefix) ?? '';
    } else {
      let slot = hashCode(prefix) % ButtonCloudComponent.COLORS.length;
      color = ButtonCloudComponent.COLORS[slot];
      while (
        ButtonCloudComponent.usedColors.has(color) &&
        ButtonCloudComponent.usedColors.size <
          ButtonCloudComponent.COLORS.length - 1
      ) {
        slot = (slot + 1) % ButtonCloudComponent.COLORS.length;
        color = ButtonCloudComponent.COLORS[slot];
      }
      ButtonCloudComponent.usedColors.add(color);
      ButtonCloudComponent.assignedColors.set(prefix, color);
    }
    return color;
  }

  submitSelected() {
    let selectedTerms: string[] = [];
    for (const button of this.buttons) {
      if (!button.hidden) {
        selectedTerms.push(button.term);
      }
    }
    selectedTerms = selectedTerms.sort();
    this.selectedTerms.emit(selectedTerms);
  }

  cancelSelection() {
    this.selectedTerms.emit(this.origSelectedTerms);
    // reset the hidden state of the buttons to the original selection
    for (const button of this.buttons) {
      button.hidden = !this.origSelectedTerms.includes(button.term);
    }
  }
}
