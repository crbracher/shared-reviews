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
 * @fileoverview This specifies a review. Must be in sync with json schema
 */

import {GeoCoordinates} from './GeoCoordinates';
import {ReviewLoc} from './ReviewLoc';
import {Snippet} from './Snippet';

/** Interface for a review. Note a review could be for a schema.org entity
 *  such as a product, a brand, a service provider, etc. or for a site or a
 *  sub domain or a specific path on a site.
 **/
export declare interface Review {
  // title of review
  title: string;

  // contents of review in mark-up
  content: string;

  // rating, floating point number 0.0->5.0
  rating: number;

  // date-time for review (in seconds since epoch)
  dt: number;

  // type of review. Should match a type from schema.org: Product, NewsArticle,
  // etc.
  type: string;

  // keys for this review. Note that these should be keys that exist in the
  // schema.org type. For example, for a Product, these might be gtin, sku,
  // mpn, etc.
  // Additionally, each key entry is a semi-colon separated list of conditions
  // required for the review to apply. For example, we might have keys like this:
  // keys = ['brand.name=Apple; model=VIPRB-MU683LL/A',
  //         'gtin=00883812111111',
  //         'sku=5053960359; brand.name=Apple']
  // This would mean that it would not be enough to match the sku or model alone.
  // We would also have to match the brand for the review to apply.
  // On the other hand, the gtin could be matched alone.
  // If the review applies to multiple keys of the same type, you can repeat the
  // keys separated by commas, such as:
  // keys = ['brand.name=Apple; model=VIPRB-MU683LL/A',
  //         'gtin=00883812111111,00883812111112,00883812111113',
  //         'sku=5053960350,5053960351; brand.name=Apple']
  // Note that regex is not supported.
  keys: string[];

  // sites where the review applies. Will trigger even if there are no matching
  // schema.org types or keys. Note that this does not scale as well as schema.org
  // types, but can be useful to land a review on a site that doesn't have
  // schema.org markup. If you give a domain without
  // a trailing slash, it will match all the sub-domains: "google.com" or
  // "cloud.google.com".
  // You can also match a specific path such as "www.ebay.com/itm/204800663905".
  // Note that regex and url parameters are not supported.
  sites?: string[];

  // The sites condition is or-ed with the type:keys condition unless this flag
  // is set.
  // You might use this to set a general review for an author with a common
  // name that generally writes for a specific site to avoid having the review
  // apply to writers with the same name on other sites.
  typesOnSite?: boolean;

  // keywords that apply to review (to bridge to other items)
  // can be multiple, comma separated. These could be triggered if we find
  // a schema.org breadcrumb entry on the page that matches. We might also use
  // keywords from matching reviews to trigger other reviews.
  // Categories can be used interchangeably with keywords.
  kw?: string[];

  // anti-keywords that apply
  // can be multiple, comma separated
  akw?: string[];

  // version this review is compatible with
  v?: string;

  // optional list of locations for which this review pertains.
  // Say a review for a service provider in Italy is not of interest to a user
  // in the US
  locs?: ReviewLoc[];

  // input list of locations as geoCoordinates
  // note that this is only set on initial pull from advisors. Thereafter,
  // the locs field is set with the normalized ReviewLocImp objects.
  inputGeoCoords?: GeoCoordinates[];

  // optional snippets for this review
  snippet?: Snippet;
}
