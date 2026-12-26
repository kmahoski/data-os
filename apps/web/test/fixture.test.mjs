import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const read = (path) =>
  readFileSync(new URL(path, import.meta.url), "utf8")
    .replaceAll("\r\n", "\n")
    .trim();
test("The default Apple dataset matches the portable CSV", () => {
  assert.equal(
    read("../../apple/DataOSCore/Sources/DataOSCore/Resources/Routes.csv"),
    read("../../../fixtures/routes.csv"),
  );
});
