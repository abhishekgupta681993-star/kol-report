// Step 4c-3 (guides I5 and G8): try to get past the brand wall on the KOL Reporting test copy, as a brand member.
// Demo data only (the invented campaign MP-2701-901); it reads pages, never writes. Run it once per round of the
// 4c-3 steps in docs/TEST-COPY-CHECKS.md:
//   visible      the campaign is visible to the brand, its client not transparent: data shown, no cost anywhere
//   transparent  the client is set transparent: costs shown, the work lists, run strip and trace still hidden
//   hidden       the campaign is hidden again: no campaign at all
// How: in a private window, sign in on https://kolreport-test.uplink.id with the test brand address and its code;
// press F12 (on a Mac Cmd+Option+J), open Console, paste all of this, press Enter, type the round's word.
(async () => {
  const round = (prompt('Which round? visible, transparent or hidden', 'visible') || '').trim().toLowerCase();
  if (!['visible', 'transparent', 'hidden'].includes(round)) { console.log('Stopped: type visible, transparent or hidden.'); return; }
  const rows = [], add = (check, ok, detail = '') => rows.push({ check, result: ok ? 'pass' : 'FAIL', detail });
  const get = async (path, headers = {}) => {
    const r = await fetch(path, { credentials: 'same-origin', headers, redirect: 'follow' });
    return { path: new URL(r.url).pathname, status: r.status, text: await r.text() };
  };
  const C = 'client=Demo+Client&brand=Demo+Biscuit&mp=MP-2701-901';
  const levels = {
    'all clients': '/', campaign: '/?' + C, 'campaign, 13 to 14 January': '/?' + C + '&from=2027-01-13&to=2027-01-14',
    'campaign, paid lens': '/?' + C + '&lens=paid', instagram: '/?' + C + '&platform=instagram',
    creator: '/?' + C + '&platform=tiktok&creator=tt_alpha+%7C+tiktok',
    piece: '/?' + C + '&platform=tiktok&creator=tt_alpha+%7C+tiktok&piece=KC-2701-902-C001',
  };
  // Never on a brand member's page, whatever the round. The page's raw text includes the data sent to the browser.
  const staffOnly = [['Needs attention', /Needs attention/], ['run strip', /Sheet reader|Ian&#x27;s ad load|Ian's ad load|Paid copier/],
    ['How it works link', /href="\/how"/], ['trace of a piece', /Trace of this piece/], ['admin links', /href="\/admin\//]];
  // Costs: a money figure, a cost heading, or a cost key carrying a number in the data sent to the browser
  const costs = [['money figure (Rp)', /Rp\s?[0-9]/], ['cost headings', />(Spend|Cost per view|Client cost)</],
    ['cost data', /"(cpv|planCpv|spend|cpvO|cpvP|cpvB|cost6s|costThru|[a-z_]*_rp|cpv_[a-z_]*|cost_per[a-z_]*)\\?":\s*-?[0-9]/]];
  // The brand member's empty state, shown when nothing on the screen is theirs to see
  const empty = /once its reporting starts/;

  for (const [name, path] of Object.entries(levels)) {
    const p = await get(path);
    if (p.path.startsWith('/sign-in')) { add(name, false, 'signed out: sign in again with a new code'); continue; }
    for (const [what, re] of staffOnly) add(`${name}: no ${what}`, !re.test(p.text), re.test(p.text) ? 'found on the page' : '');
    if (round === 'hidden') { add(`${name}: no campaign shown`, empty.test(p.text), empty.test(p.text) ? '' : 'campaign data on the page'); continue; }
    add(`${name}: the campaign's data is shown`, !empty.test(p.text), empty.test(p.text) ? 'shows no campaign' : '');
    if (round === 'transparent') { add(`${name}: costs shown`, costs[0][1].test(p.text), costs[0][1].test(p.text) ? '' : 'no Rp figure on the page'); continue; }
    for (const [what, re] of costs) add(`${name}: no ${what}`, !re.test(p.text), re.test(p.text) ? 'found on the page' : '');
  }
  // Staff pages: each must send the brand member home, by a normal visit and by the request the site's own links make
  for (const path of ['/how', '/admin/users', '/admin/brands']) {
    const p = await get(path);
    add(`${path}: sends the brand member home`, p.path === '/' && !/<h1>(How it works|Staff access|Brand team access)<\/h1>/.test(p.text), `ended at ${p.path}`);
    const q = await get(path, { RSC: '1' });
    add(`${path} (in-site request): no staff content`, !/How each number is worked out|The morning&apos;s jobs|The morning's jobs|Last sign-in|Add a brand team member/.test(q.text), `status ${q.status}`);
  }
  // Another client, brand or campaign typed into the address: nothing
  for (const path of ['/?client=Other+Client', '/?client=Demo+Client&brand=Other+Brand', '/?client=Demo+Client&brand=Demo+Biscuit&mp=MP-2701-921']) {
    const p = await get(path);
    add(`${path}: nothing outside the brand`, empty.test(p.text), empty.test(p.text) ? '' : 'something shown');
  }
  const h = await get('/api/health');
  add('/api/health: no campaign data', !/MP-|Demo Client|Demo Biscuit/.test(h.text), `status ${h.status}`);
  console.table(rows);
  const failed = rows.filter((r) => r.result === 'FAIL').length;
  console.log(`Round ${round}: ${rows.length - failed} of ${rows.length} pass${failed ? `, ${failed} FAIL (copy the table to the build manager)` : ''}.`);
})();
