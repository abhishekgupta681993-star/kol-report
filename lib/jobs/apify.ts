// The Apify side of the fetcher (docs/SPEC-DATA-JOBS.md part 5). The job reaches Apify only through ApifyClient
// (spec 9.2): the tests pass a fixture version, the VPS the real one below. The company key APIFY_TOKEN goes in the
// Authorization header, never in an address, a log or a table (5.1, G8).

export type Platform = "tiktok" | "instagram";

/** A run as the fetcher needs it. status is Apify's own word (READY, RUNNING, SUCCEEDED, FAILED, ...). */
export type ApifyRun = {
  id: string;
  status: string;
  datasetId: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  usageTotalUsd: number | null;
};

export type Webhook = { url: string; secret: string };

export interface ApifyClient {
  start(platform: Platform, input: Record<string, unknown>, webhook: Webhook): Promise<ApifyRun>;
  run(runId: string): Promise<ApifyRun>;
  abort(runId: string): Promise<ApifyRun>;
  /** Every item of a dataset, read in pages (5.2.2). */
  items(datasetId: string): Promise<Record<string, unknown>[]>;
  /** The input the run was started with (its key-value store record INPUT). */
  input(runId: string): Promise<Record<string, unknown>>;
}

export const ACTORS: Record<Platform, string> = {
  tiktok: "clockworks~tiktok-scraper",
  instagram: "apify~instagram-reel-scraper",
};

/** The exact input of 5.1, nothing else. */
export function actorInput(platform: Platform, links: string[]): Record<string, unknown> {
  if (platform === "tiktok") {
    return {
      postURLs: links,
      scrapeRelatedVideos: false,
      shouldDownloadVideos: false,
      shouldDownloadCovers: false,
      shouldDownloadSlideshowImages: false,
      shouldDownloadAvatars: false,
      shouldDownloadMusicCovers: false,
      downloadSubtitlesOptions: "NEVER_DOWNLOAD_SUBTITLES",
      commentsPerPost: 0,
    };
  }
  return { username: links, includeSharesCount: false, includeTranscript: false, includeDownloadedVideo: false };
}

/** The links a run was sent, from its input (TikTok postURLs, Instagram username). */
export function linksOfInput(platform: Platform, input: Record<string, unknown>): string[] {
  const v = input[platform === "tiktok" ? "postURLs" : "username"];
  return Array.isArray(v) ? v.map(String) : [];
}

/** The four events of 5.1, to <AUTH_URL>/api/jobs/apify-webhook, CRON_SECRET in the Authorization header. */
export function adHocWebhooks(w: Webhook) {
  return [{
    eventTypes: ["ACTOR.RUN.SUCCEEDED", "ACTOR.RUN.FAILED", "ACTOR.RUN.TIMED_OUT", "ACTOR.RUN.ABORTED"],
    requestUrl: w.url,
    headersTemplate: JSON.stringify({ Authorization: `Bearer ${w.secret}` }),
  }];
}

const API = "https://api.apify.com/v2";
const PAGE = 1000;

function toRun(d: Record<string, unknown>): ApifyRun {
  return {
    id: String(d.id),
    status: String(d.status ?? ""),
    datasetId: (d.defaultDatasetId as string) ?? null,
    startedAt: (d.startedAt as string) ?? null,
    finishedAt: (d.finishedAt as string) ?? null,
    usageTotalUsd: typeof d.usageTotalUsd === "number" ? d.usageTotalUsd : null,
  };
}

export function apifyHttp(token = process.env.APIFY_TOKEN): ApifyClient {
  if (!token || !token.trim()) throw new Error("APIFY_TOKEN is not set (the company Apify key, in the settings file).");
  const headers = { Authorization: `Bearer ${token.trim()}`, "Content-Type": "application/json" };
  async function call(path: string, init: RequestInit = {}): Promise<unknown> {
    const res = await fetch(`${API}${path}`, { ...init, headers: { ...headers, ...(init.headers ?? {}) } });
    // The message names the path and the status only: never the key (G8).
    if (!res.ok) throw new Error(`Apify answered ${res.status} for ${path.split("?")[0]}`);
    return res.json();
  }
  const data = (x: unknown) => (x as { data: Record<string, unknown> }).data;
  return {
    async start(platform, input, webhook) {
      // Apify takes ad hoc webhooks as a base64 JSON query parameter: the only part of the address that is ours
      // (the CRON_SECRET inside it travels to Apify over HTTPS; the Apify key stays in the header).
      const hooks = Buffer.from(JSON.stringify(adHocWebhooks(webhook))).toString("base64");
      return toRun(data(await call(`/acts/${ACTORS[platform]}/runs?webhooks=${encodeURIComponent(hooks)}`, {
        method: "POST", body: JSON.stringify(input),
      })));
    },
    async run(runId) {
      return toRun(data(await call(`/actor-runs/${encodeURIComponent(runId)}`)));
    },
    async abort(runId) {
      return toRun(data(await call(`/actor-runs/${encodeURIComponent(runId)}/abort`, { method: "POST" })));
    },
    async items(datasetId) {
      const out: Record<string, unknown>[] = [];
      for (let offset = 0; ; offset += PAGE) {
        const page = (await call(`/datasets/${encodeURIComponent(datasetId)}/items?clean=true&format=json&offset=${offset}&limit=${PAGE}`)) as Record<string, unknown>[];
        out.push(...page);
        if (page.length < PAGE) return out;
      }
    },
    async input(runId) {
      const r = data(await call(`/actor-runs/${encodeURIComponent(runId)}`));
      return (await call(`/key-value-stores/${encodeURIComponent(String(r.defaultKeyValueStoreId))}/records/INPUT`)) as Record<string, unknown>;
    },
  };
}
