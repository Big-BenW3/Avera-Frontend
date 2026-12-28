import { describe, expect, it } from "vitest";
import { normalizeLearningProgress } from "../lib/learning-data";
import { lessonHref } from "../lib/tutorials";
describe("restoring tutorial progress", () => {
  it("keeps valid steps without duplicates or coercing strings", () => {
    expect(
      normalizeLearningProgress({
        sprint: [0, 0, 2, "1", null, -1, 3, 1.5],
        unknown: [0],
      }).sprint,
    ).toEqual([0, 2]);
  });
  it("ignores obsolete lessons and malformed entries", () => {
    const restored = normalizeLearningProgress({
      workspace: "complete",
      unknown: [0],
    });
    expect(restored.workspace).toEqual([]);
    expect(restored).not.toHaveProperty("unknown");
  });
  it("handles storage values from an incompatible version", () => {
    expect(normalizeLearningProgress(null)).toEqual({});
    expect(normalizeLearningProgress([0, 1])).toEqual({});
  });
});
describe("tutorial destinations", () => {
  it("requires choosing a real project rather than opening an invented sample", () => {
    expect(lessonHref("space/tasks")).toBe("/spaces?tab=tasks");
    expect(lessonHref("space/build")).toBe("/spaces?tab=build");
  });
  it("preserves the selected settings or communication category", () => {
    expect(lessonHref("settings/privacy")).toBe("/settings?tab=privacy");
    expect(lessonHref("inbox/messages")).toBe("/inbox?tab=messages");
    expect(lessonHref("create/1")).toBe("/spaces/create");
  });
});
