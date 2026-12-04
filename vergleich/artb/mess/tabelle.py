import re,sys,glob,os,collections
# Zählt je Datei die Zeilen «kurz nr typ "wert" ergebnis ...» aus logs/alle-<kurz>[-*].log
D=os.path.dirname(os.path.abspath(__file__))
def lies(kurz,logs):
    z={};
    for lg in logs:
        for l in open(lg,encoding='utf-8',errors='replace'):
            m=re.match(r'^'+re.escape(kurz)+r' (\d+) (\S+) (".*?") (bearbeitbar|abgelehnt|nicht anklickbar|ausserhalb der Ansicht|knoten fehlt|nummer verschoben|fehler)(.*)$',l.rstrip('\n'))
            if m: z[(m.group(1),m.group(4)[:0]+m.group(3))]=(m.group(2),m.group(4),m.group(5))
    return z
for kurz in sys.argv[1:]:
    logs=sorted(glob.glob(D+'/logs/alle-'+kurz+'*.log'))
    z=lies(kurz,logs); c=collections.Counter()
    for (nr,w),(typ,erg,rest) in z.items(): c[(typ,erg)]+=1
    ges=sum(c.values()); b=sum(v for (t,e),v in c.items() if e=='bearbeitbar')
    print(kurz,'Stellen',ges,'bearbeitbar',b)
    for (t,e),v in sorted(c.items()): print('   ',t,'|',e,'|',v)
