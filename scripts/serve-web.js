import { StaticWebServer } from "../src/core/platform/staticWebServer.js";

const port = Number.parseInt(process.env.PORT || "4173", 10);
const server = new StaticWebServer({ root: "./web" });
const address = await server.start(port);
process.stdout.write(`AIVO web shell: http://${address.host}:${address.port}\n`);
