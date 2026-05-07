# AGENTS.md — ToneMatch

Expo SDK 54 React Native app (managed workflow) for skin tone analysis, color season classification, and foundation matching.

## Commands

```bash
npm start            # Expo dev server
npm run ios          # iOS simulator
npm run android      # Android emulator
npm run web          # Web preview
```

No test, lint, or typecheck scripts are configured.

## Architecture

- **Entry**: `index.ts` → `App.tsx` — font loading (Noto Serif Display + Inter), splash screen hide, wraps `<AppProvider>`.
- **State**: React Context + `useReducer` in `src/context/AppContext.tsx`. Single `AppState` with typed actions (`SET_SCREEN`, `SET_IMAGE`, `SET_SKIN_PROFILE`, etc.). Import `useApp()` to read/dispatch.
- **Navigation**: Custom screen switching via `dispatch({ type: 'SET_SCREEN', screen: '...' })`. Screens: `home`, `scanning`, `results`, `profile`. **`@react-navigation` is installed but NOT used** — the `BottomNav` component dispatches `SET_SCREEN` directly.
- **Screen flow**: Home → pick image → Scanning (calls Perfect Corp API or runs demo) → Results.
- **Theme**: `src/constants/theme.ts` — `Colors`, `Spacing`, `BorderRadius`, `Shadows`, `Typography` (Noto Serif for display/headlines, Inter for body). Always use these tokens, never hardcode values.

## Key directories

```
src/
  api/perfectCorp.ts     # YouCam API: initFileUpload, uploadToPresignedUrl, runSkinToneAnalysis, runFullAnalysis, runFoundationTryOn
  algorithm/colorSeason.ts # Color season classifier + hex-to-undertone + foundation hex distance matcher
  context/AppContext.tsx   # Global state (AppProvider + useApp)
  constants/theme.ts       # Design tokens
  data/mockData.ts         # 70+ real foundation shade database (Fenty, MAC, NARS, Estee Lauder)
  components/              # BottomNav, ColorSwatch, ProgressBar, SeasonBadge
  screens/                 # HomeScreen, ScanningScreen, ResultsScreen, ProfileScreen
```

## Gotchas

- **React Navigation unused**: Despite `@react-navigation/bottom-tabs` and `@react-navigation/native` being in `package.json`, screen switching is done via context dispatch, not React Navigation.
- **YouCam API key**: Stored in `.env` as `EXPO_PUBLIC_YOUCAM_API_KEY`. Get a key at https://yce.perfectcorp.com/api-console/en/api-keys/. The app silently falls back to demo data when API calls fail.
- **API base URL**: `https://yce-api-01.makeupar.com`. Auth is `Bearer YOUR_API_KEY` (no OAuth exchange). Upload flow is: File API → S3 presigned URL → Task API → Poll.
- **Skin Tone Analysis endpoint**: The app now calls `POST /s2s/v2.0/task/skin-tone-analysis` which returns `{ skin_color: "#hex" }`. Undertone and season are computed locally from the hex. Foundation matches are ranked by weighted RGB hex distance.
- **Demo mode**: Toggle in the Home header. When on, all scans use `mockData.ts` results. The scanning screen checks `state.isDemo` to decide real vs. demo flow.
- **BottomNav quirk**: The "Scan" tab is highlighted for both `scanning` and `results` screens (see `isActive` in `BottomNav.tsx:25`).
- **Image encoding**: Uses `XMLHttpRequest` + `FileReader` for base64 conversion (`HomeScreen.tsx:18-35`). No `expo-file-system` dependency.
- **fontFamily strings**: Must match the names in `App.tsx`'s `useFonts` call. `NotoSerif_700Bold`, `NotoSerif_600SemiBold`, `NotoSerif_400Regular`, `Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`.
- **`newArchEnabled: true`** in `app.json`.
