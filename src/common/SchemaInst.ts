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
 * @fileoverview This specifies a schema that might be encountered on a web
 * page. This is the transfored version once the schema is harvested.
 */

import {
  DebugLevel,
  getAnyFromJSON,
  log,
  makeToken,
  normalizeKey,
} from './Common';
import {SchemaInstInt} from './SchemaInstInt';
import {SchemaSuggestedKeys} from './SchemaSuggestedKeys';
import {SchemaTransformInt} from './SchemaTransformInt';

/** Schema instance that might be encountered on a web page. Could be a product
 * review, or a recipe, or an article, or an organization.
 */
export class SchemaInst implements SchemaInstInt {
  // keys harvested from the schema. Key matches the json path to
  // the field in the schema. The value is the tokenized value of the field
  // made by makeToken.
  keys: string[] = [];

  // original keys from the schema. They are not the makeToken
  // values. They are the keys from the schema that were used to create
  // the keys field. Only used for display in the popup, empty if not used.
  originalKeys: string[] = [];

  // details pulled from the schema that will be displayed in the UI.
  // As with keys, the key is the json path to the field in the schema.
  // The value is the stringified value of the field.
  details: {[key: string]: string} = {};

  // sort key for the schema instance (comes from the transform). Limited from [0, 5].
  // Higher values will be displayed first.
  sortKey = 0;

  // rawData: JSON parsed data executed on the object on the web page.
  // Not usually kept. Only gathered and passed for the display case.
  // tslint:disable-next-line:no-any
  schemaData: any | undefined;

  // transform that was used to create this schema instance
  transform: SchemaTransformInt | undefined;

  // use when passing through a valueless SchemaInst for the display case.
  static dummyTransform(typeIn: string): SchemaTransformInt {
    return {
      type: typeIn,
      sortKey: 0,
      keys: [],
      details: {},
    };
  }

  constructor(
    // type of schema, must match name used by schema.org include capitalization
    public type: string,
    // tslint:disable-next-line:no-any
    rawData: any,
    transform: SchemaTransformInt,
    forDisplay = false,
  ) {
    if (forDisplay) {
      // only gather this if for the display use case
      this.schemaData = rawData;
      this.transform = transform;
    }
    this.sortKey = transform.sortKey ?? 0;
    const schemaValues = new Map<string, string>();
    this.flatten(rawData, schemaValues);
    log(
      `Found ${schemaValues.size} values in schema ${this.type}`,
      DebugLevel.DETAIL,
    );

    for (const key of transform.keys) {
      const useKey = normalizeKey(key);
      log(
        `checking transform key "${useKey}", in schema ${this.type}`,
        DebugLevel.DETAIL,
      );
      if (schemaValues.has(useKey)) {
        const value = schemaValues.get(useKey) ?? '';
        const textToken = useKey + '=' + normalizeKey(value);
        const token = makeToken(textToken);
        log(
          `found transform key ${textToken} with token "${token}", in schema ${this.type}`,
          DebugLevel.DETAIL,
        );
        this.keys.push(token);
        this.originalKeys.push(textToken);
        this.details[useKey] = value;
      } else if (this.isRegex(useKey)) {
        // take care of case where key is a regex
        const values = this.getRegexValues(useKey, schemaValues);
        if (values.length) {
          for (const value of values) {
            if (value === '') continue;
            const textToken = useKey + '=' + normalizeKey(value);
            const token = makeToken(textToken);
            log(
              `found transform key ${textToken} with token "${token}", in schema ${this.type}`,
              DebugLevel.DETAIL,
            );
            this.keys.push(token);
            this.originalKeys.push(textToken);
          }
          if (values.length > 0) {
            this.details[useKey] = values.join(', ');
          }
        }
      }
    }
    Object.keys(transform.details).forEach((key) => {
      // may have already gotten details from keys above
      const useKey = normalizeKey(key);
      if (schemaValues.has(useKey) && !this.details.hasOwnProperty(useKey)) {
        log(
          `found transform detail ${useKey} with value "${schemaValues.get(useKey)}", in schema ${this.type}`,
          DebugLevel.DETAIL,
        );
        this.details[useKey] = schemaValues.get(useKey) ?? '';
      } else if (this.isRegex(useKey)) {
        // take care of case where key is a regex
        const values = this.getRegexValues(useKey, schemaValues);
        if (values.length) {
          log(
            `found transform detail ${useKey} with value "${values.join(', ')}", in schema ${this.type}`,
            DebugLevel.DETAIL,
          );
          this.details[useKey] = values.join(', ');
        }
      }
    });

    // rewrite details names (if any get another label)
    // note that the key in the details is in lowercase but that
    // the replacement key from the transform need not be
    log(
      `rewriting details for schema ${this.type} with ${JSON.stringify(this.details)} rewrite: ${JSON.stringify(transform.details)}`,
      DebugLevel.DETAIL,
    );
    const seen = new Set<string>();
    for (const [key, value] of Object.entries(transform.details)) {
      const useKey = normalizeKey(key);
      if (key === value || useKey === value) {
        // no need to rewrite if the key is the same as the value
        continue;
      }
      if (this.details.hasOwnProperty(useKey) && !seen.has(value)) {
        seen.add(value);
        this.details[value] = this.details[useKey];
        delete this.details[useKey];
      }
    }
    log(
      `rewrote details for schema ${this.type} to ${JSON.stringify(this.details)} using: ${JSON.stringify(transform.details)}`,
      DebugLevel.DETAIL,
    );
  }

  // check on whether a string is a regex or not
  private isRegex(str: string) {
    return (
      str.includes('[') ||
      str.includes('{') ||
      str.includes('+') ||
      str.includes('?') ||
      str.includes('*')
    );
  }

  // pulls out all values matching a regex
  private getRegexValues(
    useKey: string,
    values: Map<string, string>,
  ): string[] {
    log(`applying regex for key "${useKey}"`, DebugLevel.DETAIL);
    const regexp = new RegExp(useKey);
    const output = [];
    for (const [key, value] of values) {
      if (regexp.test(key)) {
        log(`matched "${useKey}" against "${key}"`, DebugLevel.DETAIL);
        if (value !== '') {
          output.push(value);
        }
      }
    }
    log(`for "${useKey}" found "${output.join(', ')}"`, DebugLevel.DETAIL);
    return output;
  }

  // have to iterate over any type due to limitations on object type
  // tslint:disable-next-line:no-any
  flatten(obj: any, values: Map<string, string>, parentKey = '') {
    for (const key of Object.keys(obj)) {
      const useKey = normalizeKey(parentKey ? `${parentKey}.${key}` : key);
      const value = getAnyFromJSON(key, obj);
      log(
        `flattening schema obj: ${key} to ${useKey} with value: ${value}`,
        DebugLevel.DEEP,
      );
      if (value === null) continue;
      if (typeof value === 'object') {
        this.flatten(value, values, useKey);
      } else {
        values.set(useKey, `${value}`);
        log(`flattening schema obj: ${useKey} => ${value}`, DebugLevel.DETAIL);
      }
    }
  }

  // this returns the human readable keys that are suggested for various use
  // cases by the SchemaTransformInt.
  // Should match the order listed in the transform.
  getSuggestedKeys(transform: SchemaTransformInt): SchemaSuggestedKeys[] {
    return SchemaInst.computeSuggestedKeys(transform, this.originalKeys);
  }

  // this returns the human readable keys that are suggested for various use
  // cases by the SchemaTransformInt.
  // Should match the order listed in the transform.
  static computeSuggestedKeys(
    transform: SchemaTransformInt,
    originalKeys: string[],
  ): SchemaSuggestedKeys[] {
    const suggestedKeys: SchemaSuggestedKeys[] = [];
    if (transform.suggestedKeys && transform.suggestedKeys !== undefined) {
      for (const suggestedKey of transform.suggestedKeys) {
        const matchedKeySets: string[][] = [];
        for (const keySet of suggestedKey.keySets) {
          const sortedKeySet = keySet.sort();
          let matchedKeys = [];
          // the sortedKeySet is a list of paths, but it does not have the
          // values associated with the path.
          for (let prefix of sortedKeySet) {
            prefix = normalizeKey(prefix + '=');
            log(
              `checking for prefix "${prefix}" from ${originalKeys.toString()} for case ${suggestedKey.purpose}`,
              DebugLevel.DETAIL,
            );
            let foundPrefix = false;
            for (const originalKey of originalKeys) {
              if (originalKey.startsWith(prefix)) {
                matchedKeys.push(originalKey);
                foundPrefix = true;
                break;
              }
            }
            if (!foundPrefix) {
              matchedKeys = [];
              break;
            }
          }
          if (matchedKeys.length) {
            log(
              `found matched keys ${matchedKeys.join(', ')} for case ${suggestedKey.purpose}`,
              DebugLevel.DETAIL,
            );
            matchedKeySets.push(matchedKeys);
          }
        }
        if (matchedKeySets.length) {
          suggestedKeys.push({
            purpose: suggestedKey.purpose,
            keySets: matchedKeySets,
          });
        }
      }
    }
    return suggestedKeys;
  }
}
