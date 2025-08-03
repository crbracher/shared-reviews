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
 * @fileoverview tests for AddressExtractor
 */

import { TestBed } from '@angular/core/testing';

import {extractAddresses} from './AddressExtractor';

describe('extractAddresses', () => {
  it('simple case', () => {
    const jsonData = {
      '@type': 'PostalAddress',
      'addressCountry': 'US',
      'addressRegion': 'CA',
      'addressLocality': 'San Francisco',
      'postalCode': '94105',
      'postOfficeBoxNumber': '1234',
      'streetAddress': '345 Spear St',
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.addressLocality).toEqual('San Francisco');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.postOfficeBoxNumber).toEqual('1234');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
  });
  it('simple case with GeoCoordinates', () => {
    const jsonData = {
      '@type': 'GeoCoordinates',
      'latitude': 37.7749295,
      'longitude': -122.4194155,
      'addressCountry': 'US',
      'postalCode': '94105',
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.postalCode).toEqual('94105');
    }
    expect(addresses[0].latitude).toEqual(37.7749295);
    expect(addresses[0].longitude).toEqual(-122.4194155);
  });
  it('simple case with GeoCoordinates and PostalAddress', () => {
    const jsonData = {
      '@type': 'GeoCoordinates',
      'latitude': 37.7749295,
      'longitude': -122.4194155,
      'address': {
        '@type': 'PostalAddress',
        'addressCountry': 'US',
        'addressRegion': 'CA',
        'addressLocality': 'San Francisco',
        'postalCode': '94105',
        'postOfficeBoxNumber': '1234',
        'streetAddress': '345 Spear St',
      },
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses[0].address).toBeDefined();
    expect(addresses.length).toEqual(1);
    expect(addresses[0].latitude).toEqual(37.7749295);
    expect(addresses[0].longitude).toEqual(-122.4194155);
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.addressLocality).toEqual('San Francisco');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.postOfficeBoxNumber).toEqual('1234');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
  });
  it(`event use case`, () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Event',
      'name': 'Event Name',
      'startDate': '2024-08-21T18:00:00-04:00',
      'location': {
        '@type': 'Place',
        'name': 'Event Location',
        'address': {
          '@type': 'PostalAddress',
          'addressCountry': 'US',
          'addressRegion': 'CA',
          'postalCode': '94105',
          'streetAddress': '345 Spear St',
        },
      },
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
  });
  it('hotel use case', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Hotel',
      'name': 'Hotel Name',
      'address': {
        '@type': 'PostalAddress',
        'addressCountry': 'US',
        'addressRegion': 'CA',
        'postalCode': '94105',
        'streetAddress': '345 Spear St',
      },
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
  });
  it('paris hotel use case', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Hotel',
      'name': 'Hotel Name',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': '70 Avenue des Champs-Elysees',
        'addressLocality': 'Paris',
        'addressRegion': '',
        'addressCountry': 'France',
        'postalCode': '75008',
      },
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('France');
      expect(addresses[0].address.addressLocality).toEqual('Paris');
      expect(addresses[0].address.postalCode).toEqual('75008');
      expect(addresses[0].address.streetAddress).toEqual(
        '70 Avenue des Champs-Elysees',
      );
    }
  });
  it('multiple addresses', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Place',
      'name': 'Place Name',
      'address': [
        {
          '@type': 'PostalAddress',
          'addressCountry': 'US',
          'addressRegion': 'CA',
          'postalCode': '94105',
          'streetAddress': '345 Spear St',
        },
        {
          '@type': 'PostalAddress',
          'addressCountry': 'US',
          'addressRegion': 'CA',
          'streetAddress': '1600 Amphitheatre Pkwy',
          'addressLocality': 'Mountain View',
          'postalCode': '94043',
          'postOfficeBoxNumber': '1234',
        },
      ],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(2);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
    expect(addresses[1].address).toBeDefined();
    if (addresses[1].address !== undefined) {
      expect(addresses[1].address.addressCountry).toEqual('US');
      expect(addresses[1].address.addressRegion).toEqual('CA');
      expect(addresses[1].address.postalCode).toEqual('94043');
      expect(addresses[1].address.streetAddress).toEqual(
        '1600 Amphitheatre Pkwy',
      );
      expect(addresses[1].address.addressLocality).toEqual('Mountain View');
      expect(addresses[1].address.postOfficeBoxNumber).toEqual('1234');
    }
  });
  it('multiple duplicate addresses (should be removed)', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Place',
      'name': 'Place Name',
      'address': [
        {
          '@type': 'PostalAddress',
          'addressCountry': 'US',
          'addressRegion': 'CA',
          'postalCode': '94105',
          'streetAddress': '345 Spear St',
        },
        {
          '@type': 'PostalAddress',
          'addressCountry': 'US',
          'addressRegion': 'CA',
          'postalCode': '94105',
          'streetAddress': '345 Spear St',
        },
      ],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('US');
      expect(addresses[0].address.addressRegion).toEqual('CA');
      expect(addresses[0].address.postalCode).toEqual('94105');
      expect(addresses[0].address.streetAddress).toEqual('345 Spear St');
    }
  });
  it('no address', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Place',
      'name': 'Place Name',
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(0);
  });
  it('empty address', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'Place',
      'name': 'Place Name',
      'address': [],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(0);
  });
  it('empty address with GeoCoordinates', () => {
    const jsonData = {
      '@context': 'http://schema.org',
      '@type': 'GeoCoordinates',
      'latitude': 37.7749295,
      'longitude': -122.4194155,
      'address': [],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeUndefined();
    expect(addresses[0].latitude).toEqual(37.7749295);
    expect(addresses[0].longitude).toEqual(-122.4194155);
  });
  it('store case', () => {
    const jsonData = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      'name': "Delia's Daily Supplies",
      'description':
        'For your daily newspapers, candies, snacks and (via our in-store pharmacy) drugs and healthcare products to keep you and your family happy, healthy and supplied with all your daily needs.',
      'openingHours': 'Mo-Fr 07:00-23:00',
      'telephone': '+155501001110',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress':
          'Unit 42, Land of Bargains Shopping Paradise, 12 Highway 101',
        'addressLocality': 'Boston',
        'addressRegion': 'MA',
        'addressCountry': 'USA',
      },
      'department': {
        '@type': 'Pharmacy',
        'name': "Philippa's Pharmacy",
        'description':
          "A superb collection of fine pharmaceuticals for your   beauty and healthcare needs, a department of Delia's Drugstore. Call our desk to speak to the on-duty pharmacist any morning Monday-Thursday.",
        'openingHours': 'Mo-Th 09:00-12:00',
        'telephone': '+155501001111',
      },
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(1);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressCountry).toEqual('USA');
      expect(addresses[0].address.addressRegion).toEqual('MA');
      expect(addresses[0].address.addressLocality).toEqual('Boston');
      expect(addresses[0].address.streetAddress).toEqual(
        'Unit 42, Land of Bargains Shopping Paradise, 12 Highway 101',
      );
    }
  });
  it('other store case', () => {
    const jsonData = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      'url': 'https://www.rei.com/stores/las-vegas-boca-park.html',
      'name': 'Las Vegas - Boca Park',
      'logo': 'https://www.rei.com/assets/img/logos/rei-logo.png',
      'image':
        'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
      'description':
        'REI Las Vegas-Boca Park provides outdoor enthusiasts in the Las Vegas, Nevada, area with top-brand gear and clothing for camping, climbing, cycling, fitness, hiking, paddling, skiing, snowboarding and more. We’re a complete Las Vegas-area bike shop, offering a full range of professional bike shop services to help keep you biking the streets and trails year-round. Our ski & snowboard shop services will get your gear tuned up for the slopes. Come let our staff of friendly experts help you get ready for your next adventure.',
      'openingHours': [
        'Mon - Fri 10:00-21:00',
        'Sat 10:00-21:00',
        'Sun 10:00-19:00',
      ],
      'openingHoursSpecification': {
        'validFrom': '2024-10-08',
        'validThrough': '2024-10-08',
        'opens': '10:00',
        'closes': '21:00',
      },
      'telephone': '+17029514488',
      'address': {
        'streetAddress': '710 S Rampart Blvd',
        'addressLocality': 'Las Vegas',
        'addressRegion': 'NV',
        'postalCode': '89145',
      },
      'geo': {
        'latitude': '36.1664000',
        'longitude': '-115.2883000',
      },
      'hasMap':
        'https://www.google.com/maps/place/710 S Rampart Blvd+Las Vegas+NV+89145/@36.166,-115.288',
      'photo': {
        'contentLocation': 'Las Vegas,NV',
        'contentUrl':
          'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
        'description': 'Picture of the REI Las Vegas - Boca Park store',
        'name': 'REI Las Vegas - Boca Park',
      },
      'branchOf': {},
      'department': [
        {
          '@type': 'BikeStore',
          'image':
            'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
          'name': 'REI Las Vegas - Boca Park Bike Shop',
          'url': 'https://www.rei.com/stores/las-vegas-boca-park/bike-shop',
          'telephone': '+17029514488',
          'openingHoursSpecification': [
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
              ],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Saturday'],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Sunday'],
              'opens': '10:00',
              'closes': '19:00',
            },
          ],
        },
        {
          '@type': 'SportingGoodsStore',
          'image':
            'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
          'name': 'REI Las Vegas - Boca Park Ski & Snowboard Shop',
          'url':
            'https://www.rei.com/stores/las-vegas-boca-park/ski-snowboard-shop',
          'telephone': '+17029514488',
          'openingHoursSpecification': [
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
              ],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Saturday'],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Sunday'],
              'opens': '10:00',
              'closes': '19:00',
            },
          ],
        },
      ],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(2);
    expect(addresses[0].address).toBeDefined();
    if (addresses[0].address !== undefined) {
      expect(addresses[0].address.addressRegion).toEqual('NV');
      expect(addresses[0].address.addressLocality).toEqual('Las Vegas');
      expect(addresses[0].address.streetAddress).toEqual('710 S Rampart Blvd');
      expect(addresses[0].address.postalCode).toEqual('89145');
    }
    if (addresses.length > 1) {
      expect(addresses[1].latitude).toEqual(36.1664);
      expect(addresses[1].longitude).toEqual(-115.2883);
    }
  });
  it('empty address store case', () => {
    const jsonData = {
      '@context': 'https://schema.org',
      '@type': 'Store',
      'url': 'https://www.rei.com/stores/las-vegas-boca-park.html',
      'name': 'Las Vegas - Boca Park',
      'logo': 'https://www.rei.com/assets/img/logos/rei-logo.png',
      'image':
        'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
      'description':
        'REI Las Vegas-Boca Park provides outdoor enthusiasts in the Las Vegas, Nevada, area with top-brand gear and clothing for camping, climbing, cycling, fitness, hiking, paddling, skiing, snowboarding and more. We’re a complete Las Vegas-area bike shop, offering a full range of professional bike shop services to help keep you biking the streets and trails year-round. Our ski & snowboard shop services will get your gear tuned up for the slopes. Come let our staff of friendly experts help you get ready for your next adventure.',
      'openingHours': [
        'Mon - Fri 10:00-21:00',
        'Sat 10:00-21:00',
        'Sun 10:00-19:00',
      ],
      'openingHoursSpecification': {
        'validFrom': '2024-10-08',
        'validThrough': '2024-10-08',
        'opens': '10:00',
        'closes': '21:00',
      },
      'telephone': '+17029514488',
      'address': {},
      'geo': {},
      'hasMap':
        'https://www.google.com/maps/place/710 S Rampart Blvd+Las Vegas+NV+89145/@36.166,-115.288',
      'photo': {
        'contentLocation': 'Las Vegas,NV',
        'contentUrl':
          'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
        'description': 'Picture of the REI Las Vegas - Boca Park store',
        'name': 'REI Las Vegas - Boca Park',
      },
      'branchOf': {},
      'department': [
        {
          '@type': 'BikeStore',
          'image':
            'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
          'name': 'REI Las Vegas - Boca Park Bike Shop',
          'url': 'https://www.rei.com/stores/las-vegas-boca-park/bike-shop',
          'telephone': '+17029514488',
          'openingHoursSpecification': [
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
              ],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Saturday'],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Sunday'],
              'opens': '10:00',
              'closes': '19:00',
            },
          ],
        },
        {
          '@type': 'SportingGoodsStore',
          'image':
            'https://www.rei.com/assets/stores/region-images/store-images/130/live.jpg',
          'name': 'REI Las Vegas - Boca Park Ski & Snowboard Shop',
          'url':
            'https://www.rei.com/stores/las-vegas-boca-park/ski-snowboard-shop',
          'telephone': '+17029514488',
          'openingHoursSpecification': [
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
              ],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Saturday'],
              'opens': '10:00',
              'closes': '21:00',
            },
            {
              '@type': 'OpeningHoursSpecification',
              'dayOfWeek': ['Sunday'],
              'opens': '10:00',
              'closes': '19:00',
            },
          ],
        },
      ],
    };
    const addresses = extractAddresses(jsonData);
    expect(addresses.length).toEqual(0);
  });
});
