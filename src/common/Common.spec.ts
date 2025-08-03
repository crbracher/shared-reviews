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
 * @fileoverview tests for common utilities
 */

import { TestBed } from '@angular/core/testing';

import * as com from './Common';

describe('test normalizeKey', () => {
  it('test trimming', () => {
    const val = '    Un4 defHDN  ';
    const key = 'un4 defhdn';
    expect(com.normalizeKey(val)).toEqual(key);
  });
});

describe('test normalizeKeys', () => {
  it('test trimming', () => {
    const val = '    Un4 defHDN  ';
    const key = 'un4 defhdn';
    expect(com.normalizeKeys(val)).toEqual(key);
  });
  it('test multiple', () => {
    const val = ' KeY 1  ,    keY2  ';
    const key = 'key 1,key2';
    expect(com.normalizeKeys(val)).toEqual(key);
  });
  it('test remove blank', () => {
    const val = ' , ,   , KeY 1  , ,   ,       ,   keY2 ,  , ';
    const key = 'key 1,key2';
    expect(com.normalizeKeys(val)).toEqual(key);
  });
});

describe('test sanitizeStr', () => {
  it('test basic', () => {
    const val = 'hello world';
    const expected = 'hello world';
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test html', () => {
    const val = 'hello <b>world</b>';
    const expected = 'hello &lt;b&gt;world&lt;/b&gt;';
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test url', () => {
    const val = 'https://www.google.com';
    const expected = 'https://www.google.com';
    expect(typeof com.sanitizeStr(val)).toEqual('string');
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test commas', () => {
    const val = 'a,b,c,   d';
    const expected = 'a,b,c,   d';
    expect(typeof com.sanitizeStr(val)).toEqual('string');
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test lt', () => {
    const val = '1 < 2 = true';
    const expected = '1 &lt; 2 = true';
    expect(typeof com.sanitizeStr(val)).toEqual('string');
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test symbols', () => {
    const val = '< > & \' " /';
    const expected = '&lt; &gt; &amp; &apos; &quot; /';
    expect(typeof com.sanitizeStr(val)).toEqual('string');
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
  it('test javascript (which passes)', () => {
    const val = 'javascript:evil()';
    const expected = 'javascript:evil()';
    expect(com.sanitizeStr(val)).toEqual(expected);
  });
});

describe('test sanitizeTagField', () => {
  it('test basic', () => {
    const val = 'hello world';
    const expected = 'hello world';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test html', () => {
    const val = 'hello <b>world</b>';
    const expected = 'hello &lt;b&gt;world&lt;/b&gt;';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test url', () => {
    const val = 'https://www.google.com';
    const expected = 'https://www.google.com';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test commas', () => {
    const val = 'a,b,c,   d';
    const expected = 'a,b,c,   d';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test lt', () => {
    const val = '1 < 2 = true';
    const expected = '1 &lt; 2 = true';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test symbols', () => {
    const val = '< > & \' " /';
    const expected = '&lt; &gt; &amp; &apos; &quot; /';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test javascript (which is impacted)', () => {
    const val = 'javascript:evil()';
    const expected = 'javascript:evil';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
  it('test javascript (which is impacted)', () => {
    const val = 'alert("hello")';
    const expected = 'alert&quot;hello&quot;';
    expect(com.sanitizeTagField(val)).toEqual(expected);
  });
});

describe('test sanitizeForUrl', () => {
  it('test basic', () => {
    const val = 'hello world';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test html', () => {
    const val = 'hello <b>world</b>';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test url', () => {
    const val = 'https://www.google.com';
    const expected = 'https://www.google.com/';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test commas', () => {
    const val = 'a,b,c,   d';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test lt', () => {
    const val = '1 < 2 = true';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test symbols', () => {
    const val = '< > & \' " /';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test javascript (which is impacted)', () => {
    const val = 'javascript:evil()';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
  it('test javascript (which is impacted)', () => {
    const val = 'alert("hello")';
    const expected = '';
    expect(com.sanitizeForUrl(val)).toEqual(expected);
  });
});

describe('test sanitizeLimitedHtml', () => {
  it('test basic', () => {
    const val = 'hello world';
    const expected = 'hello world';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test html', () => {
    const val = 'hello <b>world</b>';
    const expected = 'hello <b>world</b>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test html', () => {
    const val = 'hello <b>world</b>';
    const expected = 'hello <b>world</b>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test tag removal', () => {
    const val =
      '<main>Main content to drop</main>hello <b>world</b><header a="sssss" onClick="alert(1)"></header>';
    const expected = 'hello <b>world</b>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test hanging tag removal', () => {
    const val = 'hello <b>world</b></b></b>';
    const expected = 'hello <b>world</b>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test list tags', () => {
    const val = '<ul><li>hello</li><li>world</li></ul>';
    const expected = '<ul><li>hello</li><li>world</li></ul>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test broken list tags', () => {
    const val = '<ul><li>hello</li><li>world</li>';
    const expected = '<ul><li>hello</li><li>world</li></ul>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test table tags', () => {
    const val = '<table><tr><td>hello</td><td>world</td></tr></table>';
    const expected =
      '<table><tbody><tr><td>hello</td><td>world</td></tr></tbody></table>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test broken table cleanup', () => {
    const val = '<table><tr><td>hello</td><td>world</td>';
    const expected =
      '<table><tbody><tr><td>hello</td><td>world</td></tr></tbody></table>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test img tags', () => {
    const val =
      '<img src="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png"></img>';
    const expected =
      '<img src="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png" />';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test img tags height and width', () => {
    const val =
      '<img src="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png" height="100" width="100"></img>';
    const expected =
      '<img src="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png" height="100" width="100" />';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test link tags', () => {
    const val =
      '<a href="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png"></a>';
    const expected =
      '<a href="https://www.google.com/images/branding/googlelogo/1x/googlelogo_color_272x92dp.png"></a>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
  it('test safe link tags', () => {
    const val = '<a href="javascript:evil()"></a>';
    const expected = '<a href="about:invalid#zClosurez"></a>';
    expect(com.sanitizeLimitedHtml(val)).toEqual(expected);
  });
});

describe('test convert2Html', () => {
  com.setDebugLevel(com.DebugLevel.MINOR);
  it('convert no markup', () => {
    const md = 'hello world';
    const html = '<p>hello world</p>\n';
    expect(com.convert2Html(md)).toEqual(html);
  });
  it('convert bold markup', () => {
    const md = '**hello world**';
    const html = '<p><strong>hello world</strong></p>\n';
    expect(com.convert2Html(md)).toEqual(html);
  });
  it('convert link markup', () => {
    const md = '[search engine](https://google/com)';
    const html = '<p><a href="https://google/com">search engine</a></p>\n';
    expect(com.convert2Html(md)).toEqual(html);
  });
  it('convert link markup with new tab', () => {
    const md = '[search engine](https://google/com)';
    const html =
      '<p><a target="blank" rel="noopener nofollow" href="https://google/com">search engine</a></p>\n';
    expect(com.convert2Html(md, true)).toEqual(html);
  });
  it('convert list markup', () => {
    const md = `
   * list 1
   * list 2
      * list 2a
`;
    const html = `<ul>
<li>list 1</li>
<li>list 2<ul>
<li>list 2a</li>
</ul>
</li>
</ul>
`;
    expect(com.convert2Html(md)).toEqual(html);
  });
  it('convert list markup removing script', () => {
    const md = `
        <script>
        alert("hello");
        </script>
   * list 1
   * list 2
      * list 2a
`;
    const html = `<pre><code>    &lt;script&gt;
    alert("hello");
    &lt;/script&gt;
</code></pre>
<ul>
<li>list 1</li>
<li>list 2<ul>
<li>list 2a</li>
</ul>
</li>
</ul>
`;
    expect(com.convert2Html(md)).toEqual(html);
  });
  it('convert <br> markup', () => {
    const md = '[search engine](https://google/com)\nnew line';
    const html =
      '<p><a href="https://google/com">search engine</a><br />new line</p>\n';
    expect(com.convert2Html(md)).toEqual(html);
  });
  com.revertDebugLevel();
});

describe('test normalizeUrl', () => {
  it('test http', () => {
    const url = 'http://maps.google.com';
    const norm = 'maps.google.com';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test https', () => {
    const url = 'https://maps.google.com';
    const norm = 'maps.google.com';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test path', () => {
    const url = 'https://a.b.c.maps.google.com/x/y/z/';
    const norm = 'a.b.c.maps.google.com/x/y/z';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test params', () => {
    const url = 'https://a.b.c.maps.google.com?test=true&stuff=bad';
    const norm = 'a.b.c.maps.google.com';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test bald + params', () => {
    const url = 'a.b.c.maps.google.com?test=true&stuff=bad';
    const norm = 'a.b.c.maps.google.com';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test path + params', () => {
    const url = 'https://a.b.c.maps.google.com/x/y/z?test=true&stuff=bad';
    const norm = 'a.b.c.maps.google.com/x/y/z';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
  it('test 3 arg domain', () => {
    const url = 'https://test.uk.com.co';
    const norm = 'test.uk.com.co';
    expect(com.normalizeUrl(url)).toEqual(norm);
  });
});

describe('test capitalizePhrase', () => {
  it('test simple', () => {
    const str = 'hail to the king';
    const fixed = 'Hail To The King';
    expect(com.capitalizePhrase(str)).toEqual(fixed);
  });
  it('test initials', () => {
    const str = 'j.k. simmons';
    const fixed = 'J.K. Simmons';
    expect(com.capitalizePhrase(str)).toEqual(fixed);
  });
});
describe('test normalizeSchemaKey', () => {
  const key1 = 'product.brand.name=shoeb1';
  const key2 = [
    'Product.brand.name   =   shoeb1  ',
    'Product.brand.name=shoeb1',
    '    product.brand.name=shoeb1',
    ' Product.brand.name     =   shoEb1   ',
  ];
  for (let i = 0; i < key2.length; i++) {
    it(`test same result + ${key2[i]}`, () => {
      expect(com.normalizeSchemaKey(key1)).toEqual(
        com.normalizeSchemaKey(key2[i]),
      );
    });
  }
  const key3 =
    'product.brand.name=shoeb1; product.gtin=shoeb2; product.sku=1234567890';
  const clause = [
    'Product.brand.name=shoeb1',
    '   Product.gtin = SHOEb2',
    'Product.SKU= 1234567890   ',
  ];
  it('test same result for multi clauses', () => {
    let useKey = [clause[0], clause[1], clause[2]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
    useKey = [clause[0], clause[2], clause[1]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
    useKey = [clause[1], clause[0], clause[2]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
    useKey = [clause[1], clause[2], clause[0]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
    useKey = [clause[2], clause[0], clause[1]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
    useKey = [clause[2], clause[1], clause[0]].join(';');
    expect(com.normalizeSchemaKey(useKey)).toEqual(key3);
  });
});
describe('test makeToken', () => {
  it('test makeToken', () => {
    const str = 'this is a test';
    expect(com.makeToken(str)).toEqual('54b0c58c7ce9f2a8b551351102ee0938');
  });
});

describe('test tokenizeUrl', () => {
  it('test simple url', () => {
    const url = 'https://www.homedepot.com/';
    const tokens = com.tokenizeUrl(url);
    const testVals = ['www.homedepot.com', 'homedepot.com'];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
  it('test bald url', () => {
    const url = 'www.homedepot.com/';
    const tokens = com.tokenizeUrl(url);
    const testVals = ['www.homedepot.com', 'homedepot.com'];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
  it('test nested url', () => {
    const url = 'https://a.b.c.d.com/';
    const tokens = com.tokenizeUrl(url);
    const testVals = ['a.b.c.d.com', 'b.c.d.com', 'c.d.com', 'd.com'];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
  it('test param removal from url', () => {
    const url = 'https://a.b.c.d.com?a=1&b=2';
    const tokens = com.tokenizeUrl(url);
    const testVals = ['a.b.c.d.com', 'b.c.d.com', 'c.d.com', 'd.com'];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
  it('test path + param removal from url', () => {
    const url = 'https://c.d.com/x/y?a=1&b=2';
    const tokens = com.tokenizeUrl(url);
    const testVals = [
      'c.d.com/x/y',
      'd.com/x/y',
      'c.d.com/x',
      'd.com/x',
      'c.d.com',
      'd.com',
    ];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
  it('test standard url', () => {
    const url =
      'https://www.homedepot.com/p/Avanti-Frost-Free-Top-Freezer-Refrigerator-14-2-cu-ft-in-White-FF14D0W-4/329521248';
    const tokens = com.tokenizeUrl(url);
    const testVals = [
      'www.homedepot.com/p/avanti-frost-free-top-freezer-refrigerator-14-2-cu-ft-in-white-ff14d0w-4/329521248',
      'homedepot.com/p/avanti-frost-free-top-freezer-refrigerator-14-2-cu-ft-in-white-ff14d0w-4/329521248',
      'www.homedepot.com/p/avanti-frost-free-top-freezer-refrigerator-14-2-cu-ft-in-white-ff14d0w-4',
      'homedepot.com/p/avanti-frost-free-top-freezer-refrigerator-14-2-cu-ft-in-white-ff14d0w-4',
      'www.homedepot.com/p',
      'homedepot.com/p',
      'www.homedepot.com',
      'homedepot.com',
    ];
    expect(tokens.length).toEqual(testVals.length);
    for (let i = 0; i < testVals.length; i++) {
      expect(
        tokens.indexOf(com.makeToken(com.getSiteTokenPrefix() + testVals[i])),
      ).toBeGreaterThan(-1);
    }
  });
});

describe('test idOrUrl', () => {
  it('test normal sheet url', () => {
    const url =
      'https://docs.google.com/spreadsheets/d/1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU/edit?gid=133333';
    const expected = '1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU';
    expect(com.getAdvisorId(url)).toEqual(expected);
  });
  it('test bare sheet url', () => {
    const url =
      'https://docs.google.com/spreadsheets/d/1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU';
    const expected = '1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU';
    expect(com.getAdvisorId(url)).toEqual(expected);
  });
  it('test bare sheet url with param', () => {
    const url =
      'https://docs.google.com/spreadsheets/d/1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU?its=removed';
    const expected = '1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU';
    expect(com.getAdvisorId(url)).toEqual(expected);
  });
  it('test url minus protcol', () => {
    const url =
      'docs.google.com/spreadsheets/d/1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU?its=removed';
    const expected = '1nXUDLWegPr4m6WgywuDibfrZBR2wZIeDwh23GLsIjpU';
    expect(com.getAdvisorId(url)).toEqual(expected);
  });
});
describe('test getPrefix', () => {
  it('simple tests', () => {
    const tests = [
      {
        str: 'type=site',
        expected: 'type',
      },
      {
        str: 'country=us',
        expected: 'country',
      },
      {
        str: 'no prefix',
        expected: '',
      },
      {
        str: 'some=thing=extra=',
        expected: 'some',
      },
      {
        str: ' to trim =val',
        expected: 'to trim',
      },
    ];
    for (const test of tests) {
      expect(com.getPrefix(test.str)).toEqual(test.expected);
    }
  });
});

describe('test getPrefixAndTerm', () => {
  it('simple tests', () => {
    const tests = [
      {
        str: 'type=site',
        expected: 'type',
        term: 'site',
      },
      {
        str: 'country=us',
        expected: 'country',
        term: 'us',
      },
      {
        str: 'no prefix',
        expected: '',
        term: 'no prefix',
      },
      {
        str: 'some=thing=extra=',
        expected: 'some',
        term: 'thing=extra=',
      },
      {
        str: ' to trim =  val  ',
        expected: 'to trim',
        term: 'val',
      },
    ];
    for (const test of tests) {
      const [prefix, term] = com.getPrefixAndTerm(test.str);
      expect(prefix).toEqual(test.expected);
      expect(term).toEqual(test.term);
    }
  });
});
describe('test arraysEqual', () => {
  it('simple tests', () => {
    const tests = [
      {
        arr1: [],
        arr2: [],
        expected: true,
      },
      {
        arr1: [1, 2, 3],
        arr2: [1, 2, 3],
        expected: true,
      },
      {
        arr1: [1, 2, 3],
        arr2: [1, 2, 3, 4],
        expected: false,
      },
      {
        arr1: [1, 20, 3],
        arr2: [1, 20, 3],
        expected: true,
      },
      {
        // must have been sorted
        arr1: [1, 3, 20],
        arr2: [1, 20, 3],
        expected: false,
      },
    ];
    for (const test of tests) {
      expect(com.arraysEqual(test.arr1, test.arr2)).toEqual(test.expected);
    }
  });
});

describe('test mapsEqual', () => {
  it('simple tests', () => {
    const tests = [
      {
        map1: new Map<string, string>(),
        map2: new Map<string, string>(),
        expected: true,
      },
      {
        map1: new Map<string, string>([
          ['a', 'b'],
          ['c', 'd'],
        ]),
        map2: new Map<string, string>([
          ['a', 'b'],
          ['c', 'd'],
        ]),
        expected: true,
      },
      {
        map1: new Map<string, string>([
          ['a', 'b'],
          ['c', 'd'],
        ]),
        map2: new Map<string, string>([
          ['a', 'b'],
          ['c', 'd'],
          ['e', 'f'],
        ]),
        expected: false,
      },
      {
        map1: new Map<string, string>([
          ['a', 'b'],
          ['c', 'd'],
        ]),
        map2: new Map<string, string>([
          ['a', 'b'],
          ['c', 'g'],
        ]),
        expected: false,
      },
    ];
    for (const test of tests) {
      expect(com.mapsEqual(test.map1, test.map2)).toEqual(test.expected);
    }
  });
});

describe('test parseDate', () => {
  it('simple tests', () => {
    const tests = [
      {
        str: '2024-06-01',
        expected: 1717200000000,
      },
      {
        // broken date, seconds greater than 60
        str: '2020-03-01T12:00:68',
        expected: 0,
      },
      {
        str: '2005-07-08T00:00:00',
        expected: 1120780800000,
      },
      {
        str: '2005-07-08T00:00:00-05:00',
        expected: 1120798800000,
      },
      {
        str: 'today',
        expected: 0,
      },
      {
        str: 'april',
        expected: 0,
      },
    ];
    for (const test of tests) {
      com.log(
        `test parseDate: ${test.str} => ${com.parseDate(test.str)}, expected: ${test.expected}`,
        com.DebugLevel.INFO,
      );
      expect(com.parseDate(test.str)).toEqual(test.expected);
    }
  });
  it('undefined tests', () => {
    const x = undefined;
    expect(com.parseDate(x)).toEqual(0);
  });
});

describe('test copyUpTo', () => {
  it('simple tests', () => {
    const tests = [
      {
        maxLen: 11,
        str: 'fine string',
        expected: 'fine string',
      },
      {
        maxLen: 5,
        str: 'fine string',
        expected: 'fine',
      },
      {
        maxLen: 50,
        str: 'trailing string with spaces   ',
        expected: 'trailing string with spaces',
      },
      {
        maxLen: 50,
        str: undefined,
        expected: '',
      },
      {
        maxLen: 50,
        str: '<b>bold</b>',
        expected: '<b>bold</b>',
      },
    ];
    for (const test of tests) {
      com.log(
        `test copyUpTo({JSON.stringify(test.str}, test.maxLen) => ${com.copyUpTo(test.str, test.maxLen)}, expected: ${test.expected}`,
        com.DebugLevel.INFO,
      );
      expect(com.copyUpTo(test.str, test.maxLen)).toEqual(test.expected);
    }
  });
});

describe('test copyUpToArr', () => {
  it('simple tests', () => {
    const tests = [
      {
        maxLen: 11,
        maxArrLen: 100,
        arr: ['fine string', 'another fine string'],
        expected: ['fine string', 'another fin'],
      },
      {
        maxLen: 5,
        maxArrLen: 100,
        arr: ['fine string', 'another fine string'],
        expected: ['fine', 'anoth'],
      },
      {
        maxLen: 50,
        maxArrLen: 100,
        arr: ['trailing string with spaces   ', 'another fine string'],
        expected: ['trailing string with spaces', 'another fine string'],
      },
      {
        maxLen: 50,
        maxArrLen: 100,
        arr: undefined,
        expected: [],
      },
      {
        maxLen: 50,
        maxArrLen: 3,
        arr: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
        expected: ['a', 'b', 'c'],
      },
    ];
    for (const test of tests) {
      com.log(
        `test copyUpToArr({JSON.stringify(test.arr)}, ${test.maxLen}, ${test.maxArrLen}) => ${JSON.stringify(com.copyUpToArr(test.arr, test.maxLen, test.maxArrLen))}, expected: ${JSON.stringify(test.expected)}`,
        com.DebugLevel.INFO,
      );
      expect(com.copyUpToArr(test.arr, test.maxLen, test.maxArrLen)).toEqual(
        test.expected,
      );
    }
  });
});

describe('test copyNum', () => {
  it('simple tests', () => {
    const tests = [
      {
        num: 123,
        def: 0,
        expected: 123,
      },
      {
        num: 123,
        def: 456,
        expected: 123,
      },
      {
        num: undefined,
        def: 456,
        expected: 456,
      },
    ];
    for (const test of tests) {
      com.log(
        `test copyNum(${test.num}, ${test.def}) => ${com.copyNum(test.num, test.def)}, expected: ${test.expected}`,
        com.DebugLevel.INFO,
      );
      expect(com.copyNum(test.num, test.def)).toEqual(test.expected);
    }
  });
});

describe('test copyBool', () => {
  it('simple tests', () => {
    const tests = [
      {
        bool: true,
        def: false,
        expected: true,
      },
      {
        bool: false,
        def: true,
        expected: false,
      },
      {
        bool: undefined,
        def: true,
        expected: true,
      },
    ];
    for (const test of tests) {
      com.log(
        `test copyBool(${test.bool}, ${test.def}) => ${com.copyBool(test.bool, test.def)}, expected: ${test.expected}`,
        com.DebugLevel.INFO,
      );
      expect(com.copyBool(test.bool, test.def)).toEqual(test.expected);
    }
  });
});

describe('test sortedInsert', () => {
  it('simple tests', () => {
    const tests = [
      {
        arr: [],
        val: 1,
        expected: [1],
      },
      {
        arr: [1, 2, 3],
        val: 1,
        expected: [1, 2, 3],
      },
      {
        arr: [1, 2, 3],
        val: 4,
        expected: [1, 2, 3, 4],
      },
      {
        arr: [1, 2, 3],
        val: 2,
        expected: [1, 2, 3],
      },
    ];
    for (const test of tests) {
      com.log(
        `test sortedInsert(${JSON.stringify(test.arr)}, ${test.val}) => ${JSON.stringify(
          com.sortedInsert(test.arr, test.val),
        )}, expected: ${JSON.stringify(test.expected)}`,
        com.DebugLevel.INFO,
      );
      expect(com.sortedInsert(test.arr, test.val)).toEqual(test.expected);
    }
  });
});
