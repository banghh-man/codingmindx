import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { lock } from "proper-lockfile";

export type Analytics = {
  since: string;
  total: number;
  hours: number[];
  accounts: Record<string, number>;
  sections: Record<string, number>;
};

const directory = path.join(process.env.MICROLAB_DATA_DIR || path.join(process.cwd(), ".microlab-data"), "analytics");
const filename = path.join(directory, "visits.json");

export async function readAnalytics(): Promise<Analytics | null> {
  try {
    return JSON.parse(await readFile(filename, "utf8")) as Analytics;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function recordVisit(section: string, accountId?: string) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const release = await lock(directory, { retries: { retries: 12, minTimeout: 25, maxTimeout: 300 } });
  const temporary = filename + "." + randomUUID() + ".tmp";
  try {
    const now = new Date();
    const data = (await readAnalytics()) ?? { since: now.toISOString(), total: 0, hours: Array<number>(24).fill(0), accounts: {}, sections: {} };
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Ho_Chi_Minh" }).format(now));
    data.total++;
    data.hours[hour]++;
    data.sections[section] = (data.sections[section] ?? 0) + 1;
    if (accountId) data.accounts[accountId] = (data.accounts[accountId] ?? 0) + 1;
    await writeFile(temporary, JSON.stringify(data), { mode: 0o600 });
    await rename(temporary, filename);
  } finally {
    await rm(temporary, { force: true });
    await release();
  }
}