// Full-screen AMRsense Snake & Ladder game. Works offline: the whole game is bundled
// in amrGameHtml.ts and runs in a WebView. Register it as a screen in your navigator.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useNavigation, useRoute, type RouteProp, type ParamListBase } from '@react-navigation/native';
import { AMR_GAME_HTML } from './amrGameHtml';
import { handleGameMessage, loadGameStore, stopGameSpeech, type AmrGameLanguage } from './amrGameBridge';
import { saveGameResult } from './amrGameResults';

export type AmrGameParams = {
  /** Game language. Pass the app's current language; if left out, the game asks the player. */
  language?: AmrGameLanguage;
  /** Shown as Player 1's name (the player can still change it). */
  playerName?: string;
  /** Logged-in AMRsense user id. Each finished game's points and win are saved for this user and synced. */
  userId?: string;
};

export type AmrGameScreenProps = AmrGameParams & {
  /** Called when the player closes the game. Defaults to navigation.goBack(). */
  onExit?: () => void;
};

const CREAM = '#fdf8ef';

// JSON that is safe to place inside a <script> tag.
const safeJson = (v: unknown) =>
  JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export default function AmrGameScreen(props: AmrGameScreenProps) {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<ParamListBase, string>>();
  const params = (route?.params ?? {}) as AmrGameParams;
  const language = props.language ?? params.language;
  const playerName = props.playerName ?? params.playerName;
  const userId = props.userId ?? params.userId;
  const { onExit } = props;

  const webRef = useRef<WebView>(null);
  const [store, setStore] = useState<Record<string, string> | null>(null);

  // Saved progress is read before the page starts, so the game opens where the player left it.
  useEffect(() => {
    let live = true;
    loadGameStore()
      .then((s) => live && setStore(s))
      .catch(() => live && setStore({}));
    return () => {
      live = false;
      stopGameSpeech();
    };
  }, []);

  const exit = useCallback(() => {
    stopGameSpeech();
    if (onExit) onExit();
    else if (navigation.canGoBack()) navigation.goBack();
  }, [navigation, onExit]);

  // Android back button: the game goes one screen back; on its home screen it closes.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!webRef.current) {
        exit();
        return true;
      }
      webRef.current.injectJavaScript(
        'if (window.__amrBack) { window.__amrBack(); } else { window.ReactNativeWebView.postMessage(JSON.stringify({ source: "amrsense-game", type: "exit" })); } true;'
      );
      return true;
    });
    return () => sub.remove();
  }, [exit]);

  // The saved data and settings are written into the page itself (no timing issues).
  const html = useMemo(() => {
    if (!store) return null;
    const boot = `<script>window.__AMRSENSE_STORE__=${safeJson(store)};window.__AMRSENSE_CONFIG__=${safeJson({ language, playerName })};</script>`;
    return AMR_GAME_HTML.replace('<head>', `<head>${boot}`);
    // Built once per visit; changing props later must not reload the game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store]);

  const reply = useCallback((id: number, value: unknown) => {
    webRef.current?.injectJavaScript(`window.__amrReply && window.__amrReply(${id}, ${safeJson(value ?? null)}); true;`);
  }, []);

  // Saved to SQLite first (works offline), then synced to the server automatically.
  const onResult = useCallback(
    (r: { clientGameId: string; points: number; won: boolean }) => {
      if (!userId) {
        console.warn('AmrGameScreen: no userId given, game result not saved');
        return;
      }
      saveGameResult({ userId, ...r }).catch((err) => console.warn('AmrGameScreen: could not save game result', err));
    },
    [userId]
  );

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => handleGameMessage(e.nativeEvent.data, { reply, onExit: exit, onResult }),
    [reply, exit, onResult]
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />
      {html ? (
        <WebView
          ref={webRef}
          source={{ html, baseUrl: '' }}
          originWhitelist={['*']}
          onMessage={onMessage}
          javaScriptEnabled
          domStorageEnabled
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          setSupportMultipleWindows={false}
          textZoom={100}
          overScrollMode="never"
          bounces={false}
          scrollEnabled
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          startInLoadingState
          renderLoading={() => <Loading />}
          style={styles.web}
        />
      ) : (
        <Loading />
      )}
    </SafeAreaView>
  );
}

function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color="#12855f" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CREAM },
  web: { flex: 1, backgroundColor: CREAM },
  loading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: CREAM }
});
