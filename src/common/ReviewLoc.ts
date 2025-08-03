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
 * @fileoverview Specifies ReviewLoc interface
 */

// A ReviewLoc could be:
// all: true -> applied everywhere, though that is probably not precisely true
// There is no reason to include all=false, that would just be ignored.
// otherwise each reviewLoc is specific to a given country.
// It could just be for a single country:
//      {ctry: "US"}
// Or it could be for a collection of states in a country:
//      {ctry: "US", state: [state: CA, TX]}
// Or it could be for a collection of cities in a country:
//      {ctry: "US", city: [{city: san francisco, state: CA}, {city: Dallas}]}
// Note that the state is optional, so a well known city in a country can be
// specified without the state.
// Or it could be for a collection of coordinate in a country:
//      {ctry: "US", coor: [{lat: 36.9, long: -122.03, radius: 10, unit: mile}]}
// As we match, we basically look for any match. So, for example if you specify
// a state and coordinate in the state, then any check against a (state,
// coordinate) would match the state (if given), making the coordinate less
// relevant. But it does depend on whether the user has shared their state.

/**
 * Interface for a review location, maps to PostalAddress in
 * https://schema.org/PostalAddress
 */
export declare interface ReviewLoc {
  // Maps to addressCountry in PostalAddress
  // ISO 3166-1 alpha-2 code for country: https://en.wikipedia.org/wiki/ISO_3166-1.
  // Indicates availability in an entire  country, unless modified by state,
  // city or cooridate entries. So 'US' for United States, 'BR' for Brazil and so on.
  countries?: string[];

  // maps to addressRegion in PostalAddress
  // SO 3166-2 specification for provinces or states in a country. Use
  // abbreviaton where available. So 'CA' for California, 'RJ' for Rio de
  // Janerio.
  // See https://en.wikipedia.org/wiki/List_of_administrative_divisions_by_country
  regions?: string[];

  // Maps to addressLocality in PostalAddress
  // City or locality name.
  localities?: string[];

  // Maps to streetAddress in PostalAddress
  // Street address.
  street?: string;

  // Maps to postalCode in PostalAddress
  // Postal code.
  postalCode?: string;

  // Maps to postOfficeBoxNumber in PostalAddress
  // Post office box number.
  postBox?: string;

  // maps to latitude and longitude in PostalAddress
  coors?: CoorSpec[];
}

/**
 * Interface for a coordinate specification.
 */
export declare interface CoorSpec {
  // lat and long between -180.0 and 180.0
  lat: number;
  long: number;
}

/** function for converting a ReviewLoc to a string */
export function locToString(loc: ReviewLoc): string {
  const locStrs: string[] = [];
  if (loc.countries && loc.countries.length > 0) {
    locStrs.push(`countries:${loc.countries.join(',')}`);
  }
  if (loc.regions && loc.regions.length > 0) {
    locStrs.push(`regions:${loc.regions.join(',')}`);
  }
  if (loc.localities && loc.localities.length > 0) {
    locStrs.push(`localities:${loc.localities.join(',')}`);
  }
  if (loc.coors && loc.coors.length > 0) {
    const coorStrs: string[] = [];
    for (const coor of loc.coors) {
      coorStrs.push(`[lat:${coor.lat};long:${coor.long}]`);
    }
    locStrs.push('Coordinates: ' + coorStrs.join(','));
  }
  if (loc.postalCode) {
    locStrs.push(`postalCode:${loc.postalCode}`);
  }
  if (loc.postBox) {
    locStrs.push(`postBox:${loc.postBox}`);
  }
  if (loc.street) {
    locStrs.push(`street:${loc.street}`);
  }
  return locStrs.join('; ');
}
