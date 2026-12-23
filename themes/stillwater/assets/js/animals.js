// One animal for each project. `animal()` picks the right one and puts it into an empty element inside a scene.
import { Kingfisher } from './animals/kingfisher.js';
import { Butterflies } from './animals/butterflies.js';
import { Otter } from './animals/otter.js';
import { Mockingbird } from './animals/mockingbird.js';

const kinds = { textcap: Kingfisher, llamemojis: Butterflies, devproj: Otter, ghostwriter: Mockingbird };

/**
 * `water` is the scene's Water. `base` is the address of the pictures and `version` is added to each.
 * `now` gives the time in seconds that the rings use. While `calm()` is true nothing moves.
 * `spot` replaces the usual resting point, and `small` is for the Work page.
 */
export function animal(slug, el, { water, base, version = '', now = () => performance.now() / 1000, calm = () => false, spot = null, small = false }) {
  const Kind = kinds[slug]; if (!Kind) throw new Error(`No animal for ${slug}`);
  return new Kind(el, { slug, water, base, version, now, calm, spot, small });
}
