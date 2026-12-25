const regions = new Intl.DisplayNames(["en"], {
  type: "region",
  fallback: "none",
});

export function normalizeCountry(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || ["XX", "ZZ", "T1", "EU", "UN"].includes(code))
    return;
  return regions.of(code) ? code : undefined;
}
