# Private advertisement scanning lab

Run from the repository root. Install the pinned open-source tools into an isolated temporary directory. They are outside the website's dependency graph and build output.

```sh
ocr_lab="$(mktemp -d)"
npm install --prefix "$ocr_lab" --ignore-scripts --no-audit --save-exact \
  tesseract.js@6.0.1 tesseract.js-core@6.0.0 @tesseract.js-data/eng@1.0.0
OCR_DEPENDENCIES="$ocr_lab/node_modules" node experiments/ocr-local/serve.mjs
```

Open `http://127.0.0.1:4174/`. Choose a PNG or JPEG, correct its orientation if necessary, and edit the transcript. Select **Assess reviewed wording** to apply the local checker. Clear the image, wording, and findings when finished. The scanner accepts only raster input with bounded bytes and dimensions. It sends no image or transcript to the loopback server. All engine downloads are fixed, local files. There is no CDN fallback or persistent OCR cache.

For reproducible measurements, stop the interactive server and run `OCR_DEPENDENCIES="$ocr_lab/node_modules" node experiments/ocr-local/measure.mjs`. Set `OCR_ARTIFACTS` to choose the output folder or `AXE_PATH` to supply a local axe-core script. The test generates eight clearly fictional advertisements and reports character edits, word edits, detection changes, timing, and memory proxies. The desktop and 6× CPU-throttled Chrome runs are controlled lab measurements.

The Tesseract.js code uses Apache-2.0. Use the pinned package notices and the upstream Apache-2.0 terms for the engine and language data when preparing any redistribution. A future public integration should give the OCR worker a separate origin or scoped policy, preserve a typed alternative, and place recognition mistakes in front of the visitor for review before assessment. [Tesseract.js](https://github.com/naptha/tesseract.js) · [Tesseract language data](https://github.com/tesseract-ocr/tessdata_best)
