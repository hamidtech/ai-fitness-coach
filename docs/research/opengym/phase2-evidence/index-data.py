from pathlib import Path
import re,csv,collections
base=Path('audit/opengym/source/frontend/src')
out=Path('opengym-phase2')
def strip_comments(s):
 # Preserve positions and newline. JS/TS strings (including template literals) are left alone. 
 p=re.compile(r'''//[^\n]*|/\*[\s\S]*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`''')
 return p.sub(lambda m:''.join('\n' if x=='\n' else ' ' for x in m[0]) if m[0].startswith(('//','/*')) else m[0],s)
def brace(s,p):
 depth=0;q=None;escape=False
 for i in range(p,len(s)):
  c=s[i]
  if q:
   if escape:escape=False
   elif c=='\\':escape=True
   elif c==q:q=None
   continue
  if c in ('"', "'", chr(96)):q=c;continue
  if c=='{':depth+=1
  elif c=='}':
   depth-=1
   if not depth:return i
 raise ValueError(p)
def split(s, sep):
 o=[];start=0;stack=[];q=None;esc=False
 for i,c in enumerate(s):
  if q:
   if esc:esc=False
   elif c=='\\':esc=True
   elif c==q:q=None
   continue
  if c in ('"', "'", chr(96)):q=c;continue
  if c in '([{':stack.append(c)
  if c in ')]}' and stack:stack.pop()
  if not stack and c in sep:
   if s[start:i].strip():o.append((start,s[start:i].strip()))
   start=i+1
 if s[start:].strip():o.append((start,s[start:].strip()))
 return o
path=base/'store/useStore.js';raw=path.read_text();s=strip_comments(raw);m=re.search(r'export const DEF\s*=\s*\{',s);p=m.end()-1;e=brace(s,p)
defs=[]
for off,x in split(s[p+1:e],','):
 mat=re.match(r'([A-Za-z_$][\w$]*)\s*:\s*(.*)',x,re.S)
 if not mat:continue
 key,val=mat.groups();ln=s.count('\n',0,p+1+off+s[p+1+off:e].index(key))+1
 val=' '.join(val.split())
 defs.append((key,val,ln))
# static source occurrence locator (heuristic, not proof of access). Define domains by files, not arbitrary categories.
all_files=[f for f in base.rglob('*') if f.suffix in {'.js','.jsx','.ts','.tsx'} and not any(x in f.parts for x in ['locales','exercise-desc','exercise-names','instr','admin-locales'])]
counts=collections.Counter();examples=collections.defaultdict(list)
for f in all_files:
 s=f.read_text(errors='replace')
 for m in re.finditer(r'\b(?:S|s|state|profile)\s*(?:\?\.|\.)\s*([a-zA-Z_$][\w$]*)',s):
  k=m[1];counts[k]+=1
  q=str(f.relative_to(base))
  if q not in examples[k] and len(examples[k])<6:examples[k].append(q)
with (out/'13a-Profile-Fields.tsv').open('w') as f:
 w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(['key','DEF_default_literal_or_expression','line_in_store/useStore.js','heuristic_occurrences','sample_source_paths'])
 for k,v,l in defs:w.writerow([k,v,l,counts[k],'; '.join(examples[k])])
 # Additional keys are explicitly candidate-only; false positives possible.
 for k in sorted(set(counts)-{x[0] for x in defs}):
  if counts[k]>=3:w.writerow([k,'[not in DEF; candidate reference only]','',counts[k],'; '.join(examples[k])])
types=[];interfaces=[]
for pth in sorted((base/'types').glob('*.ts')):
 orig=pth.read_text();s=strip_comments(orig)
 for m in re.finditer(r'\bexport\s+interface\s+([A-Za-z_$][\w$]*)[^\{]*\{',s):
  name=m[1];pos=m.end()-1;end=brace(s,pos);ln=s.count('\n',0,m.start())+1;interfaces.append((pth.name,name,ln))
  for off,x in split(s[pos+1:end],';\n'):
   z=re.match(r'([A-Za-z_$][\w$]*)(\?)?\s*:\s*(.+)',x,re.S)
   if not z:continue
   k,opt,typ=z.groups();line=s.count('\n',0,pos+1+off+s[pos+1+off:end].index(k))+1
   types.append([pth.name,name,k,'optional' if opt else 'required',' '.join(typ.split()),line])
with (out/'13b-Type-Fields.tsv').open('w') as f:
 w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(['source','interface','field','requiredness','type_expression','line'])
 w.writerows(types)
print('DEF keys:',len(defs),'profile candidate refs:',sum(1 for k in set(counts)-{x[0] for x in defs} if counts[k]>=3),'interfaces:',len(interfaces),'parsed field declarations:',len(types))
print('defaults:',', '.join(k for k,v,l in defs))
