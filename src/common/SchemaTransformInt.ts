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
 * @fileoverview This specifies a transform that we can use to harvest a schema.org
 * schema from a web page.
 */

import {SchemaSuggestedKeys} from './SchemaSuggestedKeys';

/** Schema transform that can be used to harvest a schema.org schema from a web
 *  page.
 */
export declare interface SchemaTransformInt {
  // description of the transform from the author. What is it meant for. What are
  // some links where you could find it?
  about?: string;

  // type of schema, must match name used by schema.org
  type: string;

  // keys harvested from the schema. Should match the json path to
  // the field in the schema.
  // Note that only elements pulled out of the schema as keys can be used
  // to match schema instances with reviews.
  keys: string[];

  // Suggested keys are combinations of keys from the object that make sense
  // for a specific purpose.
  suggestedKeys?: SchemaSuggestedKeys[];

  // details pulled from the schema that will be displayed in the UI.
  // the value in the mapping is used for a tooltip and can be given as a
  // blank string when not needed
  details: {[key: string]: string};

  // sortKey for the schema instance (comes from the transform). Limited from [0, 5].
  // Higher values will be displayed first.
  sortKey: number;

  // used to id the source of the transform
  advisor?: string;

  // the rating of the advisor
  rating?: number;

  // original type of the transform if this is derived from base transform
  originalType?: string;
}

/** clones a SchemaTransformInt, replacing the type and setting the originalType */
export function cloneTransform(
  transform: SchemaTransformInt,
  newType: string,
): SchemaTransformInt {
  const transformCopy = {...transform};
  transformCopy.originalType = transform.type;
  transformCopy.type = newType;
  return transformCopy;
}
