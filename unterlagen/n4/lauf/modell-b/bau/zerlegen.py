import zipfile,sys,json
import xml.etree.ElementTree as ET
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
z=zipfile.ZipFile(sys.argv[1]); root=ET.fromstring(z.read('word/document.xml'))
def runs(p):
    out=[]
    for r in p.iter(W+'r'):
        rp=r.find(W+'rPr'); b=i=False
        if rp is not None:
            bb=rp.find(W+'b'); ii=rp.find(W+'i')
            b= bb is not None and bb.get(W+'val') not in ('0','false')
            i= ii is not None and ii.get(W+'val') not in ('0','false')
        t=''
        for ch in r:
            if ch.tag==W+'t': t+=ch.text or ''
            elif ch.tag==W+'tab': t+='\t'
            elif ch.tag==W+'br': t+='\n'
        if t:
            if out and out[-1][1]==b and out[-1][2]==i: out[-1][0]+=t
            else: out.append([t,b,i])
    return out
def para(p):
    pp=p.find(W+'pPr'); d={'t':'p','runs':runs(p)}
    if pp is not None:
        s=pp.find(W+'pStyle'); d['style']=s.get(W+'val') if s is not None else ''
        n=pp.find(W+'numPr')
        if n is not None:
            d['num']=n.find(W+'numId').get(W+'val'); d['ilvl']=n.find(W+'ilvl').get(W+'val')
        j=pp.find(W+'jc'); 
        if j is not None: d['jc']=j.get(W+'val')
        sp=pp.find(W+'sectPr')
        if sp is not None:
            pg=sp.find(W+'pgSz'); d['sectend']=pg.get(W+'orient','portrait')
    return d
def tbl(t):
    rows=[]
    for tr in t.findall(W+'tr'):
        row=[]
        for tc in tr.findall(W+'tc'):
            tp=tc.find(W+'tcPr'); span=1; vm=None; shd=None
            if tp is not None:
                g=tp.find(W+'gridSpan'); span=int(g.get(W+'val')) if g is not None else 1
                v=tp.find(W+'vMerge'); vm=(v.get(W+'val') or 'cont') if v is not None else None
                s=tp.find(W+'shd'); shd=s.get(W+'fill') if s is not None else None
            row.append({'span':span,'vm':vm,'shd':shd,'blocks':[para(p) for p in tc.findall(W+'p')]})
        rows.append(row)
    return {'t':'tbl','rows':rows}
body=root.find(W+'body'); out=[]
for el in body:
    if el.tag==W+'p': out.append(para(el))
    elif el.tag==W+'tbl': out.append(tbl(el))
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
for b in out:
    if b['t']=='p':
        txt=''.join(r[0] for r in b['runs'])
        print('P',b.get('style',''),b.get('num',''),b.get('jc',''),b.get('sectend',''),'|',txt[:70])
    else:
        print('TBL',len(b['rows']),'x',[len(r) for r in b['rows']][:3], 'shd',b['rows'][0][0]['shd'], '|', ''.join(r[0] for r in b['rows'][0][0]['blocks'][0]['runs'])[:40])
