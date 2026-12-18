// A fixture version of the Apify client (spec part 9.2), from test/fixtures/apify/runs.json. Invented data only.
// Each start takes the next fixture run of that morning and platform, in order. A run is RUNNING until the test ends
// it; a run whose status_at_30_minutes is RUNNING never ends by itself (the 30-minute check must abort it).
import type { ApifyClient, ApifyRun, Platform, Webhook } from "../../lib/jobs/apify";
import { fixtureJson } from "./fixture-sources";

type FxRun = {
  morning: number; platform: Platform; attempt: number; runId: string; datasetId: string;
  status_at_30_minutes: string; status: string; usageTotalUsd: number; items: string | null;
};
type State = { fx: FxRun; id: string; datasetId: string; status: string; input: Record<string, unknown>; webhook: Webhook; startedAt: string; finishedAt: string | null };

export const fixtureRuns = () => fixtureJson<{ runs: FxRun[] }>("apify/runs.json").runs;

export class FakeApify implements ApifyClient {
  runs = new Map<string, State>();
  started: string[] = [];
  /** Runs that stay RUNNING whatever the fixture says (to test a second attempt that times out). */
  neverEnd = new Set<string>();

  private used = new Set<string>();

  /** prefix: put before each run and dataset id, for a fake used on a day other than its fixture morning. */
  constructor(private morning: number, private day: string, private prefix = "") {}

  async start(platform: Platform, input: Record<string, unknown>, webhook: Webhook): Promise<ApifyRun> {
    const fx = fixtureRuns().find((r) => r.morning === this.morning && r.platform === platform && !this.used.has(r.runId));
    if (!fx) throw new Error(`no fixture run left for morning ${this.morning} ${platform}`);
    this.used.add(fx.runId);
    const id = this.prefix + fx.runId;
    const startedAt = `${this.day}T${fx.attempt === 1 ? "00:15" : "00:45"}:00+07:00`;
    this.runs.set(id, { fx, id, datasetId: this.prefix + fx.datasetId, status: "RUNNING", input: structuredClone(input), webhook, startedAt, finishedAt: null });
    this.started.push(id);
    return this.view(id);
  }

  /** The run ends as the fixture says, unless the fixture says it is still going at 30 minutes. */
  end(runId: string) {
    const s = this.runs.get(runId)!;
    if (s.fx.status_at_30_minutes === "RUNNING" || this.neverEnd.has(runId)) return false;
    s.status = s.fx.status;
    s.finishedAt = `${this.day}T${s.fx.attempt === 1 ? "00:19" : "00:49"}:00+07:00`;
    return true;
  }

  private view(runId: string): ApifyRun {
    const s = this.runs.get(runId)!;
    const ended = s.status !== "RUNNING";
    return {
      id: runId, status: s.status, datasetId: s.datasetId, startedAt: s.startedAt, finishedAt: s.finishedAt,
      usageTotalUsd: ended ? s.fx.usageTotalUsd : null,
    };
  }

  async run(runId: string) { return this.view(runId); }

  async abort(runId: string) {
    const s = this.runs.get(runId)!;
    s.status = "ABORTED";
    s.finishedAt = `${this.day}T${s.fx.attempt === 1 ? "00:45" : "01:15"}:01+07:00`;
    return this.view(runId);
  }

  async items(datasetId: string) {
    const s = [...this.runs.values()].find((x) => x.datasetId === datasetId)!;
    return s.fx.items && s.status !== "RUNNING" && s.status !== "ABORTED" ? fixtureJson<Record<string, unknown>[]>(s.fx.items) : [];
  }

  async input(runId: string) { return structuredClone(this.runs.get(runId)!.input); }
}
