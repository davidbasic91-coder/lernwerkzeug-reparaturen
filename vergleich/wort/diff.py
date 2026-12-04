import sys,difflib
a=open(sys.argv[1],'rb').read();b=open(sys.argv[2],'rb').read()
sm=difflib.SequenceMatcher(None,a,b,autojunk=False) if len(a)<300000 else None
# präfix/suffix
p=0
while p<min(len(a),len(b)) and a[p]==b[p]:p+=1
s=0
while s<min(len(a),len(b))-p and a[-1-s]==b[-1-s]:s+=1
print('Bytes',len(a),len(b),'Praefix',p,'Suffix',s)
print('ALT',repr(a[max(0,p-60):len(a)-s+60].decode('utf8','replace')))
print('NEU',repr(b[max(0,p-60):len(b)-s+60].decode('utf8','replace')))
