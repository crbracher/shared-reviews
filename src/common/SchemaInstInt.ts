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
 * @fileoverview Interface specicification of a schema that might be encountered on a web
 * page. This is the transfored version once the schema is harvested.
 */

import {SchemaTransformInt} from './SchemaTransformInt';

/** Schema instance that might be encountered on a web page. Could be a product
 * review, or a recipe, or an article, or an organization.
 */
export declare interface SchemaInstInt {
  // type of schema, must match name used by schema.org
  type: string;

  // keys harvested from the schema. Key matches the json path to
  // the field in the schema. The value is the makeToken value of the clause,
  // say makeToken('product.brand.name=apple').
  // The order here matches the order of the keys in the transform.
  keys: string[];

  // these are the original keys from the schema. They are not the makeToken
  // values. They are the keys from the schema that were used to create
  // the keys field. Only used for display in the popup, empty if not used.
  originalKeys: string[];

  // details pulled from the schema that will be displayed in the UI.
  // As with keys, the key is the json path to the field in the schema.
  // The value is the stringified value of the field (not the makeToken value).
  details: {[key: string]: string};

  // sort key for the schema instance (comes from the transform). Limited from [0, 5].
  // Higher values will be displayed first.
  sortKey: number;

  // the json object data that was used to create this schema instance.
  // This is used to create the schema instance in the popup.
  // tslint:disable-next-line:no-any
  schemaData?: any;

  // the transform that was used to create this schema instance.
  // This is used to create the schema instance in the popup.
  transform?: SchemaTransformInt;
}
