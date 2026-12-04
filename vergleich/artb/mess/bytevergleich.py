# Byte-Vergleich Download gegen Kopie: erste/letzte Abweichung (Präfix/Suffix), alt/neu-Bytes, erwartete Datei
import sys,hashlib
a=open(sys.argv[1],'rb').read(); b=open(sys.argv[2],'rb').read()
alt=sys.argv[3].encode() if len(sys.argv)>3 else None; neu=sys.argv[4].encode() if len(sys.argv)>4 else None
p=0
while p<min(len(a),len(b)) and a[p]==b[p]: p+=1
s=0
while s<min(len(a),len(b))-p and a[len(a)-1-s]==b[len(b)-1-s]: s+=1
print('Kopie',len(a),'Bytes, sha',hashlib.sha256(a).hexdigest()[:16]); print('Download',len(b),'Bytes, sha',hashlib.sha256(b).hexdigest()[:16])
if a==b: print('byte-gleich'); sys.exit()
ea,eb=len(a)-s,len(b)-s
print('erste Abweichung Byte',p,'| gemeinsames Ende ab Byte (Kopie)',ea,'(Download)',eb)
print('alt-Bytes',ea-p,repr(a[p:ea].decode('utf-8','replace')),'| neu-Bytes',eb-p,repr(b[p:eb].decode('utf-8','replace')))
print('Zusammenhang Kopie   :',repr(a[max(0,p-60):ea+40].decode('utf-8','replace')))
print('Zusammenhang Download:',repr(b[max(0,p-60):eb+40].decode('utf-8','replace')))
print('ausserhalb [p, Ende) verschieden: 0 (Präfix', p, '+ Suffix', s, '=', p+s, 'gleiche Bytes von', len(a), 'bzw.', len(b), ')')
if alt is not None:
    # erwartete Datei: genau ein Vorkommen von alt im Bereich um p durch neu ersetzt
    i=a.rfind(alt,0,p+len(alt)) if a.find(alt,max(0,p-len(alt)),p+len(alt))<0 else a.find(alt,max(0,p-len(alt)),p+len(alt))
    erw=a[:i]+neu+a[i+len(alt):]
    print('Wort',repr(alt.decode()),'an Byte',i,'ersetzt durch',repr(neu.decode()),'-> Download == erwartete Datei:',erw==b, '| Vorkommen von',repr(alt.decode()),'in der Kopie:',a.count(alt))
