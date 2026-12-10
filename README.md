# DoseDue

Dose tracker for GLP-1 jabs and tablets, TRT and peptides. UK first. Built with Expo (React Native), so one codebase runs on iPhone, Android and the web.

## What's in the MVP (v0.1)
- **Onboarding**: 8-step quiz (what you take, dose, next dose, goal, weight, struggle, reminders) ending on a personalised plan, then the paywall.
- **Today**: what's due, overdue or done, one-tap "Log jab", low-stock warning, estimated level chart, weight snapshot.
- **Add medication**: UK-licensed presets (Mounjaro, Wegovy pen/pill, Ozempic, Saxenda, Rybelsus, Foundayo, testosterone cypionate/enanthate, Sustanon, Nebido, Testogel) plus custom peptides. Titration dose chips, daily / weekly / every X days / set weekdays schedules, reminder time, stock count, vial concentration, pharmacy.
- **Log a dose**: dose, date/time, injection-site rotation with a suggestion, side effects, notes, ml + U-100 syringe units for vials, "make this my new dose" for titration.
- **History**: month calendar with coloured dots and a day-by-day log.
- **Progress**: weight chart with goal line (kg, stone or lb), dose timeline, side-effect counts.
- **Reminders**: local notifications on iOS/Android for the next few doses (not on web).
- **Settings**: units, goal, CSV export, sample data, delete all.
- Data stays on the phone (AsyncStorage). No accounts, no server yet.

## Subscriptions (DoseDue Pro)
- Free plan: 1 medication, no level chart, no export. Limits live in `src/lib/plans.ts`.
- Billing runs through RevenueCat (`src/lib/purchases.tsx`, paywall in `src/app/paywall.tsx`).
- Without RevenueCat keys the app runs in **preview mode**: fake prices (£34.99/yr with a 3-day trial, £7.99/mo) and "buying" just unlocks Pro on that device.
- To go live: create the products in App Store Connect, add them to a RevenueCat offering with an entitlement called `pro`, then put the public SDK keys in `.env` (see `.env.example`) and in EAS secrets.
- Real purchases need a development or TestFlight build (`npx eas-cli@latest build --profile development`), not Expo Go.

## Run it
```bash
npm install
npx expo start        # scan the QR code with the Expo Go app on your phone
npx expo start --web  # or open in a browser
```

## Useful commands
```bash
npx tsc --noEmit                              # typecheck
npx expo export --platform web && python3 scripts/build-preview.py   # one-file web preview
npx eas-cli@latest build --platform ios       # App Store build (needs Apple developer account)
```

## Where things live
- `src/app/` screens (Expo Router: every file is a screen)
- `src/lib/presets.ts` medication presets and side-effect list
- `src/lib/schedule.ts` due-date logic, site rotation, level estimate
- `src/lib/store.tsx` data storage (swap for Supabase later)
- `src/lib/theme.ts` colours

## Next (v0.2 ideas)
Paywall (RevenueCat), Apple Health weight sync, home-screen widget, drawn body map, iCloud/Supabase backup, AllDoses "compare UK prices" link, onboarding quiz.

Not medical advice. Wording in the disclaimer should be reviewed by a UK adviser before launch.
