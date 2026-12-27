/* Scrolling is the browser's own. Lenis used to smooth it, and that cost more
   than it gave: every wheel or trackpad flick kept gliding for most of a
   second after the hand stopped, the Back button landed at the top instead
   of where you were (the old "jump to top on every page change" fix did that),
   and anchors from other pages hid under the nav.

   Native scrolling now does all of it:
   - wheel and trackpad move exactly as far and as fast as the hand does
   - Next scrolls to the top on a new page and restores the spot on Back
   - in-page anchors glide (scroll-behavior: smooth in globals.css), and
     data-scroll-behavior="smooth" on <html> tells Next to switch that off
     during page changes so they stay instant
   - scroll-padding-top keeps anchors clear of the sticky nav

   Only the event name stays here: nav.tsx, the command palette and the guide
   peek send it when they open or close, and the page behind them is locked
   with overflow: hidden, which works now that nothing else drives scroll. */
export const MENU_TOGGLE_EVENT = "app:menu-toggle";
