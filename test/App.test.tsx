import React from 'react';
import {act, fireEvent, render} from '@testing-library/react-native';
import {App} from '../src/App';
import {HOME_URL} from '../src/policy';

jest.mock('@amazon-devices/webview', () => {
  const {View} = require('react-native');
  return {WebView: (props: object) => <View {...props} testID="browser" />};
});

it('opens the hosted page with scoped storage and user-visible loading', () => {
  const ui = render(<App />);
  const browser = ui.getByTestId('browser');
  expect(browser.props.source.uri).toBe(HOME_URL);
  expect(browser.props.allowSystemKeyEvents).toBe(true);
  expect(browser.props.domStorageEnabled).toBe(true);
  expect(browser.props.thirdPartyCookiesEnabled).toBe(false);
  expect(browser.props.mixedContentMode).toBe('never');
  expect(browser.props.allowFileAccess).toBe(false);
  expect(ui.getByText('Opening Stremio Web…')).toBeTruthy();
  fireEvent(browser, 'load');
  expect(ui.queryByText('Opening Stremio Web…')).toBeNull();
});

it('recovers from a main-frame HTTP failure and ignores subresource HTTP errors', () => {
  const ui = render(<App />);
  const browser = ui.getByTestId('browser');
  fireEvent(browser, 'httpError', {nativeEvent: {isMainFrame: false}});
  expect(ui.queryByText('Retry')).toBeNull();
  fireEvent(browser, 'httpError', {nativeEvent: {isMainFrame: true}});
  expect(ui.queryByTestId('browser')).toBeNull();
  fireEvent.press(ui.getByText('Retry'));
  expect(ui.getByTestId('browser').props.source.uri).toBe(HOME_URL);
});

it('offers recovery when the browser is offline or the initial load times out', () => {
  jest.useFakeTimers();
  try {
    const ui = render(<App />);
    act(() => {
      jest.advanceTimersByTime(45000);
    });
    fireEvent.press(ui.getByText('Retry'));
    fireEvent(ui.getByTestId('browser'), 'error');
    fireEvent.press(ui.getByText('Back to VELO'));
    expect(ui.getByText('Exit')).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});

it('accepts only recognized first-party messages and opens the test route on selection', () => {
  const ui = render(<App />);
  const browser = ui.getByTestId('browser');
  const message = (url: string, data: string) =>
    fireEvent(browser, 'message', {nativeEvent: {url, data}});
  message('https://example.org/', 'menu');
  message(HOME_URL, 'unknown');
  expect(ui.queryByText('Exit')).toBeNull();
  message(HOME_URL, 'unsupported');
  expect(ui.getByText(/Unsupported media/)).toBeTruthy();
  message(HOME_URL, 'playing');
  expect(ui.queryByText(/Unsupported media/)).toBeNull();
  message(HOME_URL, 'menu');
  fireEvent.press(ui.getByText('Play Sintel test trailer'));
  expect(ui.getByTestId('browser').props.source.uri).toContain('#/player/');
});
