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

declare function require(name: string): any;

var sanitizeUrl = require("@braintree/sanitize-url").sanitizeUrl;
import {Md5} from 'ts-md5';
import {marked} from 'marked';
import {HtmlSanitizerBuilder} from 'safevalues';
import {AdvisorDataInt} from './AdvisorDataInt';

/** used for local storage */
export const LOCAL = true;
/** used for synced cross browser storage */
export const SYNCED = false;

/** version of the advisor data */
export const ADVISOR_VERSION = '1';

/**
 * get the current timestamp in seconds
 */
export function getTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/** sets the debug level in the extension code
 * should be 0 on a release
 */
export enum DebugLevel {
  NONE = 0,
  ERROR = 1,
  MAJOR = 3,
  MINOR = 4,
  INFO = 5,
  DETAIL = 6,
  STORAGE = 7,
  DEEP = 8,
  RARE = 10,
  UNSET = 1000,
  ALL = 10000,
}

let debugLevel: DebugLevel = DebugLevel.NONE;
let debugLevelOld: DebugLevel = DebugLevel.NONE;

/**
 *  set the global debug level for all uses of log()
 */
export function setDebugLevel(dLevel: DebugLevel) {
  debugLevelOld = debugLevel;
  debugLevel = dLevel;
}

/** revert setDebugLevel in unit tests */
export function revertDebugLevel() {
  debugLevel = debugLevelOld;
}

/** logs msg so long as current debugLevel is lower */
export function log(msg: string, dLevel: DebugLevel = DebugLevel.UNSET): void {
  if (dLevel === DebugLevel.UNSET) dLevel = debugLevel;
  if (dLevel <= debugLevel) console.log(msg);
}

/**
 * read arbitrary json field from LD-JSON data
 */
// tslint:disable-next-line:no-any
export function getAnyFromJSON(field: string, jsonData: any): any | null {
  const value = jsonData[field];
  return value;
}

/**
 * get the error message from an error object
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** get the url without parameters */
export function normalizeUrl(url: string) {
  if (!url || url === '') {
    return '';
  }
  try {
    // need to start with https:// or http:// for URL class to work
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    const urlObj = new URL(url.trim());
    const hostParts = urlObj.hostname
      .replace('https://', '')
      .replace('http://', '')
      .split('.');
    let path = urlObj.pathname.trim();
    log(
      'normalizeUrl: path: "' +
        path +
        '" hostParts: ' +
        hostParts.join('|') +
        ' for url: ' +
        url,
      DebugLevel.DEEP,
    );
    // remove any params
    const paramIndex = path.indexOf('?');
    if (paramIndex !== -1) {
      path = path.slice(0, paramIndex);
    }
    // clear out empty parts of path
    const pathParts = path.split('/');
    let index = pathParts.indexOf('');
    while (index !== -1) {
      pathParts.splice(index, 1);
      index = pathParts.indexOf('');
    }
    log(
      'normalizeUrl: path: "' +
        path +
        '" pathParts: "' +
        pathParts.join('|') +
        '" for url: ' +
        url,
      DebugLevel.DETAIL,
    );
    let tmpUrl = hostParts.join('.');
    if (pathParts.length > 0) {
      tmpUrl += '/' + pathParts.join('/');
    }
    log(
      'normalizeUrl: returning ' + tmpUrl + ' for url: ' + url,
      DebugLevel.DETAIL,
    );
    return tmpUrl;
  } catch (err) {
    log(
      "normalizeUrl for '" + url + "' failing: " + getErrorMessage(err),
      DebugLevel.ERROR,
    );
  }
  return url;
}

/**
 * breaks a url into an ordered list of urls with the most specific
 * urls coming first. Used by tokenizeUrl().
 * An arbitrary example:
 * https://www.google.com/search/some_path?q=foo&hl=en&gl=us
 * becomes:
 * ['www.google.com/search/some_path',
 *  'google.com/search/some_path',
 *  'www.google.com/search',
 *  'google.com/search',
 *  'www.google.com/',
 *  'google.com/']
 * Note that we won't every use the last segment of the domain "com" by itself
 */
export function breakOutUrl(url: string) {
  const urls: string[] = [];
  url = normalizeUrl(url);
  if (!url || url === '') {
    log(
      'tokenizeUrl: failed extracting domain from unset url',
      DebugLevel.ERROR,
    );
    return urls;
  }
  try {
    // need to start with https:// or http:// for URL class to work
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    const urlObj = new URL(url.trim());
    const hostParts = urlObj.hostname
      .replace('https://', '')
      .replace('http://', '')
      .split('.');
    let path = urlObj.pathname.trim();
    log(
      'tokenizeUrl: path: "' +
        path +
        '" hostParts: ' +
        hostParts.join('|') +
        ' for url: ' +
        url,
      DebugLevel.DETAIL,
    );
    // remove any params
    const paramIndex = path.indexOf('?');
    if (paramIndex !== -1) {
      path = path.slice(0, paramIndex);
    }
    // clear out empty parts of path
    const pathParts = path.split('/');
    let index = pathParts.indexOf('');
    while (index !== -1) {
      pathParts.splice(index, 1);
      index = pathParts.indexOf('');
    }
    log(
      'breakOutUrl: path: "' +
        path +
        '" pathParts: "' +
        pathParts.join('|') +
        '" for url: ' +
        url,
      DebugLevel.DETAIL,
    );

    // can't work for just a single domain element
    if (hostParts.length <= 1) {
      log(
        'breakOutUrl: failed extracting domain from short url',
        DebugLevel.ERROR,
      );
      return urls;
    }

    let count = 0;
    for (let i = 0; i <= pathParts.length; i++) {
      let tmpPath = '';
      if (i === 0) {
        tmpPath = pathParts.join('/');
      } else {
        tmpPath = pathParts.slice(0, -i).join('/');
      }
      for (let j = 0; j < hostParts.length - 1; j++) {
        let tmpUrl = hostParts.slice(j).join('.');
        if (tmpPath !== '') {
          tmpUrl += '/' + tmpPath;
        }
        urls.push(tmpUrl);
        log(
          'breakOutUrl: adding token' +
            count.toString() +
            ': for url: ' +
            tmpUrl +
            ' for orig url: ' +
            url,
          DebugLevel.DETAIL,
        );
        count++;
      }
    }
  } catch (err) {
    log(
      "breakOutUrl for '" + url + "' failing: " + getErrorMessage(err),
      DebugLevel.MINOR,
    );
  }
  return urls;
}

const SITE_TOKEN_PREFIX = 'site=';
/** common prefix applied to all site tokens. Used here and in ReviewImp */
export function getSiteTokenPrefix() {
  return SITE_TOKEN_PREFIX;
}

/**
 * tokenize a url into an ordered list of tokens with the most specific
 * tokens coming first. This is passed into the AdvisorMgr to find matching
 * reviews based on site.
 * Note that this removes any params and the protocol.
 * An arbitrary example:
 * https://www.google.com/search/some_path?q=foo&hl=en&gl=us
 * becomes:
 * [makeToken('www.google.com/search/some_path'),
 *  makeToken('google.com/search/some_path'),
 *  makeToken('www.google.com/search'),
 *  makeToken('google.com/search'),
 *  makeToken('www.google.com/'),
 *  makeToken('google.com/')]
 * Note that we won't every use the last segment of the domain "com" by itself
 */
export function tokenizeUrl(url: string) {
  const tokens: string[] = [];
  const urls = breakOutUrl(url);
  let count = 0;
  for (const url of urls) {
    const token = makeToken(SITE_TOKEN_PREFIX + url);
    tokens.push(token);
    log(
      'tokenizeUrl: adding token' +
        count.toString() +
        ': ' +
        token +
        ' for url: ' +
        url,
      DebugLevel.DETAIL,
    );
    count++;
  }
  return tokens;
}

// init marked with our preferred settings:
// https://marked.js.org/using_advanced#options
let firstPassMarkup = true;

/**
 * convert markdown to html
 * @param mdString the markdown string to convert
 * @param linksInNewTab if true, add target="_blank" to all links
 * @return the converted html string
 */
export function convert2Html(mdString: string, linksInNewTab = false): string {
  if (firstPassMarkup) {
    firstPassMarkup = false;
    marked.setOptions({
      renderer: new marked.Renderer(),
      gfm: true,
      breaks: true,
    });
  }
  if (typeof mdString !== 'string') {
    return '';
  }

  const tokens = marked.lexer(mdString);
  let html = marked.parser(tokens);
  log(`markdown output: ${html.toString()}`, DebugLevel.MINOR);

  html = sanitizeLimitedHtml(html);
  log(`sanitized markdown output: ${html.toString()}`, DebugLevel.MINOR);

  if (linksInNewTab) {
    html = html.replace(
      /<a href=/g,
      '<a target="blank" rel="' + relAttrs() + '" href=',
    );
  }
  return html;
}

/** rel attributes to use when opening a new tab */
export function relAttrs() {
  return 'noopener nofollow';
}

/**
 * is a string of initials?
 */
function isInitials(str: string): boolean {
  const arr = str.split('.');
  if (arr.length > 1) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i].length > 1) return false;
    }
    return true;
  }
  return false;
}

/** capitalize a string with consideration for initials */
export function capitalize(str: string) {
  if (str) {
    if (isInitials(str)) {
      str = str.toUpperCase();
    } else {
      str = str.toLowerCase();
      str = str[0].toUpperCase() + str.substring(1);
    }
  }
  return str;
}

/** capitalize a phrase */
export function capitalizePhrase(str: string) {
  if (str) {
    let arr = str.split(' ');
    arr = arr.map(capitalize);
    return arr.join(' ');
  }
  return '';
}

/** format rating for string */
export function formatRating(rating: number | string): string {
  if (typeof rating === 'string') {
    return formatRating(Number(rating));
  }
  if (rating < 0) rating = 0.0;
  if (rating > 5) rating = 5.0;
  return rating.toFixed(1);
}

/** translates a number between 0 and 5 to a color via an rgb setting (red, green, blue) */
export function ratingColorRGBA(rating: number) {
  if (rating < 0) rating = 0.0;
  if (rating > 5) rating = 5.0;
  const MAX_COLOR = 255;
  let red = (MAX_COLOR * (2.5 - rating)) / 2.5;
  let green = 0;
  let blue = (MAX_COLOR * rating) / 5.0;
  if (rating > 2.5) {
    blue = (MAX_COLOR * (5.0 - rating)) / 5.0;
    red = 0;
    green = (MAX_COLOR * (rating - 2.5)) / 2.5;
  }
  red = Math.round(red);
  green = Math.round(green);
  blue = Math.round(blue);
  log(
    'ratingColorRGBA: ' +
      rating.toString() +
      ' => ' +
      red.toString() +
      ', ' +
      green.toString() +
      ', ' +
      blue.toString(),
    DebugLevel.DEEP,
  );
  return [red, green, blue, 1.0];
}
/** translates a number between 0 and 5 to a color via an rgb setting (red, green, blue) */
export function ratingColor(rating: number) {
  const [red, green, blue] = ratingColorRGBA(rating);
  return `${red.toFixed(0)} ${green.toFixed(0)} ${blue.toFixed(0)}`;
}

/** resolve and advisor id from a url or spreadsheet id */
export function getAdvisorId(idOrUrl: string): string {
  if (
    idOrUrl.startsWith('https://docs.google.com/spreadsheets/d/') ||
    idOrUrl.startsWith('docs.google.com/spreadsheets/d/')
  ) {
    idOrUrl = idOrUrl.replace('https://', '');
    idOrUrl = idOrUrl.replace('docs.google.com/spreadsheets/d/', '');
    idOrUrl = idOrUrl.split('/')[0];
    idOrUrl = idOrUrl.split('?')[0];
  }
  return idOrUrl;
}

/** sanitize a string for use in html from user input.
 * Note that calls from the santiize lib were not available in the backend
 * so this provides a subset of the functionality.
 */
export function sanitizeStr(str: string): string {
  if (typeof str !== 'string' || str === '' || str === null) {
    return '';
  }
  const orig = str;
  str = str.replace(/&/g, '&amp;');
  str = str.replace(/</g, '&lt;');
  str = str.replace(/>/g, '&gt;');
  str = str.replace(/'/g, '&apos;');
  str = str.replace(/"/g, '&quot;');
  log(`sanitizeStr: ${orig} => ${str}`, DebugLevel.DETAIL);
  return str;
}

/** sanitizes a number */
export function sanitizeNumber(num: number): number {
  const str = sanitizeStr(num.toString());
  return Number(str);
}

/** does more santitization to make it safe for a fields in an html tag */
export function sanitizeTagField(str: string): string {
  str = sanitizeStr(str);
  str = str.replace(/\)/g, '');
  str = str.replace(/\(/g, '');
  return str;
}

/** sanitize a url built from information from the users */
export function sanitizeForUrl(url: string): string {
  // TODO - https://developers.google.com/safe-browsing/reference add check
  try {
    const testUrl = new URL(url).toString();
    let finalUrl = sanitizeUrl(testUrl);
    if (finalUrl === 'about:blank') {
      finalUrl = '';
      log(
        `sanitizeForUrl (via deeper sanitizer): ${url} => ${finalUrl}`,
        DebugLevel.DETAIL,
      );
    } else {
      log(`sanitizeForUrl: ${url} => ${finalUrl}`, DebugLevel.DETAIL);
    }
    return finalUrl;
  } catch (err) {
    log(
      `sanitizeForUrl: failed to parse url: ${url} with error: ${getErrorMessage(
        err,
      )}`,
      DebugLevel.MINOR,
    );
  }
  return '';
}

// subset from https://github.com/google/safevalues/blob/main/src/builders/html_sanitizer/sanitizer_table/default_sanitizer_table.ts#L17
const ALLOWED_TAGS = new Set<string>([
  'A',
  'IMG',
  'ARTICLE',
  //'SECTION',
  //'NAV',
  //'ASIDE',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  //'HEADER',
  //'FOOTER',
  'ADDRESS',
  'P',
  'HR',
  'PRE',
  'BLOCKQUOTE',
  'OL',
  'UL',
  'LH',
  'LI',
  'DL',
  'DT',
  'DD',
  'FIGURE',
  'FIGCAPTION',
  // 'MAIN',
  'DIV',
  'EM',
  'STRONG',
  'SMALL',
  'S',
  'CITE',
  'Q',
  'DFN',
  'ABBR',
  'RUBY',
  'RB',
  'RT',
  'RTC',
  'RP',
  'DATA',
  'TIME',
  'CODE',
  'VAR',
  'SAMP',
  'KBD',
  'SUB',
  'SUP',
  'I',
  'B',
  'U',
  'MARK',
  'BDI',
  'BDO',
  'SPAN',
  'BR',
  'WBR',
  // 'NOBR',
  'INS',
  'DEL',
  'PICTURE',
  // 'PARAM',
  // 'TRACK',
  'MAP',
  'TABLE',
  'CAPTION',
  'COLGROUP',
  'COL',
  'TBODY',
  'THEAD',
  'TFOOT',
  'TR',
  'TD',
  'TH',
  'SELECT',
  'DATALIST',
  'OPTGROUP',
  'OPTION',
  'OUTPUT',
  'PROGRESS',
  'METER',
  'FIELDSET',
  'LEGEND',
  'DETAILS',
  'SUMMARY',
  'MENU',
  // 'DIALOG',
  'SLOT',
  // 'CANVAS',
  // 'FONT',
  'CENTER',
  'ACRONYM',
  // 'BASEFONT',
  'BIG',
  // 'DIR',
  'HGROUP',
  'STRIKE',
  'TT',
]);

function getSanitizer() {
  const sanitizer = new HtmlSanitizerBuilder()
    .onlyAllowElements(ALLOWED_TAGS)
    .build();
  return sanitizer;
}

/** sanitize html for use in html from user input */
export function sanitizeLimitedHtml(html: string): string {
  const sanitizer = getSanitizer();
  const htmlOut = sanitizer.sanitize(html);
  log(`sanitizeHtml: ${html} => ${htmlOut}`, DebugLevel.DETAIL);
  return htmlOut.toString();
}

/** normalize a key */
export function normalizeKey(key: string): string {
  if (!key || typeof key !== 'string') {
    return '';
  }
  return key.toLowerCase().trim().replace(/\s+/g, ' ');
}

/** normalized and makes unique a set of keys */
export function normalizeKeys(keys: string): string {
  const ret: string[] = [];
  const vals = keys.split(',');
  for (let i = 0; i < vals.length; i++) {
    const val = normalizeKey(vals[i]);
    if (val !== '' && !ret.includes(val)) {
      ret.push(val);
    }
  }
  return ret.join(',');
}

/** normalized a schema key, moving it to lower case and removing spaces around '=' and ","
 *  This manages a subclause of a key. Use normalizeSchemaKey for a full key.
 */
export function normalizeSchemaSubKey(key: string): string {
  key = key.toLowerCase();
  const parts = key.split('=');
  if (parts.length === 2) {
    const values = parts[1].split(',');
    for (let i = 0; i < values.length; i++) {
      values[i] = values[i].trim();
    }
    key = parts[0].trim() + '=' + values.join(',');
  } else {
    key = key.trim();
  }
  return key;
}

/** normalized a schema key, moving it to lower case and removing spaces around '=' and "," */
export function normalizeSchemaKey(key: string): string {
  const clauses = key.split(';');
  for (let i = 0; i < clauses.length; i++) {
    clauses[i] = normalizeSchemaSubKey(clauses[i]);
  }
  const sorted = clauses.sort();
  return sorted.join('; ');
}

/** Compute a token for a string. Currently using MD5 */
export function makeToken(value: string): string {
  value = normalizeSchemaKey(value);
  return Md5.hashStr(value);
}

/** create an empty advisor data object */
export function emptyAdvisorDataInt(): AdvisorDataInt {
  return {
    baseInfo: {id: 'unset', a: '', n: 'unset', iconData: {}},
    reviews: [],
  };
}

/** compute a hash code for a string */
export function hashCode(str: string) {
  const hash = str
    .split('')
    .reduce(
      (prevHash, currVal) =>
        ((prevHash << 5) - prevHash + currVal.charCodeAt(0)) | 0,
      0,
    );
  log(`hashCode: ${str} => ${hash}`, DebugLevel.DETAIL);
  return Math.abs(hash);
}

/** get the prefix of a term if it has one */
export function getPrefix(term: string): string {
  const prefixArr = getPrefixAndTerm(term);
  return prefixArr[0];
}

/** get the prefix and term of a term if it has one */
export function getPrefixAndTerm(term: string) {
  const results = ['', term];
  const parts = term.split('=');
  if (parts.length === 2) {
    return [parts[0].trim(), parts[1].trim()];
  } else if (parts.length > 2) {
    return [parts[0].trim(), parts.slice(1).join('=').trim()];
  }
  return results;
}

/** check if two arrays are the same. Assumes they are sorted! */
export function arraysEqual<T>(arr1: T[], arr2: T[]) {
  if (arr1.length !== arr2.length) return false;
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) return false;
  }
  return true;
}

/** check if two maps are the same */
export function mapsEqual<T, S>(map1: Map<T, S>, map2: Map<T, S>) {
  if (map1.size !== map2.size) return false;
  for (const [key1, val1] of map1.entries()) {
    if (!map2.has(key1) || map2.get(key1) !== val1) return false;
  }
  return true;
}

/** parse a date to unix timestamp in ms, defaults to 0 for any problem */
export function parseDate(date: string | undefined): number {
  if (!date) return 0;
  const dateObj = new Date(date);
  const timestamp = dateObj.getTime();
  if (isNaN(timestamp)) {
    return 0;
  }
  return timestamp;
}

/** copies a string up to a fixed max length.
 */
export function copyUpTo(str: string | undefined, maxLength: number): string {
  if (str === undefined || str === null || typeof str !== 'string') return '';
  if (str.length <= maxLength) return str.trim();
  return str.substring(0, maxLength).trim();
}

/** copies an array of strings up to a fixed max length */
export function copyUpToArr(
  arr: string[] | undefined,
  maxLength: number,
  maxArrayLen = 100,
): string[] {
  if (
    arr === undefined ||
    arr === null ||
    typeof arr !== 'object' ||
    !Array.isArray(arr)
  ) {
    return [];
  }
  const retVal: string[] = [];
  for (let i = 0; i < arr.length; i++) {
    if (retVal.length >= maxArrayLen) break;
    retVal.push(copyUpTo(arr[i], maxLength));
  }
  return retVal;
}

/** copy a number or return a default value */
export function copyNum(num: number | undefined, def = 0): number {
  if (num === undefined || typeof num !== 'number') return def;
  return num;
}

/** copy a boolean or return a default value */
export function copyBool(bool: boolean | undefined, def = false): boolean {
  if (bool === undefined || typeof bool !== 'boolean') return def;
  return bool;
}

/** sleep for a number of milliseconds. Must await result */
export async function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** perform a unique sorted insert into an array */
export function sortedInsert<T>(arr: T[], val: T): T[] {
  let i = 0;
  let j = arr.length - 1;
  while (i <= j) {
    const mid = Math.floor((i + j) / 2);
    if (arr[mid] < val) {
      i = mid + 1;
    } else if (arr[mid] > val) {
      j = mid - 1;
    } else {
      return arr;
    }
  }
  arr.splice(i, 0, val);
  return arr;
}
