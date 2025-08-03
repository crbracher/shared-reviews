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
import {ReviewExt} from '../common/ReviewExt';
import { MatAccordion } from '@angular/material/expansion';
import { NewAdvisorComponent } from './new_advisor_component';

/** this component holds the list of Reviews for New Advisors that make up
 * the reviews for a summary of a New Advisor
 **/
@Component({
    selector: 'app-new-advisor-list-component',
    templateUrl: './new_advisor_list_component.ng.html',
    styleUrl: './new_advisor_list_component.scss',
    imports: [MatAccordion, NewAdvisorComponent],
})
export class NewAdvisorListComponent implements OnInit {
  @Input() reviewList: ReviewExt[] = [];

  ngOnInit() {}
}
