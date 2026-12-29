import theme from "../styles/theme.css?raw";

// Export the same declarations Tailwind uses to render the site.
export function GET() {
  const tokens = Object.fromEntries(
    [...theme.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value?.replace(/\s+/g, " "),
    ]),
  );
  return Response.json(tokens);
}
