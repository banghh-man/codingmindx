"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { normalizeCountry } from "@/lib/analytics-country";
import {
  eventNames,
  flagNames,
  type ActivityInput,
} from "@/lib/admin/analytics-model";

type Context = Pick<
  ActivityInput,
  "pathname" | "visitor" | "session" | "page" | "referrer" | "utm"
>;
let context: Context | undefined;
let initialContext: Context | undefined;
let lastPage: string | undefined;
let fallbackVisitor: string | undefined;
let fallbackSession: string | undefined;
let countryLookup: Promise<string | undefined> | undefined;
const resolvedCountries = new Map<string, string>();
const exposedFeatures = new Set<string>();
const idPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function uuid() {
  if (globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getContext(pathname = window.location.pathname): Context {
  if (context?.pathname === pathname) return context;
  let visitor = (fallbackVisitor ??= uuid());
  let session = (fallbackSession ??= uuid());
  let referrer = "";
  try {
    referrer = new URL(document.referrer).origin;
  } catch {
    /* Direct navigation. */
  }
  let utm: Record<string, string> = {};
  const params = new URLSearchParams(window.location.search);
  for (const key of ["source", "medium", "campaign", "term", "content"]) {
    const value = params.get("utm_" + key);
    if (value) utm[key] = value;
  }
  try {
    const storedVisitor = localStorage.getItem("coding-space-visitor");
    if (storedVisitor && idPattern.test(storedVisitor)) visitor = storedVisitor;
    localStorage.setItem("coding-space-visitor", visitor);
    const previous = JSON.parse(
      sessionStorage.getItem("coding-space-session") || "null",
    );
    if (
      previous &&
      typeof previous.id === "string" &&
      idPattern.test(previous.id) &&
      Date.now() - previous.at < 30 * 60 * 1000
    ) {
      session = previous.id;
      referrer = previous.referrer;
      if (!Object.keys(utm).length) utm = previous.utm ?? {};
    } else session = uuid();
    sessionStorage.setItem(
      "coding-space-session",
      JSON.stringify({ id: session, at: Date.now(), referrer, utm }),
    );
  } catch {
    /* Private browsing can disable storage. */
  }
  context = { pathname, visitor, session, page: uuid(), referrer, utm };
  initialContext ??= context;
  return context;
}

function cachedCountry(session: string) {
  const known = resolvedCountries.get(session);
  if (known) return known;
  try {
    const cached = JSON.parse(
      sessionStorage.getItem("coding-space-country") || "null",
    );
    if (cached?.session === session && Date.now() - cached.at < 30 * 60 * 1000)
      return normalizeCountry(cached.code);
  } catch {
    /* Storage may be unavailable. */
  }
}

async function updateCountry(activity: ActivityInput, serverCountry: unknown) {
  let code = normalizeCountry(serverCountry) ?? cachedCountry(activity.session);
  if (!code) {
    // This endpoint resolves the visitor's public IP in the visitor's browser.
    countryLookup ??= fetch("https://api.country.is/", {
      signal: AbortSignal.timeout(3000),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    })
      .then(async (response) =>
        response.ok
          ? normalizeCountry((await response.json()).country)
          : undefined,
      )
      .catch(() => undefined);
    code = await countryLookup;
  }
  if (!code) return;
  resolvedCountries.set(activity.session, code);
  try {
    sessionStorage.setItem(
      "coding-space-country",
      JSON.stringify({ session: activity.session, code, at: Date.now() }),
    );
  } catch {
    /* In-memory caching still applies. */
  }
  if (!normalizeCountry(serverCountry))
    send({ ...activity, kind: "country", country: code });
}

function send(activity: ActivityInput) {
  void fetch("/api/visits", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...activity,
      country: activity.country ?? cachedCountry(activity.session),
    }),
    keepalive: true,
  })
    .then(async (response) => {
      if (activity.kind === "page" && response.ok) {
        const data = await response.json();
        await updateCountry(activity, data.country);
      }
    })
    .catch(() => {});
}

export function trackEvent(name: (typeof eventNames)[number]) {
  send({ ...getContext(), kind: "event", name });
}

export function trackFeature(name: (typeof flagNames)[number]) {
  const page = getContext();
  const key = `${page.page}/${name}`;
  if (exposedFeatures.has(key)) return;
  exposedFeatures.add(key);
  send({ ...page, kind: "flag", name });
}

const reportVital: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  const soft = String(metric.navigationType).includes("soft");
  const page = soft ? getContext() : (initialContext ?? getContext());
  send({
    ...page,
    kind: "vital",
    name: metric.name,
    metricId: metric.id,
    value: metric.value,
    navigation: soft ? "soft" : "hard",
  });
};

export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || lastPage === pathname) return;
    lastPage = pathname;
    send({ ...getContext(pathname), kind: "page" });
  }, [pathname]);
  useReportWebVitals(reportVital);
  return null;
}
