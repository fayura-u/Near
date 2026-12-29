import { constants, copyFileSync } from "node:fs";
import { projectId } from "./content.ts";

const id = projectId.safeParse(process.argv[2]);
if (!id.success || process.argv.length !== 3) {
  console.error(
    "Provide one project name, e.g. npm run new:project -- checkout-research",
  );
  process.exit(1);
}

const path = `content/projects/${id.data}.yaml`;
try {
  copyFileSync("templates/project.yaml", path, constants.COPYFILE_EXCL);
  console.log(`Created draft in ${path}`);
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  console.error(`${path} already exists. Your draft was left unchanged.`);
  process.exitCode = 1;
}
