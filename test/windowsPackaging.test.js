import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Windows project targets a real win-x64 executable", async () => {
  const project = await readFile("platforms/windows/AIVO.Windows/AIVO.Windows.csproj", "utf8");
  assert.match(project, /<OutputType>Exe<\/OutputType>/);
  assert.match(project, /<RuntimeIdentifier>win-x64<\/RuntimeIdentifier>/);
  assert.match(project, /<AssemblyName>AIVO<\/AssemblyName>/);
});

test("Windows entry point keeps microphone off and identifies AIVO", async () => {
  const program = await readFile("platforms/windows/AIVO.Windows/Program.cs", "utf8");
  assert.match(program, /AIVO - One AI\. Every Task\./);
  assert.match(program, /Microphone: off/);
});
