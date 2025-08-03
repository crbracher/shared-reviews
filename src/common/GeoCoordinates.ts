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
 * @fileoverview An abbreviates version of the schema.org GeoCoordinates type.
 */

/** shortened version of schema.org PostalAddress */
export declare interface PostalAddress {
  addressCountry?: string;
  addressRegion?: string;
  addressLocality?: string;
  postalCode?: string;
  postOfficeBoxNumber?: string;
  streetAddress?: string;
}

/** shortened version of schema.org GeoCoordinates */
export declare interface GeoCoordinates {
  address?: PostalAddress;
  latitude?: number;
  longitude?: number;
}

/** flatten a GeoCoordinates object into command separated string */
export function flattenGeoCoordinatesForSheet(
  geoCoordinates: GeoCoordinates,
): string {
  let fields: string[] = [];
  if (geoCoordinates.address) {
    fields = flattenAddressForSheet(geoCoordinates.address);
  }
  if (geoCoordinates.latitude !== undefined) {
    fields.push('latitude:' + geoCoordinates.latitude.toFixed(5).toString());
  }
  if (geoCoordinates.longitude !== undefined) {
    fields.push('longitude:' + geoCoordinates.longitude.toFixed(5).toString());
  }
  return fields.join(',');
}

/** flatten a PostalAddress object into command separated string */
export function flattenAddressForSheet(address: PostalAddress): string[] {
  const fields: string[] = [];
  if (address.addressCountry) {
    fields.push('country:' + commaEscape(address.addressCountry));
  }
  if (address.addressRegion) {
    fields.push('region:' + commaEscape(address.addressRegion));
  }
  if (address.addressLocality) {
    fields.push('locality:' + commaEscape(address.addressLocality));
  }
  if (address.postalCode) {
    fields.push('postalCode:' + commaEscape(address.postalCode));
  }
  if (address.postOfficeBoxNumber) {
    fields.push('postBox:' + commaEscape(address.postOfficeBoxNumber));
  }
  if (address.streetAddress) {
    fields.push('street:' + commaEscape(address.streetAddress));
  }
  return fields;
}

function commaEscape(str: string): string {
  if (str.includes(',')) {
    return '"' + str + '"';
  }
  return str;
}
