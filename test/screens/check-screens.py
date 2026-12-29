# 2j-4: the screens against the known totals. Expected figures are worked out here from test/KNOWN-TOTALS.md
# (whole campaign, 14 January) and from the seed's piece_daily rows (date range, rules R2 to R5), never from the
# database's views or functions. Demo data.
import json, re, math
from datetime import date
import os, sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
KT=open(R+'test/KNOWN-TOTALS.md').read()
S=json.load(open(R+'test/seed/test-campaign.json'))['tables']
D=json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'screens.json'))
num=lambda s: None if s.strip()=='empty' else float(s.replace(',',''))
sec2=KT[KT.index('## 2. piece_daily'):KT.index('## 3.')]
cols=['views','src','state','vpaid','vorg','eng','epaid','eorg','spend','cost']
W={}
for line in sec2.splitlines():
    m=re.match(r'\| (KC-\S+) \|(.*)\|$',line)
    if m:
        c=[x.strip() for x in m.group(2).split('|')]
        r=dict(zip(cols,c))
        for k in ['views','vpaid','vorg','eng','epaid','eorg','spend','cost']: r[k]=num(r[k])
        W[m.group(1)]=r
SUMS=set(W)
PC={p['content_code']:p for p in S['pieces']}
creator=lambda cc: PC[cc]['creator_key'].split(' | ')[0]
platform=lambda cc: PC[cc]['platform']
PD={(r['content_code'],r['date']):r for r in S['piece_daily']}
FROM,TO=date(2027,1,13),date(2027,1,14)
def rng(cc):
    p=PC[cc]; X=date.fromisoformat(p['date_posted'])
    e=PD.get((cc,TO.isoformat()))
    if e is None or X>TO: return None
    zero=X>=FROM; b=PD.get((cc,'2027-01-12'))
    fromzero= zero or b is None or b['views_total'] is None
    def df(k):
        if e[k] is None: return None
        if fromzero: return e[k]
        return None if b[k] is None else e[k]-b[k]
    out=dict(views=df('views_total'),state=e['paid_state'])
    known=e['paid_state'] in ('not boosted','paid in')
    out['vorg']=df('views_organic') if known else None
    out['vpaid']=df('views_paid') if known else None
    out['eorg']=df('eng_organic') if known else None
    out['epaid']=df('eng_paid') if known else None
    out['spend']=e['paid_spend_rp'] if zero or b is None else e['paid_spend_rp']-(b['paid_spend_rp'] or 0)
    out['cost']=e['creator_cost_rp'] if zero else round(e['creator_cost_rp']-((b or {}).get('creator_cost_rp') or 0),2)
    return out
def agg(rows):
    s=lambda xs: sum(x for x in xs if x is not None) if any(x is not None for x in xs) else None
    t={}
    t['views']=s([r['views'] for r in rows])
    t['org']=s([r['vorg'] for r in rows]); t['paid']=s([r['vpaid'] for r in rows])
    eo=[r for r in rows if r['vorg'] is not None and r['eorg'] is not None]
    ep=[r for r in rows if r['state']=='paid in' and r['vpaid'] is not None and r['epaid'] is not None]
    t['eo']=s([r['eorg'] for r in eo]); t['eov']=s([r['vorg'] for r in eo])
    t['ep']=s([r['epaid'] for r in ep]); t['epv']=s([r['vpaid'] for r in ep])
    t['creator']=s([r['cost'] for r in rows]); t['spend']=s([r['spend'] for r in rows])
    t['corg']=s([r['cost'] for r in rows if r['vorg'] is not None])
    t['cpaid']=s([r['spend'] for r in rows if r['state']=='paid in' and r['vpaid'] is not None])
    dv=lambda a,b: a/b if a is not None and b else None
    t['er_o']=dv(t['eo'],t['eov']); t['er_p']=dv(t['ep'],t['epv'])
    t['er_b']=dv((t['eo'] or 0)+(t['ep'] or 0),(t['eov'] or 0)+(t['epv'] or 0)) if (t['eov'] or t['epv']) else None
    t['cpv_o']=dv(t['corg'],t['org']); t['cpv_p']=dv(t['cpaid'],t['paid'])
    t['cpv_b']=dv((t['creator'] or 0)+(t['spend'] or 0),t['views'])
    t['share']=dv(t['org'],(t['org'] or 0)+(t['paid'] or 0)) if t['org'] is not None else None
    return t
DASH='–'
fi=lambda v: DASH if v is None else f"{math.floor(v+0.5):,}"
fp=lambda v: DASH if v is None else f"{v*100:.2f}%"
fc=lambda v: DASH if v is None else f"Rp {v:,.2f}"
def fm(v):
    if v is None: return DASH
    if v>=1e6:
        x=f"{math.floor(v/1e5+0.5)/10:.1f}".removesuffix('.0'); return f"Rp {x} million"
    return f"Rp {round(v):,}"
def comp(v):
    if v is None: return DASH
    for d,u in ((1e9,'B'),(1e6,'M'),(1e3,'K')):
        if abs(v)>=d: return f"{math.floor(v/d*10)/10:.1f}".removesuffix('.0')+u
    return str(round(v))
LEVELS={'all':lambda c:True,'client':lambda c:True,'brand':lambda c:True,'campaign':lambda c:True,
 'tiktok':lambda c:platform(c)=='tiktok','instagram':lambda c:platform(c)=='instagram'}
for h in ['tt_alpha','tt_bravo','ig_charlie','ig_delta']: LEVELS[h]=(lambda h: lambda c: creator(c)==h)(h)
for pc in ['C001','C005','C021','C003']: LEVELS[pc]=(lambda pc: lambda c: c.endswith(pc))(pc)
bad=[]; n=0
def eq(key,what,got,want):
    global n; n+=1
    if got!=want: bad.append(f"{key} {what}: screen {got!r}, expected {want!r}")
for lv,f in LEVELS.items():
    for rg in ['whole','range']:
        rows=[W[c] for c in sorted(SUMS) if f(c)] if rg=='whole' else [x for x in (rng(c) for c in sorted(SUMS) if f(c)) if x]
        t=agg(rows)
        for lens in ['overall','organic','paid','blended']:
            k=f"{lv}|{rg}|{lens}"; d=D[k]; sp=d['split']
            eq(k,'views',sp.get('Views'),[fi(t['org']),fi(t['paid']),fi(t['views'])])
            eq(k,'engagements',sp.get('Engagements'),[fi(t['eo']),fi(t['ep']),fi(None if t['eo'] is None and t['ep'] is None else (t['eo'] or 0)+(t['ep'] or 0))])
            eq(k,'engagement rate',sp.get('Engagement rate'),[fp(t['er_o']),fp(t['er_p']),fp(t['er_b'])])
            eq(k,'spend',sp.get('Spend'),[fm(t['creator']),fm(t['spend']),fm(None if t['creator'] is None and t['spend'] is None else (t['creator'] or 0)+(t['spend'] or 0))])
            eq(k,'cost per view',sp.get('Cost per view'),[fc(t['cpv_o']),fc(t['cpv_p']),fc(t['cpv_b'])])
            tiles=list(d['tiles'].values())
            low=lv.startswith('C0') or lv in ('tt_alpha','tt_bravo','ig_charlie','ig_delta')  # creator and content: organic vs planned
            first={'overall':t['org'] if low else t['views'],'organic':t['org'],'paid':t['paid'],'blended':t['org'] if low else t['views']}[lens]
            if low and lens!='paid': eq(k,'total views line',('total '+comp(t['views'])) in tiles[0]['text'],True)
            eq(k,'first tile',tiles[0]['big'],comp(first))
            er_t=d['tiles'].get('Engagement rate',{}).get('big'); cpv_t=d['tiles'].get('Cost per view',{}).get('big')
            eq(k,'engagement rate tile',er_t,fp({'overall':t['er_o'],'organic':t['er_o'],'paid':t['er_p'],'blended':t['er_b']}[lens]))
            eq(k,'cost per view tile',cpv_t,fc({'overall':t['cpv_b'],'organic':t['cpv_o'],'paid':t['cpv_p'],'blended':t['cpv_b']}[lens]))
            eq(k,'organic share tile',d['tiles'].get('Organic share',{}).get('big'),DASH if t['share'] is None else f"{t['share']*100:.1f}%")
# section 7 cross-check of this script's own range sums
s7=KT[KT.index('## 7.'):]
for lab,key in [('Views','views'),('Organic','org'),('Paid','paid'),('Creator spend (Rp)','creator'),('Paid spend (Rp)','spend')]:
    m=re.search(r'\| '+re.escape(lab)+r' \| ([^|]+) \| ([^|]+) \| ([^|]+) \|',s7)
    for col,f in zip(m.groups(),[LEVELS['campaign'],LEVELS['tiktok'],LEVELS['instagram']]):
        t=agg([x for x in (rng(c) for c in sorted(SUMS) if f(c)) if x]); want=num(col)
        eq('section 7',lab,round(t[key] or 0,2),round(want or 0,2))
# Needs attention: the open issues, the unmatched ads and one line the screen adds (paid figures not yet in). The line
# "Week of ... not checked" is hidden (lib/weekly-check.ts, step T-19): with WEEKLY_CHECK_ON true, 1 becomes 2 again.
op=[i for i in S['issues'] if not i['resolved_at']]
for lv in ['all','client','brand','campaign']:
    for rg in ['whole','range']:
        eq(f"{lv}|{rg}",'needs attention items',len(D[f"{lv}|{rg}|overall"]['attnItems']),len(op)+len(S['unmatched_ads'])+1)
for pc in ['C001','C005','C021','C003']:
    want=sum(1 for i in op if i['subject'] and i['subject'].endswith(pc))
    eq(pc,'needs attention items',len(D[f"{pc}|whole|overall"]['attnItems']),want)
# top creators, brand level, whole campaign: K41
tops=[r.split(' / ')[0].split('\n')[0] for r in D['brand|whole|overall']['top']]
eq('brand|whole','top creators order',[x.split(' ')[0] for x in tops],['tt_alpha','ig_charlie','tt_bravo','ig_delta'])
print(f"{n} figures checked, {len(bad)} differ")
for b in bad: print('  '+b)
