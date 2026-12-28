# ReturnReady

Never miss a purchase return window. Add a purchase once (item, store,
purchase date, return window days, price, condition and receipt note) and
ReturnReady computes the deadline, days left, and urgency (safe, soon,
urgent, expired), totals the money at risk, plans a one trip return
checklist grouped by store, and logs returned items with a refund total.
A plain words coach writes return steps or a polite store message.

Store policies vary and can change, so always confirm the deadline and
conditions with the store. ReturnReady is a personal reminder aid and
gives no financial or legal advice.

## Features

- Data hero: big money at risk figure plus the nearest deadline countdown
  with a window used meter.
- Ticket stub purchase cards with a perforated tear edge, urgency pills,
  and one tap mark returned with refund logging.
- Return trip checklist grouped by store, soonest deadline first, with
  tap to tick packing items.
- Coach: return steps, polite store message, or trip checklist, plus a
  question box. Live answers come from the Python serverless backend;
  without it a clearly labelled DEMO on-device engine answers.
- Accounts: Welcome gate with Continue with Google, Create account,
  Log in with Forgot password, and Continue without an account (guest is
  per visit only). Profile picture, display name, sign in method, password
  reset, and sign out in Profile. History of past actions is kept while
  form and coach selections start fresh every visit.
- Three clearly labelled, removable DEMO purchases on first open.
- Premium ticket stub design: warm cream and coral, Archivo display type,
  top segmented tabs, two layer frosted glass, spring press feedback with
  haptics, and a receipt tear refresh motif.
- Responsive: phones 5 to 7 inches, foldables, tablets with a two pane
  layout from 840dp, and desktop web.

## Links

- Live web app: TODO (added at publish)
- Figma design: https://www.figma.com/design/2Npn2qc5V9dh09yMqWf3Xh

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android (Expo Go or a dev build)
npm run ios        # iOS (Expo Go)
npm test           # return window engine tests
npm run typecheck
npm run lint
npx expo export --platform web
```

Android preview APK builds use the `preview` profile in `eas.json`
(`eas build --profile preview --platform android`). iOS runs from the
same Expo codebase through Expo Go or the live web app.

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for Android,
  iOS, and web.
- Python serverless backend on Vercel (`api/coach.py`, `api/health.py`).
  The coach calls Google Gemini `gemini-3.5-flash-lite` server side only,
  with the key in the `GEMINI_API_KEY` environment variable. Without a
  key the endpoint and the app fall back to a labelled DEMO engine.
- Firebase Auth and Firestore wiring (platform split modules, owner only
  rules in `firestore.rules`) activates once a Firebase project is
  configured; until then the app runs in full local and guest mode.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See `LICENSE`.
