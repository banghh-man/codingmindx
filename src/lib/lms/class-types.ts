export type SiClass = { id: string; name: string; centre?: string; status?: string };

export function isSiClassCode(code: string) {
  return /(?:^|[^A-Z0-9])SI(?=\d|[^A-Z]|$)/.test(code.toUpperCase());
}
