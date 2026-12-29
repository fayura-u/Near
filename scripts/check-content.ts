import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { z } from "zod";
import { profile, project, projectId } from "./content.ts";

function check(path: string, schema: typeof profile | typeof project) {
  try {
    const data = schema.parse(parse(readFileSync(path, "utf8")));
    if (
      !data.draft &&
      "cover" in data &&
      data.cover &&
      !existsSync("public" + data.cover)
    ) {
      throw new Error("Missing cover image in public" + data.cover);
    }
    console.log(`${path} — ${data.draft ? "draft" : "ready"}`);
  } catch (error) {
    const message =
      error instanceof z.ZodError ? z.prettifyError(error) : String(error);
    console.error(`${path}\n${message}`);
    process.exitCode = 1;
  }
}

check("content/profile.yaml", profile);

const files = readdirSync("content/projects").filter((file) =>
  /\.ya?ml$/i.test(file),
);
if (!files.length) console.log("No projects yet.");
for (const file of files) {
  if (
    !file.endsWith(".yaml") ||
    !projectId.safeParse(file.slice(0, -5)).success
  ) {
    console.error(
      `Invalid project filename "${file}". Try checkout-research.yaml.`,
    );
    process.exitCode = 1;
    continue;
  }
  check(`content/projects/${file}`, project);
}
