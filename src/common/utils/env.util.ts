/**
 * Trims an environment/config value and discards placeholder values.
 */
export function cleanEnvValue(
  value?: string | null,
  placeholderPrefixes: string[] = ['your_'],
): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) {
    return undefined;
  }

  if (placeholderPrefixes.some((prefix) => trimmed.startsWith(prefix))) {
    return undefined;
  }

  return trimmed;
}

/**
 * Parses a comma-separated configuration string into a trimmed, non-empty list.
 */
export function parseCommaSeparatedList(raw?: string | null): string[] {
  if (!raw) {
    return [];
  }

  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
