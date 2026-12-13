export function safeNext(value: string | null): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001f]/.test(value)
  )
    return '/';
  try {
    const url = new URL(value, 'https://fitmind.invalid');
    if (
      url.origin !== 'https://fitmind.invalid' ||
      url.pathname.startsWith('/login') ||
      url.pathname.startsWith('/auth')
    )
      return '/';
    return url.pathname + url.search + url.hash;
  } catch {
    return '/';
  }
}
