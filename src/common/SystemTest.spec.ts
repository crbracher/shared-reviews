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
 * @fileoverview tests for SystemTester
 */

import { TestBed } from '@angular/core/testing';

import {SystemTest} from './SystemTest';

describe('test storage', () => {
  const sys = new SystemTest();

  const key = 'key1';
  const val = 'val1';
  const local = true;

  it('test store', async () => {
    const called = await sys.store(key, val, local);
    expect(called.stored).toEqual(true);
    expect(called.error).toEqual('');

    const fetched = await sys.fetch(key, local);
    expect(String(fetched.value)).toEqual(val);
    expect(fetched.error).toEqual('');

    const dropped = await sys.drop(key, local);
    expect(dropped.error).toEqual('');

    // should be null when we fetch after dropping it
    const refetched = await sys.fetch(key, local);
    expect(refetched.value).toEqual(null);
    expect(refetched.error).toEqual('');
    console.log('tested refetched');
  });
});
