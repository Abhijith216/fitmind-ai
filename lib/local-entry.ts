import { safeNext } from './auth';
export function enterLocalWorkspace(next = '/#workspace') {
  document.cookie = `guest_mode=true; path=/; max-age=2592000; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
  const destination = new URL(safeNext(next), window.location.origin);
  if (
    destination.pathname === window.location.pathname &&
    destination.search === window.location.search
  ) {
    // A hash-only navigation would leave the anonymous provider mounted.
    window.history.replaceState(window.history.state, '', destination.href);
    window.location.reload();
    return;
  }
  window.location.assign(destination.href);
}
