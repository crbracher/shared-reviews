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
 * @fileoverview controls what system this extension/app works with
 */

import {ChromeSystem} from './ChromeSystem';
import {System} from './System';
import {SystemTest} from './SystemTest';

// main system for this extension. Can be set to match chrome, firefox, safari,
// etc
let useSystem: System = new ChromeSystem();

enum SystemType {
  CHROME_SYS,
  TEST_SYS,
}

/** sets the type of system being used */
export function setSystem(sys: SystemType) {
  switch (sys) {
    case SystemType.CHROME_SYS:
      useSystem = new ChromeSystem();
      break;
    case SystemType.TEST_SYS:
      useSystem = new SystemTest();
      break;
    default:
      useSystem = new ChromeSystem();
      break;
  }
}

/** gets the type of system being used */
export function getSystem(): System {
  return useSystem;
}
