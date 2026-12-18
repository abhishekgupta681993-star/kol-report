/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script */
// Step 4a-2 (guide M2): reads the weekend's run log of the test copy, as Ian pastes it with secrets blanked:
//   journalctl -u 'kolreport*' --since "3 days ago" -o short-iso > runs.txt
//   node test/tools/read-run-log.js runs.txt
// One table per morning: each job's runs, results and last line, against what the timers should have done
// (scripts/vps/systemd; spec G17). It reads only the one line scripts/run-job.ts writes per run.
const LABELS = { 'sheet reader': 'sheet_reader', 'Apify fetcher': 'fetcher', 'Apify fetcher, 30-minute check': 'fetch_check',
  'paid copier': 'paid_copier', merge: 'merge' };
// Runs a morning should hold (00:00 to 23:59 WIB): sheet reader once from 00:05; the fetcher at least once (after the
// reader, or its timer at 00:30 and 01:00, a second run then logging "skipped: already running" or nothing to do);
// the 30-minute check every 15 minutes from 00:30 to 02:30 (9 runs); the paid copier 06:30 and every 30 minutes
// from 07:00 to 23:30 (35 runs); the merge after the fetcher and after the paid copier, once built (4b-2)
const EXPECT = { sheet_reader: [1, 1], fetcher: [1, 4], fetch_check: [9, 9], paid_copier: [35, 35], merge: [0, 99] };

function parse(text) {
  const runs = [];
  for (const line of text.split(/\r?\n/)) {
    // short-iso: 2026-12-19T00:05:03+0700 host run-job.sh[123]: sheet reader: ok, ...
    const m = line.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2})?\S*\s+\S+\s+[^:]+:\s+(.+?): (ok|partial|failed|skipped), (.*)$/);
    if (!m || !LABELS[m[3]]) continue;
    runs.push({ day: m[1], time: m[2], job: LABELS[m[3]], result: m[4], detail: m[5] });
  }
  return runs;
}

function report(runs) {
  const days = [...new Set(runs.map((r) => r.day))].sort(), out = [];
  for (const day of days) {
    const of = runs.filter((r) => r.day === day);
    // The first and last days of the log are part days (timers on from Friday evening; log taken on Monday morning)
    const part = days.length > 1 && (day === days[0] || day === days[days.length - 1]);
    for (const job of Object.keys(EXPECT)) {
      const rs = of.filter((r) => r.job === job), n = rs.length, [lo, hi] = EXPECT[job];
      const results = {}; rs.forEach((r) => { results[r.result] = (results[r.result] || 0) + 1; });
      const first = rs[0], last = rs[n - 1], reader = of.find((r) => r.job === 'sheet_reader');
      const flags = [];
      const want = `expected ${lo === hi ? lo : `${lo} to ${hi}`} run${hi === 1 ? '' : 's'}`;
      if (n > hi || (n < lo && !part)) flags.push(want);
      if (results.failed) flags.push(`${results.failed} failed`);
      if (job === 'fetcher' && first && reader && first.time < reader.time) flags.push('ran before the sheet reader');
      out.push({ day, job, runs: n, first: first ? first.time : '', results: Object.entries(results).map(([k, v]) => `${k} ${v}`).join(', '),
        last: last ? last.detail.slice(0, 120) : '', check: flags.length ? flags.join('; ') : n < lo ? 'part day' : 'as expected' });
    }
  }
  return out;
}

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('Usage: node test/tools/read-run-log.js runs.txt'); process.exit(2); }
  const rows = report(parse(require('fs').readFileSync(file, 'utf8')));
  if (!rows.length) { console.log('No run lines found: was the log taken with -o short-iso?'); process.exit(1); }
  console.log('| Day | Job | Runs | First | Results | Last line | Check |\n|---|---|---|---|---|---|---|');
  for (const r of rows) console.log(`| ${r.day} | ${r.job} | ${r.runs} | ${r.first} | ${r.results} | ${r.last.replace(/\|/g, '/')} | ${r.check} |`);
  const bad = rows.filter((r) => r.check !== 'as expected' && r.check !== 'part day').length;
  console.log(bad ? `\n${bad} line(s) need a look.` : '\nEvery morning ran as expected.');
}
module.exports = { parse, report, EXPECT };
