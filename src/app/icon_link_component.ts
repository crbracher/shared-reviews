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
import {MatIconModule} from '@angular/material/icon';
import {MatListItemMeta} from '@angular/material/list';
import {MatTooltip} from '@angular/material/tooltip';
import {DebugLevel, log, relAttrs} from '../common/Common';
import {Request} from '../common/Request';
import {Response} from '../common/Response';

/**
 * Component for rendering a link with an icon and tooltip.
 */
@Component({
    selector: 'app-icon-link-component',
    templateUrl: './icon_link_component.ng.html',
    styleUrl: './icon_link_component.scss',
    imports: [
        MatTooltip,
        MatButton,
        MatListItemMeta,
        MatIconModule,
    ],
})
export class IconLinkComponent implements OnInit {
  @Input() link: string | undefined = '';
  @Input() icon = '';
  @Input() toolTip = '';
  @Input({required: true}) sidePanel = false;

  ngOnInit() {}

  hasLink() {
    return this.link && this.link !== '';
  }

  getLink() {
    return this.link ?? '';
  }

  getRelAttrs() {
    return relAttrs();
  }

  async redirect() {
    if (!this.hasLink()) {
      log('no url to redirect to', DebugLevel.ERROR);
      return;
    }
    await IconLinkComponent.redirectToUrl(this.link ?? '');
  }

  static async redirectToUrl(url: string) {
    log('redirecting to :' + url, DebugLevel.DETAIL);
    try {
      const raw = await chrome.runtime.sendMessage(
        new Request('REDIRECT_TAB', {}, url).serialize(),
      );
      log(
        `raw response to redirect: ${JSON.stringify(raw)}`,
        DebugLevel.DETAIL,
      );
      const response = Response.fromSerialized(raw);
      const success = response.getText();
      log(`redirect success: ${success} for url: ${url}`, DebugLevel.DETAIL);
    } catch (e: unknown) {
      log(
        `error redirecting url: ${url} ${JSON.stringify(e)}`,
        DebugLevel.ERROR,
      );
    }
  }
}
