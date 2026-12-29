# Near design system

Near adapts the [Monopo Saigon reference](https://styles.refero.design/style/3e52dd36-6ab1-48c6-bc40-47ef6d33abc2) to a personal UI/UX portfolio. The [live studio site](https://monopo.vn/) and [Refero preview](https://images.refero.design/styles/refero.design/image/43234aff-092c-4025-988a-018ae75d2252.jpg) guided the opening composition.

## Files and exports

| Resource      | Where to find it                                                                                                                                                                        |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preview       | Run `npm.cmd run dev` and open the local URL printed by Astro.                                                                                                                          |
| Tailwind v4   | [theme.css](src/styles/theme.css) defines the shared theme with `@theme static`.                                                                                                        |
| CSS variables | The same theme exposes native properties such as `var(--radius-pill)` in [site.css](src/styles/site.css).                                                                               |
| Design tokens | The [JSON endpoint](src/pages/design-tokens.json.ts) generates `/design-tokens.json` directly from the theme during development and at build time. The keys omit the CSS double hyphen. |
| Page and copy | [Portfolio page](src/pages/%5B...locale%5D.astro), [sample copy and content selection](src/lib/portfolio.ts) and [editing instructions](README.md).                                     |

## Composition

- Keep the opening viewport to the wordmark, language and navigation links, one centered line, a scroll badge and the pause control. The heading follows the reference screenshot at about 3.84% of desktop width. The 225px display size is reserved for the footer.
- Use white text on black for the gallery and black on white for the process and case studies. Reserve chromatic color for imagery. The shader interprets the gradient as reflected amber and sage light over dark glass.
- The gallery caps at 1078px. Use the 4px rhythm for small adjustments, 14px between caption elements and 46px between projects. Images have square edges and no shadow. Outlined actions use a 75px radius.
- The font stack starts with Roobert when locally available. Near includes DM Sans Variable and serves it locally. Use 300 for the large statement, 400 for editorial text and heavier type for the Near wordmark.
- The small section label introduces a large statement. The approach details align to the right on desktop. At 700px and below, the menu expands over the page and the text columns stack.

## Interaction

[Light shader](src/lib/light.frag) computes the moving backdrop. Its [controller](src/lib/light.ts) limits rendering resolution and suspends drawing when the hero leaves the viewport. The still in `public/glass.webp` comes from the same shader and covers WebGL failure.

Keep movement slow. Use the glide curve for the 1250ms section entrances and 800ms hover transitions. The pause control stops the background, headline cycle and rotating badge. Reduced motion keeps the first heading and removes automatic motion, smooth scrolling and transitions.

Case studies open in native dialogs. The close button and Escape return the reader to the originating project. Use the keyboard to check both language links, the mobile menu, each study, the approach disclosures and the return link after changes.
