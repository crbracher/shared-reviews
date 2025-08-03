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
 * @fileoverview constants that are shared with the external processes (say
 * AppScripts for example). Used for checking advisor data input as it comes
 * in.
 */

/**
 * Max allowed length for your given display name
 */
export const MAX_DISPLAY_NAME_LEN = 50; // max allowed length for your given display name
/**
 * Max allowed length for your given URL
 */
export const MAX_URL_LEN = 200; // max allowed lengths for URLs

/**
 * Max allowed length for icon setting
 */
export const MAX_ICON_SETTING_LEN = 35; // standard icon lengths

/**
 * Max allowed length for custom string in displayed icons
 */
export const MAX_CUSTOM_STR_LEN = 5; // for custom string in displayed icons

/**
 * Max allowed length for review title
 */
export const MAX_REVIEW_TITLE_LEN = 60; // max len for review title

/**
 * Max allowed length for short text
 */
export const MAX_SHORT_TEXT = 35; // short text entry

/**
 * Max allowed length for mini text
 */
export const MAX_MINI_TEXT = 10; // very short text entry

/**
 * Max allowed length for text
 */
export const MAX_TEXT_LEN = 250; // limit on standard text blocks

/**
 * Max allowed length for long text
 */
export const MAX_LONG_TEXT_LEN = 1500; // limit on large text blocks
