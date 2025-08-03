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

/**
 * @fileoverview interface used for exchanging page information.
 */

import {DebugLevel, log, normalizeUrl} from './Common';
import {PageInfo} from './PageInfo';
import {SchemaInst} from './SchemaInst';

/** Page information */
export class PageInfoImp implements PageInfo {
  url = '';
  schemaInsts: SchemaInst[] = [];

  constructor(urlIn: string) {
    this.url = normalizeUrl(urlIn);
  }

  addInst(schemaInst: SchemaInst) {
    log(
      `Adding schemaInst: ${schemaInst.type} to page ${this.url}`,
      DebugLevel.DETAIL,
    );
    this.schemaInsts.push(schemaInst);
    this.schemaInsts = this.schemaInsts.sort((a, b) => {
      if (a.sortKey === b.sortKey) {
        // if sort keys match, sort by type name for consistency
        if (a.type < b.type) {
          return -1;
        }
        if (a.type > b.type) {
          return 1;
        }
        return 0;
      }
      if (a.sortKey > b.sortKey) {
        return -1;
      }
      return 1;
    });
  }

  isEmpty(): boolean {
    return this.schemaInsts.length === 0;
  }
}
