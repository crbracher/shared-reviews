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

import { TestBed } from '@angular/core/testing';

import {DebugLevel, log} from './Common';
import {GeoCoordinates} from './GeoCoordinates';
import {ReviewLoc} from './ReviewLoc';
import {MatchType, ReviewLocImp} from './ReviewLocImp';

describe('test ReviewLocImp.intersect', () => {
  it('boundary checks', () => {
    const arr1 = ['a', 'b', 'c', 'd'].sort();
    const arr2: string[] = [];
    log(`checking arr1: ${arr1} and arr2: ${arr2}`, DebugLevel.INFO);
    expect(ReviewLocImp.intersect(arr1, arr2)).toBe(false);
    log(`checking arr1: ${arr2} and arr2: ${arr1}`, DebugLevel.INFO);
    expect(ReviewLocImp.intersect(arr2, arr1)).toBe(false);
    log(`checking arr1: ${arr1} and arr2: ${arr1}`, DebugLevel.INFO);
    expect(ReviewLocImp.intersect(arr1, arr1)).toBe(true);
    log(`checking arr1: ${arr2} and arr2: ${arr2}`, DebugLevel.INFO);
    expect(ReviewLocImp.intersect(arr2, arr2)).toBe(false);
  });
});
describe('test ReviewLocImp.intersect', () => {
  it('some other checks', () => {
    {
      const arr1 = ['a', 'c', 'd'].sort();
      const arr2 = ['b', 'd'].sort();
      log(`checking arr1: ${arr1} and arr2: ${arr2}`, DebugLevel.INFO);
      expect(ReviewLocImp.intersect(arr1, arr2)).toBe(true);
    }
    {
      const arr1 = ['a', 'c', 'd'].sort();
      const arr2 = ['d'].sort();
      log(`checking arr1: ${arr1} and arr2: ${arr2}`, DebugLevel.INFO);
      expect(ReviewLocImp.intersect(arr1, arr2)).toBe(true);
    }
    {
      const arr1 = ['a', 'c', 'd'].sort();
      const arr2 = ['b', 'e', 'g'].sort();
      log(`checking arr1: ${arr1} and arr2: ${arr2}`, DebugLevel.INFO);
      expect(ReviewLocImp.intersect(arr1, arr2)).toBe(false);
    }
  });
});

describe('test radians', () => {
  it('basic checks', () => {
    expect(ReviewLocImp.radians(90)).toBeCloseTo(1.5708, 4);
    expect(ReviewLocImp.radians(180)).toBeCloseTo(Math.PI, 4);
    expect(ReviewLocImp.radians(360)).toBeCloseTo(0, 4); // wraps around
    expect(ReviewLocImp.radians(450)).toBeCloseTo(1.5708, 4);
  });
});

describe('test distance', () => {
  it('basic checks', () => {
    expect(ReviewLocImp.distance(0, 0, 90, 0)).toBeCloseTo(
      (Math.PI * ReviewLocImp.EARTH_RADIUS_MILES) / 2,
      4,
    );
    expect(ReviewLocImp.distance(0, 180, 0, 0)).toBeCloseTo(
      Math.PI * ReviewLocImp.EARTH_RADIUS_MILES,
      4,
    );
  });
  it('some other checks', () => {
    const santaCruz = {ctry: 'US', lat: 36.97, long: -122.03};

    const locs = [
      {loc: 'San Francisco', lat: 37.77, long: -122.42, about: 59.3},
      {loc: 'San Jose', lat: 37.34, long: -121.92, about: 26.3},
      {loc: 'Fremont', lat: 37.52, long: -122.01, about: 38.05},
      {loc: 'SFO', lat: 37.61, long: -122.38, about: 48.3},
      {loc: 'CARMEL', lat: 36.56, long: -121.9, about: 29.3},
      {loc: 'TANFORAN', lat: 37.63, long: -122.41, about: 50.2},
      {loc: 'Los Banos', lat: 37.04, long: -120.84, about: 65.9},
      {loc: 'Slates Hot Springs', lat: 36.12, long: -121.63, about: 62.8},
      {loc: 'San Luis Reservoir', lat: 37.06, long: -121.13, about: 50.1},
    ];

    for (const loc of locs) {
      log(`checking distance from ${loc.loc} to Santa Cruz`, DebugLevel.INFO);
      expect(
        ReviewLocImp.distance(loc.lat, loc.long, santaCruz.lat, santaCruz.long),
      ).toBeCloseTo(loc.about, 1);
    }
  });
});

describe('test general match type', () => {
  it('basic checks', () => {
    const rLoc: ReviewLoc = {
      countries: ['US'],
    };
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.COUNTRY);
    rLoc.regions = ['CA'];
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.REGION);
    rLoc.localities = ['San Francisco'];
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.LOCALITY);
    rLoc.street = '123 Main St';
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.STREET);
    rLoc.postalCode = '94101';
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.POSTAL_CODE);
    rLoc.postBox = '12345';
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.POST_BOX);
    rLoc.coors = [{lat: 37.77, long: -122.42}];
    expect(ReviewLocImp.getMatchType(rLoc)).toEqual(MatchType.COOR);
  });
});

function clone(obj: ReviewLoc): ReviewLoc {
  return JSON.parse(JSON.stringify(obj)) as ReviewLoc;
}

describe('test match', () => {
  it('basic checks', () => {
    const rLoc: ReviewLoc = {
      countries: ['US'],
    };
    let rLocImp = new ReviewLocImp(rLoc);
    let rLocGood: ReviewLoc = {countries: ['US']};
    let rLocBad: ReviewLoc = {countries: ['BR']};

    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.regions = ['NY', 'WI', 'HI', 'WA'];
    rLoc.regions = ['FL', 'TX', 'CA'];
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.localities = ['San Jose', 'Santa Cruz'];
    rLoc.localities = ['San Francisco', 'Seattle', 'Santa Barbara'];
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    log(
      `checking match for rLocGood: ${JSON.stringify(rLocGood)} and rLocBad: ${JSON.stringify(rLocBad)}`,
      DebugLevel.INFO,
    );
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.street = '123 Other St';
    rLoc.street = '123 Main St';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.postalCode = '94102';
    rLoc.postalCode = '94101';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.postBox = '12346';
    rLoc.postBox = '12345';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood))).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad))).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.coors = [{lat: 37.77, long: -122.42}]; // sf
    rLoc.coors = [{lat: 36.97, long: -122.03}]; // santa cruz
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocGood), 50)).toEqual(true);
    expect(rLocImp.match(ReviewLocImp.normalize(rLocBad), 50)).toEqual(false);
  });
});

describe('test consistent', () => {
  it('basic checks', () => {
    const rLoc: ReviewLoc = {
      countries: ['US'],
    };
    let rLocImp = new ReviewLocImp(rLoc);
    let rLocGood: ReviewLoc = {countries: ['US']};
    let rLocBad: ReviewLoc = {countries: ['BR']};

    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.COUNTRY),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.COUNTRY),
    ).toEqual(false);

    rLocBad = clone(rLoc);
    rLocBad.regions = ['NY', 'WI', 'HI', 'WA'];
    rLoc.regions = ['FL', 'TX', 'CA'];
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.REGION),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.REGION),
    ).toEqual(false);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.COUNTRY),
    ).toEqual(true);

    rLocBad = clone(rLoc);
    rLocBad.localities = ['San Jose', 'Santa Cruz'];
    rLoc.localities = ['San Francisco', 'Seattle', 'Santa Barbara'];
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    log(
      `checking consistent for rLocGood: ${JSON.stringify(rLocGood)} and rLocBad: ${JSON.stringify(rLocBad)}`,
      DebugLevel.INFO,
    );
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.LOCALITY),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.LOCALITY),
    ).toEqual(false);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.REGION),
    ).toEqual(true);

    rLocBad = clone(rLoc);
    rLocBad.street = '123 Other St';
    rLoc.street = '123 Main St';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.STREET),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.STREET),
    ).toEqual(false);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.LOCALITY),
    ).toEqual(true);

    rLocBad = clone(rLoc);
    rLocBad.postalCode = '94102';
    rLoc.postalCode = '94101';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(
      rLocImp.consistent(
        ReviewLocImp.normalize(rLocGood),
        MatchType.POSTAL_CODE,
      ),
    ).toEqual(true);
    expect(
      rLocImp.consistent(
        ReviewLocImp.normalize(rLocBad),
        MatchType.POSTAL_CODE,
      ),
    ).toEqual(false);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.STREET),
    ).toEqual(true);

    rLocBad = clone(rLoc);
    rLocBad.postBox = '12346';
    rLoc.postBox = '12345';
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.POST_BOX),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.POST_BOX),
    ).toEqual(false);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.STREET),
    ).toEqual(true);

    rLocBad = clone(rLoc);
    rLocBad.coors = [{lat: 37.77, long: -122.42}]; // sf
    rLoc.coors = [{lat: 36.97, long: -122.03}]; // santa cruz
    rLocGood = clone(rLoc);
    rLocImp = new ReviewLocImp(rLoc);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocGood), MatchType.COOR, 50),
    ).toEqual(true);
    expect(
      rLocImp.consistent(ReviewLocImp.normalize(rLocBad), MatchType.COOR, 50),
    ).toEqual(false);
    expect(
      rLocImp.consistent(
        ReviewLocImp.normalize(rLocBad),
        MatchType.POST_BOX,
        50,
      ),
    ).toEqual(true);
  });
});

describe('test geoCoordinates', () => {
  it('basic check', () => {
    const geoCoords: GeoCoordinates = {
      address: {
        addressCountry: 'US',
        addressRegion: 'US-CA',
        addressLocality: 'San Francisco',
        postalCode: '94101',
        postOfficeBoxNumber: '12345',
        streetAddress: '123 Main St',
      },
      latitude: 37.77,
      longitude: -122.42,
    };
    const rLoc: ReviewLoc = {
      countries: ['US'],
      regions: ['US-CA'],
      localities: ['San Francisco'],
      postalCode: '94101',
      postBox: '12345',
      street: '123 Main St',
      coors: [{lat: 37.77, long: -122.42}],
    };
    const rLocImp = new ReviewLocImp();
    rLocImp.assign(geoCoords);
    const rLocExpected = new ReviewLocImp(rLoc);
    expect(rLocImp).toEqual(rLocExpected);
  });
  it('multi-string check', () => {
    const geoCoords: GeoCoordinates = {
      address: {
        addressCountry: 'US, CA',
        addressRegion: 'US-CA, CA-BC',
        addressLocality: 'San Francisco, Vancouver',
      },
    };
    const rLoc: ReviewLoc = {
      countries: ['US', 'CA'],
      regions: ['US-CA', 'CA-BC'],
      localities: ['San Francisco', 'Vancouver'],
    };
    const rLocImp = new ReviewLocImp();
    rLocImp.assign(geoCoords);
    const rLocExpected = new ReviewLocImp(rLoc);
    expect(rLocImp).toEqual(rLocExpected);
    expect(rLocImp.coors.length).toEqual(0);
  });
});
