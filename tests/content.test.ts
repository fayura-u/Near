import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parse } from "yaml";
import { profile, project, projectId } from "../scripts/content.ts";

test("the project template is a valid draft and cannot pass as finished work", () => {
  const draft = project.parse(
    parse(readFileSync("templates/project.yaml", "utf8")),
  );
  assert.equal(draft.draft, true);
  assert.equal(project.safeParse({ ...draft, draft: false }).success, false);
});

test("a case study can describe a qualitative outcome", () => {
  const study = {
    draft: false,
    title: "Test project",
    role: "Researcher",
    summary: "Tested a simpler way to save progress.",
    challenge: "Participants lost work when switching devices.",
    contribution: "I compared manual and automatic saves.",
    outcome: "Participants resumed work without help in the second test.",
  };
  assert.ok(project.safeParse(study).success);
  assert.ok(
    project.safeParse({
      ...study,
      cover: "/work/sample.webp",
      alt: "A route map",
    }).success,
  );
  assert.equal(
    project.safeParse({ ...study, cover: "/work/../file.jpg" }).success,
    false,
  );
  assert.equal(
    project.safeParse({ ...study, contribution: " " }).success,
    false,
  );
  assert.equal(project.safeParse({ ...study, resutls: "typo" }).success, false);
});

test("a ready profile needs valid contact information", () => {
  const data = {
    draft: false,
    name: "Test",
    role: "Designer",
    intro: "I design tools for writers.",
    email: "test@example.com",
  };
  assert.ok(profile.safeParse(data).success);
  assert.equal(profile.safeParse({ ...data, email: "" }).success, false);
  assert.equal(profile.safeParse({ ...data, resume: "broken" }).success, false);
});

test("project names are portable and stay in the project folder", () => {
  assert.ok(projectId.safeParse("checkout-2026").success);
  for (const id of ["../profile", "two words", "con", "a/b", ""]) {
    assert.equal(projectId.safeParse(id).success, false);
  }
});
