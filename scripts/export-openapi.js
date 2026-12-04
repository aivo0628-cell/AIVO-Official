import { mkdir, writeFile } from "node:fs/promises";
import { OpenApiDocument } from "../src/core/backend/openApiDocument.js";

await mkdir("dist", { recursive: true });
const document = new OpenApiDocument().document();
await writeFile(
  "dist/openapi.json",
  JSON.stringify(document, null, 2) + "\n",
);
process.stdout.write("AIVO OpenAPI document: dist/openapi.json\n");
