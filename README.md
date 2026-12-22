# Discord GNOME Theme

> [!NOTE]
> This is a fork of [ricewind012/discord-gnome-theme](https://github.com/ricewind012/discord-gnome-theme) that fixes bugs and performance issues with current versions of Discord and Vencord and brings back some Discord features the original hides. The theme itself is ricewind's work; see the [changes from upstream](https://github.com/ricewind012/discord-gnome-theme/compare/master...Lur1fa:discord-gnome-theme:master).

A GNOME theme for Discord, following the Adwaita style & GNOME Human Interface Guidelines (with whatever the Discord CSS lets me do).

<picture>
	<source srcset="assets/preview/theme-dark.png" media="(prefers-color-scheme: dark)">
	<source srcset="assets/preview/theme-light.png" media="(prefers-color-scheme: light)">
	<img align="center" src="assets/preview/theme-light.png" alt="Theme preview">
</picture>

## Requirements

1. Vesktop

   Recommended for enabling the Discord's custom titlebar. Enable with Settings > Vesktop Settings > "Discord Titlebar".

   You can still use something else like BetterDiscord - the theme will work but without the usual GNOME headerbar and with BetterDiscord content unthemed.

2. Install [Discord Adblock][adblock]

   Removes Nitro elements, as they will look out of place. Optional, if all you wanted to hide was the "Send a gift" button in chat.

3. Settings > Language > Choose "English (US)"

   This allows for custom icons due to how they are identified in Discord. You may [localize][css-icons] the theme, but read the localization note.

4. Settings > Plugins > Enable "ThemeAttributes"

   This allows for icons in the server settings modal. Optional, does not affect user settings.

## Installation

Copy the following into the text box located in Settings > Themes > Online Themes:

```
https://raw.githubusercontent.com/Lur1fa/discord-gnome-theme/master/gnome.theme.css
```

If you'd like to configure it, put [gnome.theme.css][css-main] in `~/.config/vesktop/themes`. It's still updated automatically.

## Configuration

### Accent color

In the theme's [CSS file][css-main] set `--option-accent-color` to `var(--accent-<name>)`. The names are blue, teal, green, yellow, orange, red, pink, purple and slate. For example:

```css
--option-accent-color: var(--accent-teal);
```

### Window controls

Only the close button is shown by default. To match GNOME's titlebar buttons (Tweaks > Windows > Titlebar Buttons), set these in the theme's [CSS file][css-main]:

```css
--titlebar-minimize-button: flex;
--titlebar-maximize-button: flex;
--titlebar-buttons-count: 3;
```

### Nitro themes

<picture>
	<source srcset="assets/preview/nitro-theme-dark.png" media="(prefers-color-scheme: dark)">
	<source srcset="assets/preview/nitro-theme-light.png" media="(prefers-color-scheme: light)">
	<img align="right" src="assets/preview/nitro-theme-light.png" alt="Nitro theme preview">
</picture>

1. Go to Settings > Plugins and enable the FakeNitro plugin.
2. Set corner smoothing to 0.1 in [Rounded Window Corners Reborn][ext-rounded-window-corners] extension settings.
3. Set a nitro theme in Settings > Display.

<br clear="right" />

### Transparent sidebar

<picture>
	<source srcset="assets/preview/transparent-sidebar-dark.png" media="(prefers-color-scheme: dark)">
	<source srcset="assets/preview/transparent-sidebar-light.png" media="(prefers-color-scheme: light)">
	<img align="right" src="assets/preview/transparent-sidebar-light.png" alt="Transparent sidebar preview">
</picture>

1. Get the [Blur my Shell][ext-blur-my-shell] extension
2. In the extension's settings, go to Pipelines > Manage Effects > Add the "Corner" effect. Click on the effect, set "Radius" to 17.

   The Adwaita window corner radius is 15, but setting it to said number will not _fully_ round them. 17 looks good on all windows.

   If the corners stick out, in [Rounded Window Corners Reborn][ext-rounded-window-corners] settings, turn up "Corner Smoothing".

3. In theme's [CSS file][css-main] set `--option-transparent-sidebar` to `true`.

Settings used for the screenshot were: radius - 100, brightness - 1.00.

<br clear="right" />

## Performance

The theme adds its CSS on top of Discord's, so Chromium has more rules to check when it restyles the window. Measured in Chromium, on a test page of about 17,000 elements with all of Discord's CSS:

|                                                             | Discord alone | With the theme |
| ----------------------------------------------------------- | ------------- | -------------- |
| Restyling the whole window                                  | ~40 ms        | ~55 ms         |
| Elements restyled per change (typing, new message, tooltip) | 0-22          | 0-24           |

The whole window only restyles on rare changes, like the theme or the text size. Everyday changes restyle about as few elements as Discord alone, so the theme shouldn't make Discord feel slower.

If it does, record a few seconds in the developer tools (Ctrl+Shift+I) > Performance, with "Enable CSS selector stats" ticked and attach the trace to an issue.

When adding rules:

- Select by class. Rules ending in `*`, a bare pseudo-class like `:first-child`, or `:where()`/`:is()` of those are checked on every element.
- Keep `:has()` narrow. Its subject needs a class (not `div:has()` or `li:has()`) and what follows it needs a class, attribute or tag (not `> :first-child`), or a single change can restyle the whole window.
- Measure: compare a trace with and without the change.

`bun run check` builds the theme and finds mistakes that Sass and browsers skip silently, like undefined variables and stylesheets missing from `src/index.scss`. Give it a folder with Discord's JS and CSS to also find classes that no longer exist.

## Unsupported list

- Discord experiments

  I do not work for Discord, so I have no way of knowing if these experiments are getting changed, deprecated, etc.

- Nitro

  Exceptions — anything accessible with the FakeNitro plugin; it does support nitro themes after all.

[adblock]: https://codeberg.org/ridge/Discord-AdBlock
[css-icons]: ./src/global/icons.scss
[css-main]: ./gnome.theme.css
[ext-blur-my-shell]: https://github.com/aunetx/blur-my-shell
[ext-rounded-window-corners]: https://github.com/flexagoon/rounded-window-corners
