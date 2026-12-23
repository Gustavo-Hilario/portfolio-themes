/**
 * Decides how one page turns into the next. It is printed in the head, because that is settled before the first frame.
 *
 * The old page covers itself with paint (scene.js) and leaves a note about it. The new page opens under a still of that
 * paint and holds it until its own paint is ready, then draws it back. If that takes too long, the still itself is
 * drawn back with an uneven mask (scene.css).
 */
((root) => {
  const HOLD = 350, KEY = 'stillwater-paint';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('has-scripts');
  // Without the page's own scripts nothing would ever be painted, so everything shows as it is.
  addEventListener('load', () => window.stillwater || root.classList.remove('has-scripts'));

  const travel = (window.stillwaterTravel = {
    can: 'onpagereveal' in window && 'onpageswap' in window && !calm,
    note: null, // Set by scene.js: answers how the paint stands, or nothing while the page isn't covered.
    land: null, // Set by scene.js once its paint is ready: draws back from there.
    arrival: null, // Waiting for `land`.
    coming: false, // A note is waiting, so paint will be needed at once.
    arrived: false, // This page was reached through paint.
    over: null, // Ends when the still of the old page is gone.
    /** The part of the page that dries first. The drawings of Home are on the right, those of other pages on top. */
    get to() { return document.querySelector('.hero') ? [innerWidth * 0.08, innerHeight * 0.45] : [innerWidth * 0.3, innerHeight]; },
  });
  try { travel.coming = travel.can && Date.now() - JSON.parse(sessionStorage.getItem(KEY))?.at < 30000; } catch {}
  const quietly = (transition) => { for (const p of [transition?.ready, transition?.finished]) p?.catch(() => {}); };

  addEventListener('pageswap', (event) => {
    const transition = event.viewTransition, back = event.activation?.navigationType === 'traverse', paint = travel.note?.();
    quietly(transition);
    // A page left without paint is a plain page load.
    if (!paint?.covered && !(back && transition)) transition?.skipTransition();
    try { paint?.covered || back ? sessionStorage.setItem(KEY, JSON.stringify({ ...paint, back, at: Date.now() })) : sessionStorage.removeItem(KEY); } catch {} // Storage can be blocked.
  });

  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition; let note = null;
    quietly(transition);
    try { note = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch {}
    if (!note || calm || Date.now() - note.at > 30000 || !(transition || note.covered)) { transition?.skipTransition(); return; }
    travel.arrived = true;
    const arrival = { ...note, transition };
    if (travel.land) return void travel.land(arrival);
    if (!transition) return;
    travel.arrival = arrival; travel.over = transition.finished; root.dataset.travel = 'hold';
    const wait = setTimeout(() => {
      if (!travel.arrival) return;
      const [x, y] = travel.to; travel.arrival = null;
      root.style.setProperty('--dry-x', `${x}px`); root.style.setProperty('--dry-y', `${y}px`); root.dataset.travel = note.back ? 'dry-short' : 'dry';
    }, HOLD);
    transition.finished.finally(() => { clearTimeout(wait); travel.arrival = null; delete root.dataset.travel; });
  });
})(document.documentElement);
