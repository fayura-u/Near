# Near

Near is a local workspace for a UI/UX designer's portfolio. This first phase covers writing, validation, and developer tools. There is no website or development server yet.

## Get started

Use Node.js 24 and npm. In Windows PowerShell, run the following from the project folder. On macOS or Linux, replace `npm.cmd` with `npm`.

```powershell
npm.cmd ci
npm.cmd run check
```

## Write the portfolio

1. Fill in [your profile](content/profile.yaml). Start with your name, role, a sentence about who you design for, and a public email. Your location, bio, résumé URL, and LinkedIn URL are optional.
2. Run `npm.cmd run new:project -- checkout-research` with your own short project name. This copies [the template](templates/project.yaml) into `content/projects/` and preserves existing drafts.
3. Edit the new YAML file. Use quotes around short values, including years. For paragraphs, replace the empty quotes with a vertical bar and indent the text on the following lines by two spaces.

   ```yaml
   contribution: |
     Describe a choice you made and the constraint behind it.
     Explain how feedback affected the next iteration.
   ```

4. Change `draft` to `false` in each file when it is complete. Run `npm.cmd run check:content` for feedback. This only checks the files locally. A draft flag does not make material confidential.

## Content references

Start with two or three projects that show different strengths. A short, specific account of one decision is enough to begin.

- [Marco Schwitzky](https://www.schwitzky.com/) gives each project a concrete goal. Use the title and summary to explain the task and why it mattered.
- [Max Hoy](https://escapade.io/) separates the challenge, personal contribution, and outcome. Describe what you observed, what you chose, and what changed. If the work stopped at a prototype, say what the test taught you.
- [Elif Sarıkaya](https://www.elifsarikaya.net/) pairs a concise introduction with project context and ways to get in touch. Add a period and collaborators where they clarify your role.

The [Monopo Saigon reference](https://styles.refero.design/style/3e52dd36-6ab1-48c6-bc40-47ef6d33abc2) is saved for a later design phase.

## Maintenance

The content lives in plain YAML files. Node runs the TypeScript scripts directly. Zod checks the fields, the built-in Node test runner covers the rules, and Prettier formats the repository. The npm lockfile records the installed versions.

| Command                     | Purpose                                     |
| --------------------------- | ------------------------------------------- |
| `npm.cmd run check:content` | Check just the profile and project files    |
| `npm.cmd run check`         | Check types, tests, content, and formatting |
| `npm.cmd run format`        | Apply formatting                            |
