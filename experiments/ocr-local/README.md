# Private advertisement scanning lab

Run from the repository root. Install the pinned open-source tools into an isolated temporary directory. They are outside the website's dependency graph and build output.

```sh
ocr_lab="$(mktemp -d)"
npm install --prefix "$ocr_lab" --ignore-scripts --no-audit --save-exact \
  tesseract.js@6.0.1 tesseract.js-core@6.0.0 @tesseract.js-data/eng@1.0.0
OCR_DEPENDENCIES="$ocr_lab/node_modules" node experiments/ocr-local/serve.mjs
```

Open `http://127.0.0.1:4174/`. Choose a PNG or JPEG and keep **Original tones** for the first read. Open **Adjust a hard-to-read image** to try contrast, uneven lighting, a preset crop, or two columns. Crops apply after rotation. Use two-column mode for text blocks separated at the center, with left-to-right reading order. **Reset adjustments** restores the defaults for the next read. The selected original stays available to read again. Correct the transcript against the original, including exclusions, qualifiers, numbers, and URLs. Select **Assess reviewed wording** to apply the local checker. Clear the image, wording, and findings when finished.

The scanner validates signatures and caps inputs at 5 MB, 4 megapixels, and 4,096 pixels per edge before raster decode. Enhancements use one temporary pixel buffer, a bounded contrast histogram or small lighting grid, and at most two recognition passes per scan. The worker and source canvas are released after use. Images and transcripts stay in browser memory. Engine assets come from fixed loopback paths and the OCR cache is disabled.

For reproducible measurements, stop the interactive server and run `OCR_DEPENDENCIES="$ocr_lab/node_modules" node experiments/ocr-local/measure.mjs`. Set `OCR_ARTIFACTS` to choose the output folder or `AXE_PATH` to supply a local axe-core script. The harness generates 11 fictional images and compares the original with one preselected adjustment for 9 fixtures. The 1,280-pixel viewport and 390-pixel viewport with 6× page CPU throttling each run 20 scans. It reports character and word edits, detection changes, exact synthetic phone and hostname tokens, timing, and memory proxies. It also exercises keyboard access, cancellation, transcript review, malformed files, request privacy, and browser storage. Run the pure preprocessing checks with `node --test experiments/ocr-local/preprocess.test.mjs`.

The Tesseract.js code uses Apache-2.0. Use the pinned package notices and the upstream Apache-2.0 terms for the engine and language data when preparing any redistribution. A future public integration should give the OCR worker a separate origin or scoped policy, preserve a typed alternative, and place recognition mistakes in front of the visitor for review before assessment. [Tesseract.js](https://github.com/naptha/tesseract.js) · [Tesseract language data](https://github.com/tesseract-ocr/tessdata_best)
