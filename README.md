# Portfolio themes

Three WordPress block themes for the same portfolio. The content, the four projects and the demos stay the same, and each theme gives them a different place to live.

**Stillwater** runs [gustavohilario.com](https://gustavohilario.com). Chicha and Cerrado are the two designs that came before it.

## Stillwater

![The Stillwater home page: a watercolor river in the morning](themes/stillwater/screenshot.png)

A quiet morning by a river. Pages open as pencil drawings, and the paint soaks in when you stop moving. Each project has its own part of the river and its own animal. The animals react to what you do in the demos.

## Chicha

![The Chicha home page: neon poster lettering on a dark wall](themes/chicha/screenshot.png)

A wall of Lima street posters. The lettering is bent to fit each poster, the way chicha sign painters do it.

## Cerrado

![The Cerrado home page: a yellow ipê tree at dusk with a toucan and a parrot](themes/cerrado/screenshot.png)

A yellow ipê at dusk in Goiás. The strings of a viola caipira cross the page, and one animal of the Cerrado stands for each project.

## What all three share

- **Four demos that run in the page:** type an emoji by name, copy text by dragging a box, find a project folder, and rewrite a stiff message. They work on made-up data, and nothing you type leaves the browser.
- **The same tools across the site:** `:name` for emoji and ⌘K to jump to any page. Each one also has a visible button.
- **Less motion when you ask for it:** if your system asks for reduced motion, the pictures stay still.
- **No scripts, fonts or trackers from other sites.**
- **No build step to use them.** The JavaScript is plain modules. The scripts in each `tools` folder are only for drawing the artwork again.

## Install

You need WordPress 7.0 and PHP 8.1, or newer.

1. Copy `plugins/portfolio-projects` to `wp-content/plugins` and activate it. It adds the Projects content type and keeps the projects when the theme changes.
2. Copy one folder from `themes` to `wp-content/themes` and activate it.
3. Add projects with the addresses `llamemojis`, `textcap`, `devproj` and `ghostwriter` to see the demos.

My name, my links and some texts are written into the themes. Change them before you use one for your own site.

## License

GPL-2.0-or-later. The fonts have the SIL Open Font License, and the emoji names from gemoji have the MIT License. Each theme lists its credits in `readme.txt`.
