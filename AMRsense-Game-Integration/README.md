# AMRsense Snake & Ladder inside the AMRsense app

This folder adds the game to the AMRsense React Native app (RN 0.76, TypeScript,
React Navigation 7) as one screen, opened from one button. The game runs fully
offline inside a WebView. All of its code, fonts and artwork are in one file,
`amrGameHtml.ts`, so no native asset setup is needed on Android or iOS.

## What is in `src/amrGame`

| File | What it does |
|---|---|
| `AmrGameScreen.tsx` | Full-screen game. Register it in your navigator. |
| `PlayAmrGameButton.tsx` | Ready-made "Play" button that opens the game. |
| `amrGameBridge.ts` | Native work for the game: saving (AsyncStorage), vibration, read aloud (react-native-tts), share (react-native-share), close. |
| `amrGameResults.ts` | Game results (userId, points, won): saved in SQLite first, then synced to the server automatically. |
| `amrGameHtml.ts` | GENERATED. The whole game as one HTML string (about 1.4 MB). Do not edit. |
| `index.ts` | Exports. |

## 1. Copy the folder

Copy `rn-integration/src/amrGame` into the app, for example to `src/amrGame`.

## 2. Install four libraries

The app already has `react-native-tts`, `@react-native-async-storage/async-storage`,
`react-native-safe-area-context` and React Navigation. Add:

```sh
npm install react-native-webview@13.12.5 react-native-share@12.0.9 @op-engineering/op-sqlite@11.2.9 @react-native-community/netinfo@11.4.1
cd ios && pod install && cd ..
```

These are native modules, so rebuild the app (`npm run android`, `npm run ios`,
or a new EAS build). Hot reload alone will not pick them up.

## 3. Android permission

In `android/app/src/main/AndroidManifest.xml`, inside `<manifest>`:

```xml
<uses-permission android:name="android.permission.VIBRATE" />
```

If the app does not already have it for `react-native-tts`, also add this, so
read aloud can find the phone's text-to-speech engine on Android 11 and later:

```xml
<queries>
  <intent>
    <action android:name="android.intent.action.TTS_SERVICE" />
  </intent>
</queries>
```

## 4. Register the screen

In the stack navigator that holds your main screens:

```tsx
import { AmrGameScreen } from './src/amrGame';

<Stack.Screen
  name="AmrGame"
  component={AmrGameScreen}
  options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }}
/>
```

If you use a typed `RootStackParamList`, add:

```ts
import type { AmrGameParams } from './src/amrGame';
// ...
AmrGame: AmrGameParams | undefined;
```

`gestureEnabled: false` stops an iOS edge swipe from closing the game by
accident. The game has its own close button (‹) on its home screen.

## 5. Add the button

```tsx
import { PlayAmrGameButton } from './src/amrGame';

<PlayAmrGameButton language={appLanguage} playerName={user?.firstName} userId={user?.id} />
```

Or use your own button:

```tsx
navigation.navigate('AmrGame', { language: 'hi', playerName: 'Asha' });
```

| Param | Values | Effect |
|---|---|---|
| `language` | `'en'`, `'hi'`, `'kn'` | The game opens in this language. If left out, the game asks the player the first time. |
| `playerName` | string (max 15 characters are used) | Player 1's name is filled in. The player can still change it. |
| `userId` | string | Logged-in user. Each finished game's points and win are saved for this user and synced. |

## 6. Start result sync after login

```tsx
import { startAmrGameSync } from './src/amrGame';

useEffect(() => {
  if (!user) return;
  return startAmrGameSync({
    baseUrl: API_URL,
    path: '/api/v1/snl/results',
    getToken: () => auth.getAccessToken(),
    getUserId: () => user.id,
  }); // the returned function stops sync (on logout)
}, [user]);
```

Each finished game sends `POST {baseUrl}{path}` with `Authorization: Bearer <token>` and
`{"userId","clientGameId","points","won"}`. Offline: results wait in SQLite and are sent
when the network or the app comes back. 2xx and 409 count as done.

## How it behaves

- **Saving.** Progress, stars, cards, streak and settings are saved in AsyncStorage,
  in keys starting with `amrsense-snl`. On logout you can call `clearAmrGameData()`.
- **Android back button.** Goes one screen back inside the game. During a game it
  saves and returns to the game's home. On the game's home screen it closes the game.
- **Closing.** The ‹ button on the game's home screen calls `navigation.goBack()`,
  or `onExit` if you render `<AmrGameScreen onExit={...} />` yourself.
- **Read aloud** uses `react-native-tts`. Hindi or Kannada works only if that
  voice is installed on the phone. If it is not, the game says so in its Settings.
- **Share** opens the phone's share sheet (WhatsApp etc.) with the result image
  or certificate.
- **Vibration.** Android gets the full patterns. iOS only has one fixed buzz, so
  the small per-square taps are skipped there.
- **Offline.** Nothing is downloaded. Sound and music are made in the page.

## Lint, format and tests

`amrGameHtml.ts` is one very long generated line. Keep it out of the tools:

`.eslintignore` and `.prettierignore`:

```
src/amrGame/amrGameHtml.ts
```

If a Jest test renders a screen that imports the game, mock the WebView:

```js
jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('react-native-share', () => ({ open: jest.fn() }));
```

## Updating the game later

In the `snake-ladder-amrsense` project:

```sh
npm run build:rn
```

This rebuilds `rn-integration/src/amrGame/amrGameHtml.ts`. Copy that one file
into the app again. The other files only change if the bridge changes.

`AMR_GAME_VERSION` (exported from `index.ts`) tells you which game version the
app contains.
