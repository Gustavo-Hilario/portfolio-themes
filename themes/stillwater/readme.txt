=== Stillwater ===
Contributors: gustavohilario
Requires at least: 7.0
Tested up to: 7.2
Requires PHP: 8.1
Stable tag: 1.2.6
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Tags: blog, portfolio, full-site-editing

A portfolio painted in watercolor.

== Description ==

Stillwater is a block theme for the portfolio of Gustavo Hilario. Its pages open as pencil drawings of a quiet river. When the visitor stops moving, the paint soaks in.

Each project has its own part of the river, its own animal and a small demo that works in the page. The animals react to what the visitor does in the demos.

Every page is complete without scripts, and nothing moves for visitors who ask for less motion.

== Requirements ==

The Portfolio Projects plugin must be active. It adds the projects that the home page, the Work page and the project pages show. The theme has demos for four projects: llamemojis, textcap, devproj and ghostwriter. Any other project can link to a demo at its own address.

== Installation ==

1. Install and activate the Portfolio Projects plugin.
2. Copy the `stillwater` folder to `wp-content/themes`.
3. Activate Stillwater under Appearance > Themes.

== Frequently Asked Questions ==

= Why do I see words in square brackets? =

They mark details that are still missing. Only people who can edit posts see them. Visitors see the page without them.

= How do I link a project to its demo? =

Set the project's `demo_url` field to the demo's address, for example with `wp post meta set 12 demo_url /demos/my-demo/`. The home page then shows a "Try it" link that opens it.

= How do I show my CV? =

Make a page with the address `cv` and a heading with the anchor `experience`. Add a level 3 heading for each job under it. Links to the CV appear for visitors once the page is published and one job is written. The page has a button that saves it as a PDF.

= How do I add a guitar recording? =

Return the address of the sound file from the `stillwater_guitar` filter.

== Changelog ==

= 1.2.6 =
* The home page links a project to a demo at its own address.
* The Work page has room for more than four projects.

= 1.2.5 =
* Without a graphics card, or for visitors who ask for less motion, the finished paintings show and nothing is painted live.

= 1.2.4 =
* Printing leaves out anything a host or plugin adds around the page.

= 1.2.3 =
* The first screen says self-taught developer beside the job title.
* A longer CV still prints on one A4 page.

= 1.2.2 =
* Page data is read only from the theme's own script tags, so text in a post cannot replace it.
* The devproj demo lists made-up folders.
* Credits for the text faces and the shared picture.

= 1.2.1 =
* Shared links show a painting with the lead line.

= 1.0.0 =
* First version.

== Copyright ==

Stillwater, Copyright 2026 Gustavo Hilario.
Stillwater is distributed under the terms of the GNU General Public License, version 2 or later. The paintings were made for this theme and have the same license. The picture for shared links (assets/share.jpg) is a crop of a header painting made for the same site.

Ysabeau font
Copyright 2023 The Ysabeau Project Authors (https://github.com/CatharsisFonts/Ysabeau)
License: SIL Open Font License 1.1, in assets/fonts/OFL-Ysabeau.txt

Literata font
Copyright 2017 The Literata Project Authors (https://github.com/googlefonts/literata)
License: SIL Open Font License 1.1, in assets/fonts/OFL-Literata.txt

Emoji names from gemoji
Copyright (c) 2019 GitHub, Inc.
License: MIT, in assets/data/gemoji-LICENSE.txt
The 63 text faces at the end of assets/data/emoji.json come from llamemojis, by Gustavo Hilario, and have the license of the theme.
