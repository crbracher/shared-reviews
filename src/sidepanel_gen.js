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
 * this script duplicates the index.html file as sidepanel.html with the
 * value of sidePanel switched from false to true.
 * Without the sidePanel file, users won't e able to leverage the
 * sidepanel option.
 * NEED to build with: "npm run build" rather than "ng build"
 */

const fs = require('fs');

console.log("in sidepanel_gen.js");

/**
 * Copies a file and replaces a specific token within its content.
 *
 * @param {string} sourcePath - The path to the source file.
 * @param {string} destinationPath - The path for the new copied file.
 * @param {string} tokenToReplace - The token (string) to be replaced.
 * @param {string} replacementValue - The value (string) to replace the token with.
 */
function copyAndReplaceToken(sourcePath, destinationPath, tokenToReplace, replacementValue) {
  fs.readFile(sourcePath, 'utf8', (err, data) => {
    if (err) {
      console.error(`Error reading source file: ${err}`);
      return;
    }

    const modifiedContent = data.replace(new RegExp(tokenToReplace, 'g'), replacementValue);

    fs.writeFile(destinationPath, modifiedContent, 'utf8', (err) => {
      if (err) {
        console.error(`Error writing to destination file: ${err}`);
        return;
      }
      console.log(`File copied and token replaced successfully from ${sourcePath} to ${destinationPath}`);
    });
  });
}

// Example usage:
const sourceFile = 'dist/shared-reviews/index.html';
const outputFile = 'dist/shared-reviews/sidepanel.html';
const token = 'sidepanel=\"false\"';
const value = 'sidepanel=\"true\"';

copyAndReplaceToken(sourceFile, outputFile, token, value);
