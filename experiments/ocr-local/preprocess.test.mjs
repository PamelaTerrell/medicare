import assert from "node:assert/strict";
import { test } from "node:test";
import { cropRectangle, preprocessImage, readingRegions } from "./preprocess.mjs";

test("OCR crops and column regions stay within odd and one-pixel dimensions", () => {
  assert.deepEqual(readingRegions(1, 1, "center", true), [{ left: 0, top: 0, width: 1, height: 1 }]);
  assert.deepEqual(readingRegions(9, 5, "bottom", true), [
    { left: 0, top: 2, width: 4, height: 3 },
    { left: 4, top: 2, width: 5, height: 3 },
  ]);
  for (const region of ["full", "center", "top", "bottom", "left", "right", "constructor"]) {
    const { left, top, width, height } = cropRectangle(19, 5, region);
    assert.ok(left >= 0 && top >= 0 && left + width <= 19 && top + height <= 5);
  }
});

test("contrast preserves plain images and increases the difference between pale ink and paper", () => {
  const data = new Uint8ClampedArray([172, 172, 172, 255, 222, 222, 222, 255]);
  preprocessImage({ data, width: 2, height: 1 }, "original");
  assert.deepEqual([...data], [172, 172, 172, 255, 222, 222, 222, 255]);
  preprocessImage({ data, width: 2, height: 1 }, "contrast");
  assert.ok(data[4] - data[0] > 50);
  assert.equal(data[3], 255);
  assert.equal(data[7], 255);
  const plain = new Uint8ClampedArray([172, 172, 172, 255, 172, 172, 172, 255]);
  preprocessImage({ data: plain, width: 2, height: 1 }, "contrast");
  assert.deepEqual([...plain], [172, 172, 172, 255, 172, 172, 172, 255]);
});

test("uneven light adjustment reduces broad background brightness differences", () => {
  const width = 64;
  const height = 8;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let index = 0; index < width * height; index++) {
    const value = 50 + 3 * (index % width);
    data.set([value, value, value, 255], index * 4);
  }
  preprocessImage({ data, width, height }, "lighting");
  const originalRange = 3 * (width - 1);
  assert.ok(Math.abs(data[0] - data[(width - 1) * 4]) < originalRange / 4);
});
