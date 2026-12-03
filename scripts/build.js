import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");

await mkdir(dist, { recursive: true });
await rm(path.join(dist, "src"), { recursive: true, force: true });
await rm(path.join(dist, "build.json"), { force: true });
await cp(path.join(root, "src"), path.join(dist, "src"), { recursive: true });

await writeFile(
  path.join(dist, "build.json"),
  JSON.stringify({
    name: "AIVO",
    version: "0.1.0",
    source: "src",
    builtAt: new Date().toISOString(),
  }, null, 2) + "\n",
);

process.stdout.write("AIVO build complete: dist/build.json\n");
