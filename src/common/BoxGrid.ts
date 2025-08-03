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
 * @fileoverview Mechanism to place boxes in a grid with no overlap. Used to
 * place terms in a WordCloud.
 */

import {DebugLevel, log} from './Common';

enum Direction {
  LEFT = 0,
  RIGHT,
  UP,
  DOWN,
}

/** a box with width and height that can be checked for intersection with other
 * boxes. The box is padded to account for font ratio differences. The box can
 * be pushed to the left, right, up or down to avoid intersection with other
 * boxes. The box is modeled around capturing the area around a word at a
 * given font size.
 */
export class Box {
  // padding around the box to account for font ratio differences
  static PADDING = 2;

  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {
    // no negative values for these
    this.width = Math.max(this.width, 0);
    this.height = Math.max(this.height, 0);
  }

  // use this to make a box that sized by the font size and length of the text
  static makeBox(x: number, y: number, length: number, fontSize: number) {
    const width = length * fontSize * BoxGrid.FONT_WIDTH_RATIO;
    const height = fontSize * BoxGrid.FONT_HEIGHT_RATIO;
    return new Box(x, y, width, height);
  }

  intersects(boxIn: Box) {
    // compare with padded box (font ratios not perfect)
    const box = new Box(
      boxIn.x - Box.PADDING,
      boxIn.y - Box.PADDING,
      boxIn.width + 2 * Box.PADDING,
      boxIn.height + 2 * Box.PADDING,
    );
    return (
      this.x < box.x + box.width &&
      this.x + this.width > box.x &&
      this.y < box.y + box.height &&
      this.y + this.height > box.y
    );
  }
  pushBox(box: Box, consistentRandom: ConsistentRandom) {
    const extra = Box.PADDING + 1;
    const push = Math.floor(consistentRandom.next() * 4);
    switch (push) {
      case Direction.LEFT:
        box.x = this.x - box.width - extra;
        break;
      case Direction.RIGHT:
        box.x = this.x + this.width + extra;
        break;
      case Direction.DOWN:
        box.y = this.y - box.height - extra;
        break;
      case Direction.UP:
        box.y = this.y + this.height + extra;
        break;
      default:
        break;
    }
    log(`pushed box: ${box.x},${box.y}`, DebugLevel.DEEP);
  }
}
interface BoxList {
  boxes: Box[];
  height: number;
}
/** a grid of boxes that can be used to place boxes with no overlap. */
export class BoxGrid {
  private readonly boxLists: BoxList[] = [];
  private readonly ydelta: number;
  private readonly consistentRandom = new ConsistentRandom();

  // reset these if your font ratios are different
  static FONT_WIDTH_RATIO = 0.6;
  static FONT_HEIGHT_RATIO = 23 / 20;

  // ygridCount is the number of rows in the grid (to limit how many boxes we compare)
  // maxEntryHeight is the maximum height of an entry in the grid.
  // maxSteps is the maximum number of steps to try to find a place for a box.
  constructor(
    public width: number,
    public height: number,
    public ygridCount: number,
    public maxEntryHeight: number, // doesn't include padding
    readonly maxSteps = 100,
  ) {
    this.ydelta = this.height / this.ygridCount;
    for (let j = 0; j < this.ygridCount; j++) {
      this.boxLists.push({
        boxes: [],
        height: this.ydelta * j,
      });
    }
  }
  // make certain the box is still on the overall grid
  adjust(box: Box) {
    if (box.x < 0) {
      box.x = 0;
    }
    if (box.y < 0) {
      box.y = 0;
    }
    if (box.x + box.width > this.width) {
      box.x = this.width - box.width;
    }
    if (box.y + box.height > this.height) {
      box.y = this.height - box.height;
    }
  }
  // can use makeBox (with font size and length) or Box constructor to make the box
  insert(box: Box): Box | null {
    if (box.width > this.width || box.height > this.height) {
      return null;
    }
    let steps = 0;
    let wasPushed = false;
    while (steps++ < this.maxSteps) {
      const ygrid = Math.min(
        this.ygridCount - 1,
        Math.floor((box.y + box.height + Box.PADDING) / this.ydelta),
      );
      // look out for tall entriers from lower ygrids
      const ygridLow = Math.max(
        0,
        Math.floor((box.y - this.maxEntryHeight - Box.PADDING) / this.ydelta),
      );
      // look out for tall entries from higher ygrids
      const ygridHigh = Math.min(
        this.ygridCount - 1,
        Math.floor(
          (box.y + box.height + Box.PADDING + this.maxEntryHeight) /
            this.ydelta,
        ),
      );
      const boxes: Box[] = [];
      boxes.push(...this.boxLists[ygridLow].boxes);
      for (let j = ygridLow; j <= ygridHigh; j++) {
        boxes.push(...this.boxLists[j].boxes);
      }
      wasPushed = false;
      for (const boxIn of boxes) {
        if (box.intersects(boxIn)) {
          boxIn.pushBox(box, this.consistentRandom);
          this.adjust(box);
          wasPushed = true;
        }
      }
      if (!wasPushed) {
        this.boxLists[ygrid].boxes.push(box);
        // very noisy
        // log(`insert: ${JSON.stringify(box)} succeeded after ${steps} steps, tested against ${boxes.length} boxes including ${JSON.stringify(boxes)} in ygrid: ${ygrid} - height: ${this.boxLists[ygrid].height} and between ygridLow: ${ygridLow} at height ${this.boxLists[ygridLow].height} and ygridHigh: ${ygridHigh} at height ${this.boxLists[ygridHigh].height}`, DebugLevel.DETAIL);
        break;
      }
      // if we are in some bad spot, move to a random location
      const BAD_SPOT_STEPS = 6;
      if ((steps + 1) % BAD_SPOT_STEPS === 0) {
        box.x = Math.floor(this.consistentRandom.next() * this.width);
        box.y = Math.floor(this.consistentRandom.next() * this.height);
        log(
          `moving to random location: ${JSON.stringify(box)}`,
          DebugLevel.DEEP,
        );
        this.adjust(box);
      }
    }
    // needed a clean last round with no pushing to be properly inserted
    if (wasPushed) {
      log(
        `insert: ${JSON.stringify(box)} failed to find a place`,
        DebugLevel.MINOR,
      );
      return null;
    }
    log(
      `insert: ${JSON.stringify(box)} succeeded after ${steps} steps`,
      DebugLevel.DETAIL,
    );
    return box;
  }
}

/** for consistent random number selection to ensure the word cloud is the same
 * each time
 */
export class ConsistentRandom {
  private static readonly SEED = 130001;
  private seed: number;

  constructor() {
    this.seed = ConsistentRandom.SEED;
  }

  reset() {
    this.seed = ConsistentRandom.SEED;
  }

  next(): number {
    // A simple linear congruential generator (LCG)
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }
}
