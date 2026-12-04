import test from "node:test";
import assert from "node:assert/strict";
import {
  DeveloperWorkspace,
  DeveloperWorkspaceError,
} from "../src/core/developer/developerWorkspace.js";

test("developer workspace stores and removes text files", () => {
  const workspace = new DeveloperWorkspace({ id: "app", name: "AIVO App" });
  workspace.setFile("src/index.js", "console.log('aivo')");
  assert.equal(workspace.getFile("src/index.js"), "console.log('aivo')");
  assert.deepEqual(workspace.filePaths(), ["src/index.js"]);
  assert.equal(workspace.removeFile("src/index.js"), true);
});

test("developer workspace tracks task statuses", () => {
  const workspace = new DeveloperWorkspace({ id: "app", name: "AIVO App" });
  workspace.addTask({ id: "build", title: "Build project" });
  workspace.setTaskStatus("build", "running");
  assert.equal(workspace.tasks()[0].status, "running");
});

test("developer workspace validates files and tasks", () => {
  const workspace = new DeveloperWorkspace({ id: "app", name: "AIVO App" });
  assert.throws(() => workspace.setFile("", "text"), DeveloperWorkspaceError);
  assert.throws(
    () => workspace.addTask({ id: "task", title: "Task", status: "unknown" }),
    DeveloperWorkspaceError,
  );
});
