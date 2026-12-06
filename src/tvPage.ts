// Executed inside Chromium. Keep site handlers first for OK, media keys and
// text editing. Neither the bridge nor this script reads account storage.
export const tvPage = `
(() => {
  if (window.top !== window || location.origin !== 'https://web.stremio.com') return;
  const notify = (action) => window.ReactNativeWebView?.postMessage(action);
  const style = document.createElement('style');
  style.textContent = ':focus-visible { outline: 4px solid #ffde75 !important; outline-offset: -4px !important; }';
  const installFocusStyle = () => document.documentElement.appendChild(style);
  if (document.documentElement) installFocusStyle();
  else document.addEventListener('DOMContentLoaded', installFocusStyle, { once: true });
  const controls = 'a[href],button,input,textarea,select,[tabindex]';
  const editing = (node) => node?.matches('input,textarea,select,[contenteditable=true]');
  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const current = document.activeElement;
    if (event.key === 'Escape' || event.keyCode === 27) {
      event.preventDefault();
      if (event.repeat) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (editing(current)) current.blur();
      else if (['', '#', '#/', '#/board', '#/intro'].includes(location.hash.split('?')[0])) notify('menu');
      else if (history.length > 1) history.back();
      else location.replace('https://web.stremio.com/');
      return;
    }
    const directions = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
    const direction = directions[event.key];
    if (!direction || editing(current)) return;
    const dialogs = Array.from(document.querySelectorAll('dialog[open],[role=dialog]'));
    const scope = dialogs.reverse().find(node => node.getClientRects().length) || document;
    const rect = current?.getBoundingClientRect();
    const origin = current !== document.body && rect?.width && rect?.height && scope.contains(current);
    let best, min = Infinity;
    for (const node of scope.querySelectorAll(controls)) {
      if (node === current || node.tabIndex < 0 || node.closest('[inert],[hidden],[aria-hidden=true],[aria-disabled=true]') || node.disabled) continue;
      const box = node.getBoundingClientRect();
      const nodeStyle = getComputedStyle(node);
      if (!box.width || !box.height || nodeStyle.visibility !== 'visible' || nodeStyle.opacity === '0') continue;
      const x = box.left + box.width/2, y = box.top + box.height/2;
      if (!origin && (y < 0 || y > innerHeight || x < 0 || x > innerWidth)) continue;
      const dx = origin ? x - rect.left - rect.width/2 : x;
      const dy = origin ? y - rect.top - rect.height/2 : y;
      const forward = dx * direction[0] + dy * direction[1];
      if (origin && forward <= 1) continue;
      const cross = dx * direction[1] - dy * direction[0];
      const distance = origin ? forward*forward + 4*cross*cross : x*x + y*y;
      if (distance < min) { best = node; min = distance; }
    }
    if (best) {
      event.preventDefault();
      best.focus();
      best.scrollIntoView({block:'nearest', inline:'nearest'});
    }
  });
  document.addEventListener('error', event => {
    if (event.target instanceof HTMLMediaElement && event.target.error) {
      notify(event.target.error.code === 4 ? 'unsupported' : 'media-error');
    }
  }, true);
  document.addEventListener('playing', () => notify('playing'), true);
})();
true;`;
