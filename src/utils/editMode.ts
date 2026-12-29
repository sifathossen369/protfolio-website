/**
 * Controls portfolio customization mode (?edit=1) so everyday visitors and recruiters
 * experience a clean, final portfolio while the owner can unlock inline editing anytime.
 */
export function isEditModeEnabled(search: string): boolean {
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    return params.get('edit') === '1';
  } catch {
    return false;
  }
}

export function buildEditModeUrl(currentHref: string, enable: boolean): string {
  try {
    const url = new URL(currentHref);
    if (enable) {
      url.searchParams.set('edit', '1');
    } else {
      url.searchParams.delete('edit');
    }
    return url.toString();
  } catch {
    return enable ? '?edit=1' : '?';
  }
}
