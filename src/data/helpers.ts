export const TODO_PREFIX = 'TODO_';

export function isTodo(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.startsWith(TODO_PREFIX);
}

export function displayValue(value: string | undefined | null, fallback = 'Details soon'): string {
  return isTodo(value) ? fallback : (value as string);
}
