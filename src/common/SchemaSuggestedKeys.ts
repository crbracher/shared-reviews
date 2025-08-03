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
 * @fileoverview This specifies a set of suggested keys from a SchemaTransform
 * for use for a specific purpose or match.
 */

/** This specifies a set of suggested keys from a SchemaTransform for use for a specific purpose or match.
 * Note that these are optional, though helpful for the user if provided. They
 * can also lead to better indexing of the schema instances, since they can be
 * be used to combine multiple keys in a review match into a single token.
 */
export declare interface SchemaSuggestedKeys {
  // explanation or purpose, i.e. "To match a product", or "To match the brand in a product".
  // Used in display only.
  purpose: string;

  // List of fields from the containing SchemaTransform that make up the suggested keys
  // for this purpose.
  // As an example, for a product, you could have a suggested keys:
  // {purpose: "Match the product",
  //  keysSets: [["brand.name", "sku"], ["brand.name", "mpn"], ["gtin"]]
  // }
  // where each of these match the product.
  // If you aim to match only the brand, then you could have:
  // {purpose: "Match the brand",
  //  keysSets: [["brand.name"]]
  // }
  keySets: string[][];
}

/**
 * format the key for use in a Review. In same matching order as in the suggested key.
 */
export function getFormattedKey(suggestedKey: SchemaSuggestedKeys) {
  const clauses: string[] = [];
  for (const keySet of suggestedKey.keySets) {
    const clause = keySet.join('; ');
    clauses.push(clause);
  }
  return clauses.join(' || ');
}
