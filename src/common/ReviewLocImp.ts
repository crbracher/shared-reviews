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
 * @fileoverview ReviewLoc implementation
 */

import {
  DebugLevel,
  copyNum,
  copyUpTo,
  copyUpToArr,
  log,
  normalizeKey,
} from './Common';
import {
  MAX_DISPLAY_NAME_LEN,
  MAX_MINI_TEXT,
  MAX_SHORT_TEXT,
  MAX_TEXT_LEN,
} from './Constants';
import {GeoCoordinates} from './GeoCoordinates';
import {CoorSpec, ReviewLoc} from './ReviewLoc';

// indicates a match to a specific detail in the reviewLoc
// If a ReviewLoc only has country set, then MatchType.COUNTRY
// If a ReviewLoc has country and region set, then MatchType.REGION
// If a ReviewLoc has country, region and locality set, then MatchType.LOCALITY
// If a ReviewLoc has country, region, locality and street set, then MatchType.STREET
// If a ReviewLoc has country, region, locality, street and postalCode set, then MatchType.POSTAL_CODE
// If a ReviewLoc has country, region, locality, street, postalCode and postBox set, then MatchType.POST_BOX
// If a ReviewLoc has country, region, locality, street, postalCode, postBox and coors set, then MatchType.COOR
/** match type limitation on a location match */
export enum MatchType {
  NONE,
  COUNTRY,
  REGION,
  LOCALITY,
  STREET,
  POSTAL_CODE,
  POST_BOX,
  COOR,
}

/**
 * maps to PostalAddress in https://schema.org/PostalAddress
 */
export class ReviewLocImp implements ReviewLoc {
  // Maps to addressCountry in PostalAddress
  // ISO 3166-1 alpha-2 code for country: https://en.wikipedia.org/wiki/ISO_3166-1.
  // Indicates availability in an entire  country, unless modified by state,
  // city or cooridate entries. So 'US' for United States, 'BR' for Brazil and so on.
  countries: string[] = [];

  // maps to addressRegion in PostalAddress
  // SO 3166-2 specification for provinces or states in a country. Use
  // abbreviaton where available. So 'CA' for California, 'RJ' for Rio de
  // Janerio.
  // See https://en.wikipedia.org/wiki/List_of_administrative_divisions_by_country
  regions: string[] = [];

  // Maps to addressLocality in PostalAddress
  // City or locality name.
  localities: string[] = [];

  // Maps to streetAddress in PostalAddress
  // Street address.
  street = '';

  // Maps to postalCode in PostalAddress
  // Postal code.
  postalCode = '';

  // Maps to postOfficeBoxNumber in PostalAddress
  // Post office box number.
  postBox = '';

  // maps to latitude and longitude in PostalAddress
  coors: CoorSpec[] = [];

  // can have empty rLoc
  constructor(rLoc: ReviewLoc | null = null) {
    if (rLoc) {
      this.countries = copyUpToArr(rLoc.countries, MAX_DISPLAY_NAME_LEN);
      this.regions = copyUpToArr(rLoc.regions, MAX_DISPLAY_NAME_LEN);
      this.localities = copyUpToArr(rLoc.localities, MAX_DISPLAY_NAME_LEN);
      this.street = copyUpTo(rLoc.street, MAX_TEXT_LEN);
      this.postalCode = copyUpTo(rLoc.postalCode, MAX_MINI_TEXT);
      this.postBox = copyUpTo(rLoc.postBox, MAX_SHORT_TEXT);
      this.coors = ReviewLocImp.copyCoorArr(rLoc.coors);
      ReviewLocImp.normalize(this);
    }
  }

  static copyCoorArr(arr: CoorSpec[] | undefined, maxLen = 100): CoorSpec[] {
    const retVal: CoorSpec[] = [];
    if (
      arr === undefined ||
      arr === null ||
      typeof arr !== 'object' ||
      !Array.isArray(arr)
    ) {
      return retVal;
    }
    for (const coor of arr) {
      if (retVal.length >= maxLen) break;
      retVal.push({
        lat: copyNum(coor.lat),
        long: copyNum(coor.long),
      });
    }
    return retVal;
  }

  assign(geoCoordinates: GeoCoordinates) {
    this.countries = geoCoordinates.address?.addressCountry
      ? copyUpToArr(
          geoCoordinates.address.addressCountry.split(','),
          MAX_DISPLAY_NAME_LEN,
        )
      : [];
    this.regions = geoCoordinates.address?.addressRegion
      ? copyUpToArr(
          geoCoordinates.address.addressRegion.split(','),
          MAX_DISPLAY_NAME_LEN,
        )
      : [];
    this.localities = geoCoordinates.address?.addressLocality
      ? copyUpToArr(
          geoCoordinates.address.addressLocality.split(','),
          MAX_DISPLAY_NAME_LEN,
        )
      : [];
    this.street = copyUpTo(geoCoordinates.address?.streetAddress, MAX_TEXT_LEN);
    this.postalCode = copyUpTo(
      geoCoordinates.address?.postalCode,
      MAX_SHORT_TEXT,
    );
    this.postBox = copyUpTo(
      geoCoordinates.address?.postOfficeBoxNumber,
      MAX_MINI_TEXT,
    );
    if (geoCoordinates?.latitude && geoCoordinates?.longitude) {
      this.coors = [
        {
          lat: geoCoordinates.latitude,
          long: geoCoordinates.longitude,
        },
      ];
    }
    ReviewLocImp.normalize(this);
  }

  // normalizes the ReviewLoc by sorting the arrays of strings
  static normalize(loc: ReviewLoc) {
    loc.street = normalizeKey(loc.street ?? '');
    loc.postalCode = normalizeKey(loc.postalCode ?? '');
    loc.postBox = normalizeKey(loc.postBox ?? '');
    loc.countries = (loc.countries ?? []).map((c) => normalizeKey(c)).sort();
    loc.regions = (loc.regions ?? []).map((c) => normalizeKey(c)).sort();
    loc.localities = (loc.localities ?? []).map((c) => normalizeKey(c)).sort();
    return loc;
  }

  // build a ReviewLocImp from a string consisting of key=value pairs
  // returns true if successful, false otherwise
  setTerm(prefix: string, term: string): boolean {
    switch (prefix) {
      case 'country':
        this.countries.push(term);
        break;
      case 'region':
        this.regions.push(term);
        break;
      case 'locality':
        this.localities.push(term);
        break;
      case 'street':
        this.street = term;
        break;
      case 'postal_code':
        this.postalCode = term;
        break;
      case 'postbox':
        this.postBox = term;
        break;
      default:
        return false;
    }
    return true;
  }

  // map of MatchType to a string for use in the UI
  static readonly LOC_PREFIX: Map<MatchType, string> = new Map<
    MatchType,
    string
  >([
    [MatchType.COUNTRY, 'country'],
    [MatchType.REGION, 'region'],
    [MatchType.LOCALITY, 'locality'],
    [MatchType.STREET, 'street'],
    [MatchType.POSTAL_CODE, 'postal_code'],
    [MatchType.POST_BOX, 'post_box'],
    [MatchType.COOR, 'coors'],
  ]);

  // checks to see if two sorted lists of strings intersect
  // returns true if they do, false otherwise
  // this is used to determine if a reviewLoc matches another
  // reviewLoc.
  static intersect(arr1: string[], arr2: string[]) {
    let i = 0;
    let j = 0;
    while (i < arr1.length && j < arr2.length) {
      if (arr1[i] < arr2[j]) {
        i++;
      } else if (arr2[j] < arr1[i]) {
        j++;
      } else {
        return true;
      }
    }
    return false;
  }

  static getMatchType(rLoc: ReviewLoc) {
    if ((rLoc.coors ?? []).length > 0) {
      return MatchType.COOR;
    }
    if ((rLoc.postBox ?? '').length > 0) {
      return MatchType.POST_BOX;
    }
    if ((rLoc.postalCode ?? '').length > 0) {
      return MatchType.POSTAL_CODE;
    }
    if ((rLoc.street ?? '').length > 0) {
      return MatchType.STREET;
    }
    if ((rLoc.localities ?? []).length > 0) {
      return MatchType.LOCALITY;
    }
    if ((rLoc.regions ?? []).length > 0) {
      return MatchType.REGION;
    }
    if ((rLoc.countries ?? []).length > 0) {
      return MatchType.COUNTRY;
    }
    return MatchType.NONE;
  }

  // indicates a match to every given detail in the reviewLoc.
  // This means the ReviewLoc doesn't contradict the incoming rLoc.
  // It does not mean it's the most granular match for rLoc.
  match(rLoc: ReviewLoc, rangeInMiles = 10) {
    if (this.coors.length && (rLoc.coors ?? []).length) {
      let inRange = false;
      for (const coor1 of rLoc.coors ?? []) {
        for (const coor2 of this.coors) {
          if (
            ReviewLocImp.distance(
              coor1.lat,
              coor1.long,
              coor2.lat,
              coor2.long,
            ) < rangeInMiles
          ) {
            inRange = true;
            break;
          }
        }
      }
      // definitive if coordinates are set
      return inRange;
    }
    if (this.postBox.length && this.postBox !== rLoc.postBox) {
      return false;
    }
    if (this.postalCode.length && this.postalCode !== rLoc.postalCode) {
      return false;
    }
    if (this.street.length && this.street !== rLoc.street) {
      return false;
    }
    if (
      this.localities.length &&
      !ReviewLocImp.intersect(this.localities, rLoc.localities ?? [])
    ) {
      return false;
    }
    if (
      this.regions.length &&
      !ReviewLocImp.intersect(this.regions, rLoc.regions ?? [])
    ) {
      return false;
    }
    if (
      this.countries.length &&
      !ReviewLocImp.intersect(this.countries, rLoc.countries ?? [])
    ) {
      return false;
    }
    return true;
  }

  // indicates a consistent match to the rLoc to the level indicated by the
  // matchType. Goes from most general value in to the least. Used in response
  // to a user query which is filtering results down to the specific matchType.
  consistent(rLoc: ReviewLoc, matchType: MatchType, rangeInMiles = 10) {
    if (
      matchType >= MatchType.COOR &&
      this.coors.length &&
      (rLoc.coors ?? []).length
    ) {
      let inRange = false;
      for (const coor1 of rLoc.coors ?? []) {
        for (const coor2 of this.coors) {
          if (
            ReviewLocImp.distance(
              coor1.lat,
              coor1.long,
              coor2.lat,
              coor2.long,
            ) < rangeInMiles
          ) {
            inRange = true;
            break;
          }
        }
      }
      // definitive if coordinates are set
      return inRange;
    }
    if (matchType >= MatchType.POST_BOX && this.postBox !== rLoc.postBox) {
      return false;
    }
    if (
      matchType >= MatchType.POSTAL_CODE &&
      this.postalCode !== rLoc.postalCode
    ) {
      return false;
    }
    if (matchType >= MatchType.STREET && this.street !== rLoc.street) {
      return false;
    }
    // match here in empty rLoc.localities as well since that matches the user input method
    if (
      matchType >= MatchType.LOCALITY &&
      (rLoc.localities ?? []).length &&
      !ReviewLocImp.intersect(this.localities, rLoc.localities ?? [])
    ) {
      return false;
    }
    // match here in empty rLoc.regions as well since that matches the user input method
    if (
      matchType >= MatchType.REGION &&
      (rLoc.regions ?? []).length &&
      !ReviewLocImp.intersect(this.regions, rLoc.regions ?? [])
    ) {
      return false;
    }
    // country is most general setting
    // match here in empty rLoc.regions as well since that matches the user input method
    if (
      matchType >= MatchType.COUNTRY &&
      (rLoc.countries ?? []).length &&
      !ReviewLocImp.intersect(this.countries, rLoc.countries ?? [])
    ) {
      return false;
    }
    return true;
  }

  // theta in degrees returns value in radians
  static radians(theta: number): number {
    theta = theta % 360;
    return (theta * Math.PI) / 180;
  }

  // all args in degrees
  static distance(
    phi1: number,
    lambda1: number,
    phi2: number,
    lambda2: number,
  ) {
    return ReviewLocImp.distanceRad(
      ReviewLocImp.radians(phi1),
      ReviewLocImp.radians(lambda1),
      ReviewLocImp.radians(phi2),
      ReviewLocImp.radians(lambda2),
    );
  }

  static readonly EARTH_RADIUS_MILES = 3963; // approximate earth radius in miles at equator

  // all args in radians
  // returns value in km
  private static distanceRad(
    phi1: number,
    lambda1: number,
    phi2: number,
    lambda2: number,
  ): number {
    const dLat = phi2 - phi1;
    const dLong = lambda2 - lambda1;
    const sinSquared =
      Math.pow(Math.sin(dLat / 2), 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.pow(Math.sin(dLong / 2), 2);
    const d =
      2 * ReviewLocImp.EARTH_RADIUS_MILES * Math.asin(Math.sqrt(sinSquared));
    log('distance is: ' + d.toString() + ' miles', DebugLevel.DETAIL);
    return d;
  }
}
