# Near

**Live on Vercel** · [English](https://near-mu.vercel.app/) · [Bahasa Indonesia](https://near-mu.vercel.app/id/)

Near is a UI/UX design portfolio built with Astro, TypeScript and Tailwind CSS v4. Motion and WebGL power the interactions. See [DESIGN.md](DESIGN.md) for the visual system.

## Run the project

You'll need [Node.js](https://nodejs.org/) 24 or newer, npm and Git. The portfolio runs locally without a database, API keys or a Vercel account.

### First run

If you already have the repository, open a terminal in the folder containing `package.json` and skip the clone step.

```sh
git clone https://github.com/fayura-u/Near.git
cd Near
```

Install the dependencies from `package-lock.json` and start Astro. Choose the commands for your terminal.

**Windows PowerShell**

```powershell
npm.cmd ci
npm.cmd run dev
```

**macOS or Linux**

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321/) for English or [localhost:4321/id/](http://localhost:4321/id/) for Indonesian. If port 4321 is busy, use the **Local** URL Astro prints in the terminal. Keep the terminal open while you work. Press **Ctrl+C** to stop the server.

### Next time

From the project folder, run `npm.cmd run dev` in PowerShell or `npm run dev` on macOS and Linux. Run `npm ci` again if the lockfile changes. In PowerShell, use `npm.cmd` for all npm commands below if Windows blocks `npm.ps1`.

### Preview the production build

Stop the development server, then run these commands from the project folder.

```sh
npm run build
npm run preview
```

The build validates the YAML content and writes the static site to `dist/`. Preview serves that build locally. Rebuild after edits to see them in preview. Neither command publishes to Vercel.

### If animations are missing

Near respects [reduced motion preferences](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion). If the headline, glass and scroll badge all stay still and the pause button is missing, check your device's motion settings. On Windows 11, go to **Settings → Accessibility → Visual effects → Animation effects**. Turn it on and reload the page if you want animations.

If only the glass stays still, the browser may be using the static image fallback. Check whether WebGL is available in that browser.

## Write the portfolio

1. Fill in [your profile](content/profile.yaml). Start with your name, role, a sentence about who you design for, and a public email. Your location, bio, résumé URL, and LinkedIn URL are optional.
2. Run `npm.cmd run new:project -- checkout-research` with your own short project name. This copies [the template](templates/project.yaml) into `content/projects/` and preserves existing drafts.
3. Edit the new YAML file. Use quotes around short values, including years. For paragraphs, replace the empty quotes with a vertical bar and indent the text on the following lines by two spaces.

   ```yaml
   contribution: |
     Describe a choice you made and the constraint behind it.
     Explain how feedback affected the next iteration.
   ```

4. To include a cover, put the file in `public/work/`, enter a path like `"/work/research.webp"` in `cover`, and describe the image in `alt`.
5. Change `draft` to `false` in each file when it is complete. Run `npm.cmd run check:content` for feedback. Draft content is omitted from the built pages. All files under `public/` are copied to the build, including unused images.

The preview uses a sample introduction until the profile is ready. A finished profile enables the email link, with optional CV and LinkedIn links. The two concept studies and their AI-generated mockups disappear from the page when you finish your first project. Projects sort by filename. Both languages share your YAML text. The navigation, sample content and section headings are localized.

## Content references

Start with two or three projects that show different strengths. A short, specific account of one decision is enough to begin.

- [Marco Schwitzky](https://www.schwitzky.com/) gives each project a concrete goal. Use the title and summary to explain the task and why it mattered.
- [Max Hoy](https://escapade.io/) separates the challenge, personal contribution, and outcome. Describe what you observed, what you chose, and what changed. If the work stopped at a prototype, say what the test taught you.
- [Elif Sarıkaya](https://www.elifsarikaya.net/) pairs a concise introduction with project context and ways to get in touch. Add a period and collaborators where they clarify your role.

## Maintenance

The content lives in plain YAML files. Node runs the TypeScript scripts directly. Zod checks the fields, the built-in Node test runner covers the rules, and Prettier formats the repository. The npm lockfile records the installed versions.

| Command                     | Purpose                                                 |
| --------------------------- | ------------------------------------------------------- |
| `npm.cmd run check:content` | Check just the profile and project files                |
| `npm.cmd run check`         | Check types, tests, content, and formatting             |
| `npm.cmd run format`        | Apply formatting                                        |
| `npm.cmd run build`         | Validate content and build the static site into `dist/` |
| `npm.cmd run preview`       | Serve the last build locally                            |
