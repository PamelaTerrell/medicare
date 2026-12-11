import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const branch = process.env.VERCEL_GIT_COMMIT_REF;
const hybrid = branch === "phase-2-hybrid-assistance-lab";
// Host the synthetic experiments on their protected preview branches only.
if (process.env.VERCEL_ENV === "preview" && (hybrid || branch === "phase-2-advanced-fraud-lab")) {
  const source = new URL("../experiments/threat-intelligence/", import.meta.url);
  const output = new URL("../dist/research/website-reputation/", import.meta.url);
  const files = ["style.css", "app.mjs", "fixtures.mjs", "reputation.mjs"];
  await mkdir(output, { recursive: true });
  await Promise.all(files.map((file) => copyFile(new URL(file, source), new URL(file, output))));
  const page = await readFile(new URL("index.html", source), "utf8");
  await writeFile(new URL("../website-reputation.html", output),
    page.replaceAll('"./', '"/research/website-reputation/'));
}

if (process.env.VERCEL_ENV === "preview" && hybrid) {
  const { build } = await import("vite");
  const { fileURLToPath } = await import("node:url");
  const source = new URL("../experiments/assisted-review/", import.meta.url);
  const output = new URL("../dist/research/assisted-review/", import.meta.url);
  const [bundle] = await build({ configFile: false, logLevel: "silent", build: {
    write: false, lib: { entry: fileURLToPath(new URL("app.mjs", source)), formats: ["es"] },
  } });
  const script = bundle.output.find(({ type }) => type === "chunk");
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(new URL("app.mjs", output), script.code),
    copyFile(new URL("../threat-intelligence/style.css", source), new URL("style.css", output)),
  ]);
  const page = await readFile(new URL("index.html", source), "utf8");
  await writeFile(new URL("../assisted-review.html", output),
    page.replaceAll('"./', '"/research/assisted-review/'));
}

if (process.env.VERCEL_ENV === "preview" && branch === "phase-2-quad9-pilot") {
  const { build } = await import("vite");
  const { fileURLToPath } = await import("node:url");
  const source = new URL("../experiments/quad9-pilot/", import.meta.url);
  const output = new URL("../dist/research/quad9/", import.meta.url);
  const [bundle] = await build({ configFile: false, logLevel: "silent", build: {
    write: false, lib: { entry: fileURLToPath(new URL("app.mjs", source)), formats: ["es"] },
  } });
  const script = bundle.output.find(({ type }) => type === "chunk");
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(new URL("app.mjs", output), script.code),
    copyFile(new URL("../threat-intelligence/style.css", source), new URL("style.css", output)),
  ]);
  const page = await readFile(new URL("index.html", source), "utf8");
  await writeFile(new URL("../quad9.html", output), page.replaceAll('"./', '"/research/quad9/'));
}
