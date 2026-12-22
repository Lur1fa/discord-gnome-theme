// Finds mistakes that Sass and browsers skip without an error, in the built CSS.
//
// bun run check
// bun run check <folder with Discord's JS and CSS>
//
// With the folder, it also looks for class names and variables that no longer
// exist in Discord.

import { readdirSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";

// Set by Discord and used without a fallback
const DISCORD_VARIABLES = [
	"--background-gradient-app-frame",
	"--background-gradient-highest",
	"--channels-name-line-height",
	"--custom-app-panels-height",
	"--custom-background-gradient-app-frame-color",
	"--custom-background-gradient-opacity-app-frame",
	"--custom-folder-item-animation-duration",
	"--custom-folder-padding",
	"--custom-guild-list-width",
	"--custom-guild-sidebar-width",
	"--custom-message-avatar-size",
	"--custom-message-margin-horizontal",
	"--custom-message-meta-space",
	"--custom-message-spacing-vertical-container-cozy",
	"--custom-text-input-icon-spacing",
	"--custom-user-profile-theme-padding",
	"--guildbar-avatar-size",
	"--space-12",
	"--space-4",
	"--space-6",
	"--space-8",
];

const read = (path) => readFileSync(path, "utf8");
const listFiles = (dir) =>
	readdirSync(dir, { recursive: true }).map((x) => x.replaceAll("\\", "/"));
const matches = (text, regex) =>
	new Set(Array.from(text.matchAll(regex), (x) => x[1] ?? x[0]));

// Icons and comments can contain anything
const css = read("dist/index.css")
	.replace(/url\("[^"]*"\)/g, "url()")
	.replace(/\/\*[^]*?\*\//g, "");
const errors = [];

// Selectors can have a var() in an attribute's value
const declarations = css.replace(/"[^"]*"/g, '""');

for (const x of matches(declarations, /.*(?:\dvar\b|\bvar\s).*/g)) {
	errors.push(`Broken var(): ${x.trim()}`);
}

const defined = matches(
	css + read("gnome.theme.css"),
	/(?<=[{;\s])(--[\w-]+)\s*:/g,
);
const used = matches(declarations, /var\(\s*(--[\w-]+)\s*\)/g);
for (const x of used
	.difference(defined)
	.difference(new Set(DISCORD_VARIABLES))) {
	errors.push(`Undefined variable: ${x}`);
}
for (const x of DISCORD_VARIABLES) {
	if (!used.has(x) || defined.has(x)) {
		errors.push(`Not needed in DISCORD_VARIABLES: ${x}`);
	}
}

const loaded = matches(read("src/index.scss"), /^@use "([^"]+)"/gm);
for (const x of listFiles("src")) {
	if (
		extname(x) === ".scss" &&
		x !== "index.scss" &&
		!x.startsWith("mixins/") &&
		!loaded.has(x.slice(0, -".scss".length))
	) {
		errors.push(`Not in src/index.scss: ${x}`);
	}
}

const discordDir = process.argv[2];
if (discordDir) {
	const wanted = matches(css, /\.((?!vcd?-)[\w-]+_[\w-]{6})(?![\w-])/g).union(
		new Set(DISCORD_VARIABLES),
	);
	const missing = new Set(wanted);

	for (const x of listFiles(discordDir)) {
		if (![".js", ".css"].includes(extname(x))) {
			continue;
		}
		for (const [name] of read(join(discordDir, x)).matchAll(/[\w-]{8,}/g)) {
			missing.delete(name);
		}
	}
	for (const x of missing) {
		errors.push(`Not in Discord: ${x}`);
	}
	console.log(`Looked for ${wanted.size} names in Discord's code`);
}

if (errors.length) {
	console.error(errors.join("\n"));
	process.exit(1);
}
console.log("No problems found");
