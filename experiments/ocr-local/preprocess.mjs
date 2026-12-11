const regions = new Map([
  ["full", [0, 0, 1, 1]],
  ["center", [0.1, 0.1, 0.9, 0.9]],
  ["top", [0, 0, 1, 0.5]],
  ["bottom", [0, 0.5, 1, 1]],
  ["left", [0, 0, 0.5, 1]],
  ["right", [0.5, 0, 1, 1]],
]);

export function cropRectangle(width, height, region) {
  const [left, top, right, bottom] = regions.get(region) ?? regions.get("full");
  const x = Math.floor(left * width);
  const y = Math.floor(top * height);
  return { left: x, top: y, width: Math.max(1, Math.floor(right * width) - x), height: Math.max(1, Math.floor(bottom * height) - y) };
}

export function readingRegions(width, height, region, columns) {
  const selected = cropRectangle(width, height, region);
  if (!columns || selected.width < 2) return [selected];
  const half = Math.floor(selected.width / 2);
  return [
    { ...selected, width: half },
    { ...selected, left: selected.left + half, width: selected.width - half },
  ];
}

function luminance(data, offset) {
  return (54 * data[offset] + 183 * data[offset + 1] + 19 * data[offset + 2]) >> 8;
}

function contrast(data) {
  const histogram = new Uint32Array(256);
  const pixels = data.length / 4;
  for (let offset = 0; offset < data.length; offset += 4) histogram[luminance(data, offset)]++;
  function quantile(target) {
    let sum = 0;
    return histogram.findIndex((count) => (sum += count) > target);
  }
  const dark = quantile(pixels * 0.015);
  const light = quantile(pixels * 0.985);
  if (light <= dark) return;
  const gain = Math.min(3, 230 / Math.max(1, light - dark));
  for (let offset = 0; offset < data.length; offset += 4) {
    const value = 245 + (luminance(data, offset) - light) * gain;
    data[offset] = data[offset + 1] = data[offset + 2] = value;
  }
}

function correctLighting(data, width, height) {
  // Estimate broad light falloff from bright pixels in a small grid, with no extra full-size copy.
  const columns = Math.min(16, width);
  const rows = Math.min(16, height);
  const tileWidth = width / columns;
  const tileHeight = height / rows;
  const light = new Uint8Array(columns * rows);
  const sampleX = tileWidth >= 2 ? 2 : 1;
  const sampleY = tileHeight >= 2 ? 2 : 1;
  for (let y = 0; y < height; y += sampleY) {
    for (let x = 0; x < width; x += sampleX) {
      const tile = Math.floor(y / tileHeight) * columns + Math.floor(x / tileWidth);
      light[tile] = Math.max(light[tile], luminance(data, (y * width + x) * 4));
    }
  }
  for (let y = 0; y < height; y++) {
    const row = Math.max(0, Math.min(rows - 1, (y + 0.5) / tileHeight - 0.5));
    const top = Math.floor(row);
    const bottom = Math.min(top + 1, rows - 1);
    for (let x = 0; x < width; x++) {
      const column = Math.max(0, Math.min(columns - 1, (x + 0.5) / tileWidth - 0.5));
      const left = Math.floor(column);
      const right = Math.min(left + 1, columns - 1);
      const topLight = light[top * columns + left] * (1 - column + left) + light[top * columns + right] * (column - left);
      const bottomLight = light[bottom * columns + left] * (1 - column + left) + light[bottom * columns + right] * (column - left);
      const background = topLight * (1 - row + top) + bottomLight * (row - top);
      const offset = (y * width + x) * 4;
      const value = 245 - Math.max(0, background - luminance(data, offset)) * Math.min(4, 240 / Math.max(24, background));
      data[offset] = data[offset + 1] = data[offset + 2] = value;
    }
  }
}

export function preprocessImage({ data, width, height }, enhancement) {
  if (enhancement === "contrast") contrast(data);
  if (enhancement === "lighting") correctLighting(data, width, height);
}
