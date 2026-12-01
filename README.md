<div align="center">

<img src="assets/icon.png" width="110" alt="Wird app icon" />

# Wird · وِرد

**A Quran reading companion where every portion you finish grows a garden.**

Read the Qur'an in the Warsh riwaya, listen, study the tafsir, and watch an
isometric island fill with 60 collectible plants, one for every hizb.

![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Android-iOS-3DDC84?logo=android&logoColor=white)
![Languages](https://img.shields.io/badge/UI-Arabic_%7C_English-2E7D32)

</div>

<p align="center">
  <img src="docs/screenshots/garden.png" width="250" alt="The garden and progress stats" />
  &nbsp;
  <img src="docs/screenshots/shelf.png" width="250" alt="Plant shelf and the hizb-by-hizb grid" />
  &nbsp;
  <img src="docs/screenshots/garden-dark.png" width="250" alt="Dark mode, a moonlit garden" />
</p>

---

## About

Wird (وِرد, "daily portion") turns a daily Qur'an habit into something you can see
growing. The Qur'an is split into **60 hizbs**, each hizb into **8 thumns**
(480 in total). Finish a thumn and its plant grows one step. Finish all eight and
that hizb's flower is yours to plant on your island.

The app is offline-first: pages, audio and tafsir are downloaded once, on a setup
screen where you choose what to keep, and then everything works without a
connection.

## Features

### 🌱 The garden
- **Isometric planting island** drawn entirely in SVG: layered grass, sand and
  earth sides, tufts, wildflowers, a pond, butterflies and bees.
- **60 collectible plants**, one per hizb. Each grows through **8 stages**, from a
  sprout to a full bouquet, one stage per finished thumn.
- **Plant shelf**: a horizontal list of all 60 plants. Locked ones are dimmed and
  show their `n/8` progress. Pick an unlocked plant, then tap a tile to plant it.
  Tap a planted one to pick it back up.
- **Red maple gift**: an animated maple with swaying branches and falling leaves
  is given when you first open the garden.
- **Hizb by hizb grid**: every thumn of the hizb you are reading, plus the ones
  you have finished, with a growth icon for each.
- **Stats**: overall progress ring, day streak, longest streak, active days,
  hizbs completed, thumns blooming and plants on the island.
- **Dark mode**: the whole app, garden included, has a moonlit blue theme.

### 📖 Reading
- Mushaf pages rendered from vector artwork, in the **Warsh** riwaya (Hafs is also
  supported), with a focus mode that hides the chrome.
- Reopens where you stopped, with a seamless jump to the next thumn.
- **Swipe navigation** between screens.

### 🎧 Listening and tafsir
- Tap any ayah to hear it. The player continues through the portion.
- Tafsir (Al-Muyassar and Al-Mukhtasar) for the thumn or rub' you are on, with the
  Warsh to Hafs verse mapping handled for you.

### ⚙️ Everything else
- Arabic and English interface, with right-to-left layout.
- Daily reminders that mention your streak.
- A short first-run tour and a setup screen with per-resource download sizes.

## Tech stack

| Area | Tools |
| --- | --- |
| App | [Expo](https://expo.dev) SDK 58, React Native 0.88 (New Architecture), React 19 |
| Language | TypeScript |
| Navigation | React Navigation (bottom tabs) with a custom animated tab bar |
| Graphics | `react-native-svg` for the island, plants and maple; the Animated API with the native driver for the wind and falling leaves |
| Storage | AsyncStorage for progress and settings, `expo-sqlite` for tafsir |
| Media | `expo-audio`, `expo-file-system`, `expo-haptics`, `expo-keep-awake` |
| Content | Brotli and fflate for unpacking downloaded page and audio bundles |
| Notifications | `expo-notifications` |
| Build | EAS Build profiles for arm64, x86_64 and universal APKs |
| Tooling | Python and Node scripts in [`tools/`](tools) that build the thumn map, tafsir database and resource bundles |

## Project layout

```
App.tsx                  providers, theme and tab navigator
src/
  screens/               Garden, Reader, Tafsir, Settings, Setup
  components/            Garden3D (island), RedTree (maple), PlantShelf, stats, tab bar
  plants/                catalog (60 names), PlantArt, art/ (per-plant SVG components)
  context/               Garden, Portion, Focus and Onboarding state
  lib/                   audio player, tafsir, reminders, resource downloads
  i18n/                  Arabic and English strings
  theme/                 light and dark palettes, fonts
tools/                   data preparation scripts
```

## Getting started

```bash
npm install
npm start          # then press a for Android, or scan the QR code with Expo Go
```

The Reader, audio and tafsir rely on resource bundles that are not in the
repository. The app downloads them on first launch, or you can build them with the
scripts in `tools/`. The garden works without them.

```bash
npm run typecheck                          # TypeScript check
npx eas build -p android --profile preview # arm64 APK
```

## Adding plant artwork

Each plant is a React component that draws `react-native-svg` children, with its
base at `(0, 0)` inside a 100 × 120 box and a `stage` prop from `0` (soil) to `8`
(full bouquet). Register it in [`src/plants/art/index.ts`](src/plants/art/index.ts)
under the plant id (`h1` for hizb 1, up to `h60`). Plants without art fall back to
a generated placeholder.

## Notes

- Screenshots show the garden with sample progress, captured from the web build.
- The Mushaf, audio and tafsir content come from third-party sources. Check their
  licences before redistributing builds.
