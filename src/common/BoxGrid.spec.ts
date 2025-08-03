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
import {Box, BoxGrid, ConsistentRandom} from './BoxGrid';
import {DebugLevel, log} from './Common';

interface BoxTest {
  box: Box;
  intersects: boolean;
}

describe('Box tests', () => {
  it('test Box height and width and self intersection', () => {
    const box1 = new Box(10, 11, 8, 15);
    expect(box1.width).toBe(8);
    expect(box1.height).toBe(15);
    expect(box1.x).toBe(10);
    expect(box1.y).toBe(11);
    expect(box1.intersects(box1)).toBe(true);
  });
  it('test makeBox height and width and self intersection', () => {
    const box1 = Box.makeBox(10, 12, 8, 15);
    expect(box1.width).toBe(8 * BoxGrid.FONT_WIDTH_RATIO * 15);
    expect(box1.height).toBe(15 * BoxGrid.FONT_HEIGHT_RATIO);
    expect(box1.x).toBe(10);
    expect(box1.y).toBe(12);
    expect(box1.intersects(box1)).toBe(true);
  });
  it('test Box for negative values', () => {
    const box1 = new Box(10, 11, -8, -15);
    expect(box1.width).toBe(0);
    expect(box1.height).toBe(0);
    expect(box1.x).toBe(10);
    expect(box1.y).toBe(11);
    expect(box1.intersects(box1)).toBe(true);
  });
  it('test other intersections', () => {
    const boxTest: BoxTest[] = [
      {
        box: new Box(10, 10, 10, 10),
        intersects: true,
      },
      {
        box: new Box(20, 10, 10, 10),
        intersects: true,
      },
      {
        box: new Box(20 + Box.PADDING, 10, 10, 10),
        intersects: false,
      },
      {
        box: new Box(0, 10, 10, 10),
        intersects: true,
      },
      {
        box: new Box(0 - Box.PADDING, 10, 10, 10),
        intersects: false,
      },
      {
        box: new Box(10, 20, 10, 10),
        intersects: true,
      },
      {
        box: new Box(10, 20 + Box.PADDING, 10, 10),
        intersects: false,
      },
      {
        box: new Box(10, 0, 10, 10),
        intersects: true,
      },
      {
        box: new Box(10, 0 - Box.PADDING, 10, 10),
        intersects: false,
      },
      {
        box: new Box(0, 0, 10, 10),
        intersects: true,
      },
      {
        box: new Box(0, 0 - Box.PADDING, 10, 10),
        intersects: false,
      },
      {
        box: new Box(0 - Box.PADDING, 0, 10, 10),
        intersects: false,
      },
    ];
    const box1 = new Box(10, 10, 10, 10);
    for (const test of boxTest) {
      log(
        `testing box: ${JSON.stringify(test.box)} expected: ${test.intersects} found: ${box1.intersects(test.box)}`,
        DebugLevel.INFO,
      );
      expect(box1.intersects(test.box)).toBe(test.intersects);
    }
  });
  it('test Box does not intersect with pushed self ', () => {
    const consistentRandom = new ConsistentRandom();
    for (let i = 0; i < 1000; i++) {
      const box = new Box(
        Math.floor(10 * Math.random()),
        Math.floor(10 * Math.random()),
        Math.floor(10 * Math.random()),
        Math.floor(10 * Math.random()),
      );
      const box2 = new Box(box.x, box.y, box.width, box.height);
      box.pushBox(box2, consistentRandom);
      if (box2.intersects(box)) {
        log(
          `testing box: ${JSON.stringify(box)} pushed box: ${JSON.stringify(box2)} expected: false found: ${box2.intersects(box)}`,
          DebugLevel.INFO,
        );
      }
      expect(box2.intersects(box)).toBe(false);
    }
  });
});

describe('BoxGrid tests', () => {
  it('can always insert a smaller box in an empty grid', () => {
    const delta = 100;
    for (let i = 0; i < 100; i++) {
      const grid = new BoxGrid(delta, delta, 10, delta);
      const box = new Box(
        Math.floor(delta * Math.random()),
        Math.floor(delta * Math.random()),
        Math.floor(delta * Math.random()),
        Math.floor(delta * Math.random()),
      );
      const box2 = grid.insert(box);
      expect(box2).not.toBe(null);
      // shifted, but will be the same size
      expect(box2?.width ?? 0).toBe(box.width);
      expect(box2?.height ?? 0).toBe(box.height);
    }
  });
  it('cannot insert a box too big for grid', () => {
    const grid = new BoxGrid(100, 100, 10, 100);
    const box = new Box(10, 10, 120, 100);
    expect(grid.insert(box)).toBe(null);
  });
  it('boxes inserted into grid are not overlapping', () => {
    // not trying too hard to insert these
    const MAX_STEPS = 10;
    for (let i = 0; i < 100; i++) {
      log(`running test overlap test ${i}`, DebugLevel.INFO);
      const grid = new BoxGrid(100, 100, 10, 100, MAX_STEPS);
      const boxes: Box[] = [];
      for (let j = 0; j < 100; j++) {
        const box = new Box(
          Math.floor(10 * Math.random()),
          Math.floor(10 * Math.random()),
          Math.floor(10 * Math.random()),
          Math.floor(10 * Math.random()),
        );
        const box2 = grid.insert(box);
        if (box2) {
          boxes.push(box2);
        } else {
          // inserted all we could
          break;
        }
      }
      for (const box of boxes) {
        for (const box2 of boxes) {
          if (box !== box2) {
            if (box.intersects(box2)) {
              log(
                `Error: testing box: ${JSON.stringify(box)} intersects box: ${JSON.stringify(box2)} expected: false found: ${box.intersects(box2)}`,
                DebugLevel.INFO,
              );
            }
            expect(box.intersects(box2)).toBe(false);
          }
        }
      }
    }
  });
});

// insert a bunch of random boxes into the grid
// offsetSteps moves the consistent hash so that we get a different instance
// to compare
function packedBoxes(offsetSteps: number) {
  const MAX_STEPS = 100;
  const delta = 300;
  const grid = new BoxGrid(delta, delta, 10, delta, MAX_STEPS);
  const rand = new ConsistentRandom();
  for (let i = 0; i < offsetSteps; i++) {
    rand.next();
  }
  const boxes: Box[] = [];
  for (let i = 0; i < 100; i++) {
    const box = new Box(
      Math.floor(100 * rand.next()),
      Math.floor(100 * rand.next()),
      Math.floor(100 * rand.next()),
      Math.floor(100 * rand.next()),
    );
    const box2 = grid.insert(box);
    if (box2) {
      boxes.push(box2);
    } else {
      // inserted all we could
      break;
    }
  }
  return boxes;
}

describe('ConsistentRandom tests', () => {
  it('random sequence repeats if reset', () => {
    const random = new ConsistentRandom();
    const sequence1: number[] = [];
    for (let i = 0; i < 100; i++) {
      const next = random.next();
      log(`next: ${next}`, DebugLevel.INFO);
      sequence1.push(next);
    }
    random.reset();
    const sequence2: number[] = [];
    for (let i = 0; i < 100; i++) {
      sequence2.push(random.next());
    }
    expect(sequence1).toEqual(sequence2);
  });
  it('box grid is packed consistently', () => {
    for (let i = 0; i < 10; i++) {
      const boxes = packedBoxes(i * 100);
      const boxes2 = packedBoxes(i * 100);
      expect(boxes).toEqual(boxes2);
    }
  });
});
