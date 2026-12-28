# ReturnReady design

Identity: "the return ticket stub". Warm cream `#FFF6EC` ground, coral red
`#E4572E` theme color used with discipline, ink `#1E1B16` text, Archivo
700/800 display type, ticket stub cards with a perforated dashed tear edge,
notch circles, and a coral tear strip, a data hero (big money at risk plus
nearest deadline countdown), top segmented tabs (Today, Purchases, History,
Profile), and a receipt tear refresh motif. Two layer frosted glass where
glass is used, spring press to 0.95 with haptics, staggered card rises.

Distinctness: the previous daily app used a teal night palette, a serif
display font, a circular dial hero, and bottom navigation. ReturnReady
shares none of those: cream and coral, Archivo, a data hero with no dial,
ticket stub cards, and top segmented tabs.

## Screen inventory and flow

Splash, Welcome gate (Continue with Google, Create account, Log in with
Forgot password, Continue without an account), Today (money at risk hero,
nearest deadline, stats, soonest deadlines, return trip checklist),
Purchases (add form plus ticket stub list), Coach (steps, polite store
message, trip checklist, question box), History (refund total, all
purchases, past plans), Profile (account, demo data, history, help),
Help. Empty states, error text, success notices, loading dots, and DEMO
badges are designed states, not afterthoughts.

Transitions: fade between screens, cards rise with a stagger, chips pop on
select, buttons spring to 0.95 and settle with overshoot, the receipt
refresh icon tears and re-forms while refreshing, and the window meter
drains coral as the deadline approaches.

## Per screen self check (quality / distinctness, out of 10)

- Welcome: 9 / 10. Bold Archivo headline, ticket mark, four clear options,
  coral gradient primary with glow. Nothing like the previous welcome.
- Today: 9 / 10. Data hero with a huge money figure and quiet labels,
  ticket stubs with perforation, trip checklist. A money tool, not a
  household planner.
- Purchases: 9 / 9. Form in frosted glass, window chips pop, ticket list
  with urgency pills and meters. Distinct card shape carries the screen.
- Coach: 8 / 9. Nearest deadline card, three coach kinds, DEMO or LIVE
  badge on every result. Same glass language, own coral identity.
- History: 8 / 9. Big refund total, highlighted ticket on reuse, past
  plans with one tap show. Refund framing is unique to this app.
- Profile: 8 / 9. Account card, demo controls, history, help, version from
  the single source. Top tabs keep it inside the same identity.
- Help: 8 / 9. Plain answers on deadlines and urgency in glass cards.

Responsive: single column under 600dp, wider cap 600 to 840dp, two pane
from 840dp, centered shell from 1280dp. Tap targets stay at least 44px,
no horizontal scrolling, text never truncates into the perforation strip.
