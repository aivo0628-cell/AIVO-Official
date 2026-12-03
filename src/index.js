import { createAivoBaseline } from "./app/aivo.js";

const aivo = createAivoBaseline();

process.stdout.write(
  JSON.stringify({
    name: aivo.name,
    version: aivo.version,
    microphoneActive: aivo.microphone.isActive(),
  }) + "\n",
);
