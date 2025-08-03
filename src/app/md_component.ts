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
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  Renderer2,
} from '@angular/core';
import {DebugLevel, log} from '../common/Common';
import {IconLinkComponent} from './icon_link_component';
import { MdPipe } from './md_pipe';

/**
 * component to display markdown
 */
@Component({
    selector: 'app-md-component',
    templateUrl: './md_component.ng.html',
    styleUrls: ['./md_component.scss', './global.css'],
    imports: [MdPipe],
})
export class MdComponent implements OnInit, OnDestroy {
  @Input() markdown = '';
  @Input({required: true}) sidePanel = false;

  removeEventListener: () => void;
  constructor(
    private readonly elementRef: ElementRef,
    private readonly renderer: Renderer2,
  ) {
    this.removeEventListener = () => {};
  }

  getMarkdown() {
    return this.markdown;
  }

  ngOnInit() {
    if (this.sidePanel) {
      log('MdComponent.ngOnInit: sidePanel', DebugLevel.DETAIL);
      this.removeEventListener = this.renderer.listen(
        this.elementRef.nativeElement,
        'click',
        (event: Event) => {
          event.preventDefault();
          this.handleClick(event);
        },
      );
    }
  }

  ngOnDestroy() {
    this.removeEventListener();
  }

  async handleClick(event: Event) {
    log(`MdComponent.handleClick: ${JSON.stringify(event)}`, DebugLevel.DETAIL);
    if (event.target instanceof HTMLAnchorElement && event.target.href) {
      await IconLinkComponent.redirectToUrl(event.target.href);
    }
  }
}
