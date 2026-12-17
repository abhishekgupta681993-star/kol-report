import sys, re, html
def inline(t):
    t=html.escape(t,quote=False)
    t=re.sub(r'`([^`]+)`',lambda m:'<code>'+m.group(1)+'</code>',t)
    t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
    return t
def cells(line):
    line=line.strip()
    if line.startswith('|'): line=line[1:]
    if line.endswith('|') and not line.endswith('\\|'): line=line[:-1]
    parts=re.split(r'(?<!\\)\|',line)
    return [p.strip().replace('\\|','|') for p in parts]
def convert(md):
    L=md.split('\n'); out=[]; i=0; stack=[]
    def close(to=0):
        while len(stack)>to: out.append('</li></%s>'%stack.pop()[0])
    while i<len(L):
        l=L[i]
        if l.startswith('|'):
            close()
            rows=[]
            while i<len(L) and L[i].startswith('|'): rows.append(L[i]); i+=1
            head=cells(rows[0]); body=rows[2:] if len(rows)>1 and re.match(r'^\|[\s:|-]+\|?$',rows[1]) else rows[1:]
            last=head[-1].strip().lower()
            cls=' class="ans"' if last in('answer','days','who') or last.startswith('your ') or 'Answer' in head else ''
            out.append('<table%s><thead><tr>%s</tr></thead><tbody>'%(cls,''.join('<th>%s</th>'%inline(c) for c in head)))
            for r in body: out.append('<tr>%s</tr>'%''.join('<td>%s</td>'%inline(c) for c in cells(r)))
            out.append('</tbody></table>'); continue
        m=re.match(r'^(#{1,4}) (.*)',l)
        if m:
            close(); n=len(m.group(1)); out.append('<h%d>%s</h%d>'%(n,inline(m.group(2)),n)); i+=1; continue
        m=re.match(r'^(\s*)(-|\d+\.) (.*)',l)
        if m:
            ind=len(m.group(1))//2; tag='ul' if m.group(2)=='-' else 'ol'
            if len(stack)>ind+1: close(ind+1)
            if len(stack)==ind+1:
                if stack[-1][0]!=tag: close(ind); out.append('<%s>'%tag); stack.append((tag,))
                else: out.append('</li>')
            else:
                while len(stack)<ind+1: out.append('<%s>'%tag); stack.append((tag,))
            out.append('<li>'+inline(m.group(3))); i+=1; continue
        if not l.strip(): 
            close(); i+=1; continue
        close(); para=[l]; i+=1
        while i<len(L) and L[i].strip() and not re.match(r'^(#|\||\s*(-|\d+\.) )',L[i]): para.append(L[i]); i+=1
        out.append('<p>%s</p>'%inline(' '.join(para)))
    close(); return '\n'.join(out)
CSS='''
@page{size:A4 %(orient)s;margin:15mm 13mm 17mm;@bottom-left{content:"KOL operations system: package for the data team, 24 November 2026";font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}@bottom-right{content:"Part %(n)s, page " counter(page);font:8pt -apple-system,Helvetica,Arial,sans-serif;color:#667}}
body{font:10pt/1.45 -apple-system,"Helvetica Neue",Helvetica,Arial,sans-serif;color:#17202b;margin:0}
.part{background:#1d3557;color:#fff;padding:9px 14px;border-radius:6px;font-size:9pt;letter-spacing:.06em;text-transform:uppercase;margin-bottom:12px}
.part b{font-size:11pt;letter-spacing:0;text-transform:none;display:block;margin-top:2px}
h1{font-size:18pt;margin:0 0 8px;line-height:1.2}h2{font-size:13pt;margin:18px 0 6px;border-bottom:1.5px solid #d6dce3;padding-bottom:3px;break-after:avoid}h3{font-size:11pt;margin:14px 0 4px;break-after:avoid}h4{font-size:10pt;margin:10px 0 4px}
p{margin:5px 0 7px}ul,ol{margin:4px 0 8px;padding-left:20px}li{margin:2px 0}
table{border-collapse:collapse;width:99.6%%;margin:6px 0 12px;font-size:8.6pt;line-height:1.35}
th,td{border:1px solid #c9d0d9;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eef1f5;font-weight:600}
tr{break-inside:avoid}thead{display:table-header-group}
code{font:8.2pt Menlo,Consolas,monospace;background:#f1f3f6;padding:0 3px;border-radius:3px;overflow-wrap:anywhere}
table.ans td:last-child,table.ans th:last-child{width:%(answ)s}
td:first-child{white-space:nowrap}
table.wrapfirst td:first-child{white-space:normal}
'''
if __name__=='__main__':
    src,dst,n,title,orient,answ=sys.argv[1:7]
    foot=sys.argv[7] if len(sys.argv)>7 else "KOL operations system: package for the data team, 24 November 2026"
    css=CSS%dict(orient=orient,n=n,answ=answ)
    css=css.replace("KOL operations system: package for the data team, 24 November 2026",foot)
    banner='<div class="part">Part %s<b>%s</b></div>'%(n,html.escape(title))
    if n=='-':
        css=css.replace('"Part -, page " counter(page)','"Page " counter(page)'); banner='<div class="part">For discussion<b>%s</b></div>'%html.escape(title)
    body=convert(open(src).read())
    # allow wrapping of first column when it is long text
    body=re.sub(r'<table( class="ans")?>(?=<thead><tr><th>(?!#|Part|Order|Tier|Ref|Role))',lambda m:'<table class="%s">'%(('ans ' if m.group(1) else '')+'wrapfirst'),body)
    open(dst,'w').write('<!doctype html><html><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s%s</body></html>'%(html.escape(title),css,banner,body))
