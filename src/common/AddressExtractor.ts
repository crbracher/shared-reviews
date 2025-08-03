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
 * @fileoverview Extract address/place information from a JSON-LD instance.
 */

import {DebugLevel, getAnyFromJSON, log} from './Common';
import {GeoCoordinates, PostalAddress} from './GeoCoordinates';

/**
 * Extract address/place information from a JSON-LD instance.
 *
 * @param jsonData The JSON-LD instance to extract from.
 * @return The extracted address/place information.
 */
export function extractAddresses(
  jsonData: object,
  parentType = '',
): GeoCoordinates[] {
  const result: GeoCoordinates[] = [];
  const keys = Object.keys(jsonData);
  let matched = false;
  let typeVal = '';
  if (keys.includes('@type')) {
    typeVal = getAnyFromJSON('@type', jsonData);
    if (typeof typeVal !== 'string') {
      log(
        `extractAddress @type is not a string: ${JSON.stringify(typeVal)}`,
        DebugLevel.ERROR,
      );
      return result;
    }
  } else if (parentType === 'address' && !Array.isArray(jsonData)) {
    // some Places -- REI -- are not marking addresses by type.
    typeVal = 'PostalAddress';
  } else if (parentType === 'geo' && !Array.isArray(jsonData)) {
    // some Places -- REI -- are not marking addresses by type.
    typeVal = 'GeoCoordinates';
  }
  switch (typeVal) {
    case 'PostalAddress': {
      matched = true;
      const fields = [
        'addressCountry',
        'addressRegion',
        'addressLocality',
        'postalCode',
        'postOfficeBoxNumber',
        'streetAddress',
      ];
      const postalAddress: PostalAddress = {};
      for (const field of fields) {
        const value = getAnyFromJSON(field, jsonData);
        if (typeof value === 'string' && value !== '') {
          switch (field) {
            case 'addressCountry':
              postalAddress.addressCountry = value;
              break;
            case 'addressRegion':
              postalAddress.addressRegion = value;
              break;
            case 'addressLocality':
              postalAddress.addressLocality = value;
              break;
            case 'postalCode':
              postalAddress.postalCode = value;
              break;
            case 'postOfficeBoxNumber':
              postalAddress.postOfficeBoxNumber = value;
              break;
            case 'streetAddress':
              postalAddress.streetAddress = value;
              break;
            default:
              break;
          }
        }
      }
      if (Object.keys(postalAddress).length > 0) {
        log(
          `extractAddress postalAddress: ${JSON.stringify(postalAddress)} from ${JSON.stringify(jsonData)}`,
          DebugLevel.DETAIL,
        );
        result.push({address: postalAddress});
      }
      break;
    }
    case 'GeoCoordinates': {
      matched = true;
      const fields = ['latitude', 'longitude', 'addressCountry', 'postalCode'];
      let geoCoordinates: GeoCoordinates = {};
      if (keys.includes('address')) {
        // could have an included PostalAddress
        const postalAddress = getAnyFromJSON('address', jsonData);
        if (typeof postalAddress === 'object') {
          const subAddress = extractAddresses(postalAddress);
          if (subAddress.length) {
            geoCoordinates = subAddress[0];
          }
        }
      }
      for (const field of fields) {
        const value = getAnyFromJSON(field, jsonData);
        if (typeof value === 'number') {
          switch (field) {
            case 'latitude':
              geoCoordinates.latitude = value;
              break;
            case 'longitude':
              geoCoordinates.longitude = value;
              break;
            default:
              break;
          }
        } else if (typeof value === 'string' && value !== '') {
          switch (field) {
            case 'addressCountry':
              if (geoCoordinates.address === undefined) {
                geoCoordinates.address = {};
              }
              geoCoordinates.address.addressCountry = value;
              break;
            case 'postalCode':
              if (geoCoordinates.address === undefined) {
                geoCoordinates.address = {};
              }
              geoCoordinates.address.postalCode = value;
              break;
            // these could also be input as text
            case 'latitude':
              geoCoordinates.latitude = Number(value);
              break;
            case 'longitude':
              geoCoordinates.longitude = Number(value);
              break;
            default:
              break;
          }
        }
      }
      if (Object.keys(geoCoordinates).length > 0) {
        log(
          `extractAddress geoCoordinates: ${JSON.stringify(geoCoordinates)} from ${JSON.stringify(jsonData)}`,
          DebugLevel.DETAIL,
        );
        result.push(geoCoordinates);
      }
      break;
    }
    default: {
      break;
    }
  }
  if (!matched) {
    for (const key of keys) {
      if (key === '@type') continue;
      const value = getAnyFromJSON(key, jsonData);
      if (value === null) continue;
      if (typeof value === 'object') {
        // could be some larger schema.org type that contains an address
        const geoCoordinates = extractAddresses(value, key);
        if (geoCoordinates.length) {
          result.push(...geoCoordinates);
        }
      }
    }
  }
  removeDuplicates(result);
  return result;
}

function removeDuplicates(result: GeoCoordinates[]) {
  const seen = new Set<string>();
  const uniqueResult: GeoCoordinates[] = [];
  for (const item of result) {
    const key = JSON.stringify(item);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueResult.push(item);
    }
  }
  result.length = 0;
  result.push(...uniqueResult);
}
