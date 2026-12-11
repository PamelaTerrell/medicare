import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

// Only the synthetic website demo is hosted, and only on the experimental preview branch.
if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "phase-2-advanced-fraud-lab") {
  const source = new URL("../experiments/threat-intelligence/", import.meta.url);
  const output = new URL("../dist/research/website-reputation/", import.meta.url);
  const files = ["style.css", "app.mjs", "fixtures.mjs", "reputation.mjs"];
  await mkdir(output, { recursive: true });
  await Promise.all(files.map((file) => copyFile(new URL(file, source), new URL(file, output))));
  const page = await readFile(new URL("index.html", source), "utf8");
  await writeFile(new URL("../website-reputation.html", output),
    page.replaceAll('"./', '"/research/website-reputation/'));
}
