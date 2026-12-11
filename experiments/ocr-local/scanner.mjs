import { reviewMessage } from "/analysis.mjs";
import { preprocessImage, readingRegions } from "./preprocess.mjs";

const fileInput = document.querySelector("#document");
const rotationInput = document.querySelector("#rotation");
const enhancementInput = document.querySelector("#enhancement");
const regionInput = document.querySelector("#region");
const columnsInput = document.querySelector("#columns");
const transcript = document.querySelector("#transcript");
const status = document.querySelector("#status");
const scan = document.querySelector("#scan");
const findings = document.querySelector("#findings");
let run = null;

transcript.addEventListener("input", () => findings.replaceChildren());
document.querySelector("#assess").addEventListener("click", () => {
  const text = transcript.value.trim();
  const results = text && reviewMessage(text);
  findings.replaceChildren();
  if (!results || !results.length) {
    findings.textContent = text
      ? "No matching pattern was found. Verify the offer independently before acting."
      : "Read an image or type wording to assess.";
  } else {
    for (const result of results) {
      const item = document.createElement("article");
      const title = document.createElement("h3");
      const guidance = document.createElement("p");
      title.textContent = result.title;
      guidance.textContent = result.guidance;
      item.append(title, guidance);
      if (result.source) {
        const source = document.createElement("a");
        source.href = result.source.href;
        source.textContent = result.source.label;
        item.append(source);
      }
      findings.append(item);
    }
  }
  document.querySelector("#findings-title").focus();
});

// Verify the signature and dimensions before browser decoding. This limited JPEG parser
// accepts standard 8-bit baseline and progressive camera/screenshot fixtures.
function dimensions(buffer) {
  const data = new DataView(buffer);
  if (data.byteLength < 24) return null;
  if (data.getUint32(0) === 0x89504e47 && data.getUint32(4) === 0x0d0a1a0a &&
    data.getUint32(8) === 13 && data.getUint32(12) === 0x49484452) {
    return { width: data.getUint32(16), height: data.getUint32(20), kind: "image/png" };
  }
  if (data.getUint16(0) !== 0xffd8) return null;
  for (let offset = 2; offset + 8 < data.byteLength;) {
    if (data.getUint8(offset++) !== 0xff) return null;
    while (offset < data.byteLength && data.getUint8(offset) === 0xff) offset++;
    if (offset + 7 >= data.byteLength) return null;
    const marker = data.getUint8(offset++);
    const length = data.getUint16(offset);
    if (length < 2 || offset + length > data.byteLength) return null;
    if ((marker === 0xc0 || marker === 0xc2) && length >= 8 && data.getUint8(offset + 2) === 8) {
      return { width: data.getUint16(offset + 5), height: data.getUint16(offset + 3), kind: "image/jpeg" };
    }
    offset += length;
  }
  return null;
}

function clear() {
  const previous = run;
  run = null;
  void previous?.worker?.terminate();
  fileInput.value = "";
  transcript.value = "";
  findings.replaceChildren();
  resetAdjustments();
  scan.disabled = false;
  status.textContent = "Image and wording cleared.";
  fileInput.focus();
}

function resetAdjustments() {
  rotationInput.value = "0";
  enhancementInput.value = "original";
  regionInput.value = "full";
  columnsInput.checked = false;
}

document.querySelector("#reset-adjustments").addEventListener("click", resetAdjustments);
document.querySelector("#clear").addEventListener("click", clear);
scan.addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file || file.size > 5_000_000) {
    status.textContent = "Choose a JPEG or PNG smaller than 5 MB.";
    return;
  }
  scan.disabled = true;
  status.textContent = "Reading image on this device…";
  const angle = Number(rotationInput.value);
  const enhancement = enhancementInput.value;
  const region = regionInput.value;
  const columns = columnsInput.checked;
  const request = {};
  run = request;
  let bitmap;
  let canvas;
  try {
    const buffer = await file.arrayBuffer();
    const image = dimensions(buffer);
    if (!image || !image.width || !image.height || image.width * image.height > 4_000_000 ||
      image.width > 4096 || image.height > 4096) throw Error("image");
    if (run !== request) return;
    bitmap = await createImageBitmap(new Blob([buffer], { type: image.kind }));
    canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = angle % 180 ? [bitmap.height, bitmap.width] : [bitmap.width, bitmap.height];
    const context = canvas.getContext("2d");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(angle * Math.PI / 180);
    context.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    bitmap.close();
    bitmap = null;
    const processingStart = performance.now();
    if (enhancement !== "original") {
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      preprocessImage(imageData, enhancement);
      context.putImageData(imageData, 0, 0);
    }
    performance.clearMeasures("ocr-preprocessing");
    performance.measure("ocr-preprocessing", { start: processingStart });
    if (run !== request) return;
    request.worker = await window.Tesseract.createWorker("eng", 1, {
      workerPath: "/vendor/worker.min.js",
      corePath: "/core",
      langPath: "/language",
      workerBlobURL: false,
      cacheMethod: "none",
    });
    if (run !== request) return;
    const regions = readingRegions(canvas.width, canvas.height, region, columns);
    const paragraphs = [];
    for (const rectangle of regions) {
      const { data } = await request.worker.recognize(canvas, { rectangle });
      if (run !== request) return;
      paragraphs.push(data.text.trim());
    }
    transcript.value = paragraphs.filter(Boolean).join("\n\n").slice(0, 6000);
    findings.replaceChildren();
    status.textContent = transcript.value
      ? "Wording ready. Review the result before using it."
      : "No wording found. Try a clearer image or type it directly.";
    transcript.focus();
  } catch (error) {
    if (run !== request) return;
    status.textContent = error.message === "image"
      ? "Choose a supported JPEG or PNG within the stated size limits."
      : "The image could not be read. Try a clearer image or type the wording directly.";
  } finally {
    bitmap?.close();
    if (canvas) canvas.width = 0;
    if (request.worker) await request.worker.terminate();
    if (run === request) {
      run = null;
      scan.disabled = false;
    }
  }
});
