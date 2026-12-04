import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {WebView} from '@amazon-devices/webview';
import {HOME_SOURCE, isHostedPage, loadState, TEST_SOURCE} from './policy';
import type {LoadState} from './policy';
import {tvPage} from './tvPage';

type Screen = 'home' | 'clip' | 'menu';
type ActionProps = {label: string; run: () => void; preferred?: boolean};

function Action({label, run, preferred}: ActionProps) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={run}
      hasTVPreferredFocus={preferred}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.button, focused && styles.focused]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function Browser({clip, menu}: {clip: boolean; menu: () => void}) {
  const [status, setStatus] = useState<LoadState>('loading');
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState('');
  const update = (next: LoadState) =>
    setStatus((previous) => loadState(previous, next));
  useEffect(() => {
    if (status !== 'loading') {
      return;
    }
    const timeout = setTimeout(() => setStatus('error'), 45000);
    return () => clearTimeout(timeout);
  }, [attempt, status]);
  useEffect(() => {
    if (!notice) {
      return;
    }
    const timeout = setTimeout(() => setNotice(''), 8000);
    return () => clearTimeout(timeout);
  }, [notice]);
  // While Chromium is ready its Escape handler owns Back. During load or a
  // network failure a native handler still offers a route out.
  useEffect(() => {
    if (status === 'ready') {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        menu();
        return true;
      },
    );
    return () => subscription.remove();
  }, [status, menu]);

  if (status === 'error') {
    return (
      <View style={styles.panel}>
        <Text style={styles.title}>Stremio Web couldn’t load</Text>
        <Text style={styles.description}>
          Check your connection, then try again.
        </Text>
        <Action
          preferred
          label="Retry"
          run={() => {
            setAttempt((value) => value + 1);
            setStatus('loading');
            setNotice('');
          }}
        />
        <Action label="Back to VELO" run={menu} />
      </View>
    );
  }
  return (
    <View style={styles.frame}>
      <WebView
        key={attempt}
        hasTVPreferredFocus
        source={clip ? TEST_SOURCE : HOME_SOURCE}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled={false}
        allowFileAccess={false}
        mixedContentMode="never"
        allowsDefaultMediaControl
        mediaPlaybackRequiresUserAction={false}
        allowSystemKeyEvents={status === 'ready'}
        injectedJavaScriptBeforeContentLoaded={tvPage}
        onLoadStart={() => update('loading')}
        onLoad={() => update('ready')}
        onError={() => update('error')}
        onHttpError={({nativeEvent}) => {
          if (nativeEvent.isMainFrame) {
            update('error');
          }
        }}
        onShouldStartLoadWithRequest={({url}) => isHostedPage(url)}
        onCloseWindow={menu}
        onMessage={({nativeEvent}) => {
          if (!isHostedPage(nativeEvent.url)) {
            return;
          }
          switch (nativeEvent.data) {
            case 'menu':
              menu();
              break;
            case 'unsupported':
              setNotice(
                'Unsupported media format. Try an HTTPS H.264/AAC stream.',
              );
              break;
            case 'media-error':
              setNotice(
                'Playback failed. Check the connection or choose another stream.',
              );
              break;
            case 'playing':
              setNotice('');
              break;
          }
        }}
      />
      {status === 'loading' && (
        <View pointerEvents="none" style={styles.overlay}>
          <ActivityIndicator color="#ffde75" />
          <Text style={styles.description}>Opening Stremio Web…</Text>
        </View>
      )}
      {notice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>
          {notice}
        </Text>
      ) : null}
    </View>
  );
}

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  if (screen !== 'menu') {
    return <Browser clip={screen === 'clip'} menu={() => setScreen('menu')} />;
  }
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>VELO</Text>
      <Action
        preferred
        label="Open Stremio Web"
        run={() => setScreen('home')}
      />
      <Action label="Play Sintel test trailer" run={() => setScreen('clip')} />
      <Action label="Exit" run={() => BackHandler.exitApp()} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {flex: 1, backgroundColor: '#101820'},
  panel: {
    flex: 1,
    backgroundColor: '#101820',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#101820',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {fontSize: 36, fontWeight: 'bold', color: 'white', marginBottom: 16},
  description: {fontSize: 24, color: 'white', marginVertical: 16},
  button: {
    backgroundColor: '#e8edf0',
    paddingHorizontal: 24,
    paddingVertical: 12,
    margin: 6,
    borderWidth: 4,
    borderColor: '#e8edf0',
    borderRadius: 6,
  },
  focused: {backgroundColor: '#ffde75', borderColor: '#ffae30'},
  buttonText: {color: '#101820', fontSize: 24},
  notice: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    color: 'white',
    backgroundColor: '#263342',
    padding: 16,
    fontSize: 20,
  },
});
