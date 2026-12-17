// Source-level inventory: never inspect case sessions, storage or free text.
// Reads the baseline through git show; the current snapshot can be a worktree or an exact revision.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import ts from 'typescript';

const [output, baseline='a1abe774e6b8a67489985f65b5f56bbe121bb0a1',current='WORKTREE',spec] = process.argv.slice(2);
if (!output) throw Error('Usage: node scripts/inventory-enterprise-copy.mjs <output.json> [base] [revision or WORKTREE] [verified private copy contract]');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:40*1024*1024});
const hash=s=>createHash('sha256').update(s).digest('hex');
const ja=s=>/[ぁ-ヺ一-龯々]/u.test(s);
const filesFor=rev=>{
 const paths=rev==='WORKTREE' ? readdirSync('src/enterprise').map(x=>'src/enterprise/'+x) : git('ls-tree','-r','--name-only',rev,'src/enterprise').trim().split('\n');
 return paths.filter(s=>/\/[^/]+\.(?:tsx?|css)$/.test(s)).concat(['scripts/package-enterprise-offline.mjs']);
};
const contexts={
 'ConsultationView':'01 · Voluntary consultation · W/H','consultation':'01 · Consultation example and transfer · W/H',
 'ContextPicker':'02,04 · Working conditions · W/O','choices':'02–07 · Functional wishes, offers and terms · W/O/A',
 'scenarios':'02–09 · Synthetic examples · W/O','Negotiation':'03–07 · Decision, permission, workplace offer and plan · W/O/A',
 'Meeting':'05–07 · Shared purpose, agenda, discussion and approval · W/O','case':'02–09 · Case, offers and role-specific projections · W/O/H/A/R/X',
 'CycleViews':'07–09 · Plan, review, observations and adjustment · W/O','cycles':'07–09 · Observation states and periods · W/O',
 'TrendView':'09 · Goals, report series and history · W/O','trend':'09 · Units, dates and missingness · W/O',
 'R3Timeline':'09 · Permission-limited R3 timeline · W/O','r3':'09 · R3 projected record · W/O',
 'AssetViews':'09–10 · Learning, fixed D4 aggregate and portable copy · W/O/R','assets':'09–10 · Confirmations, trial, reuse and independent aggregate · W/O/R',
 'finish':'10 · Role-scoped closure · W/O/H/A/R/X','FinishView':'10 · Closure and next choices · W/O/H/A/R/X',
 'learningPdf':'10 · Printed learning record · W/O/R','learningSheet':'10 · Learning record projection · W/O/R','sheetPreview':'10 · Accessible contents · W/O/R',
 'SheetDelivery':'10 · Explicit record preview, confirmation and download · W/O/R',
 'ManualGuide':'Manual · Current authorized action · W/O/H/A/R/X','manualGuidance':'Manual · Authorized next step and condition · W/O/H/A/R/X',
 'OperationState':'Shared · Accessible operation status and blocked reason · Authorized role',
 'report':'Shared · Filtered search, role-specific report and references · W/O/H/A/R/X',
 'guide':'Guided example · Case C, step and role','intro':'Orientation · Example A/B/C, manager and HR','Tutorial':'Tour · Three cases, manager and HR',
 'Enterprise':'Enterprise · Entry, navigation and authorized workspace','package-enterprise-offline':'Offline · Packaging, app title and fallback link',
};
const catalog=new Map();
if (spec) {
 const source=readFileSync(spec,'utf8');
 if(hash(source)!=='b85f3b26d70a61767c47bc8c071c6145d5ca461c26d14ed895fd60d8a7c4e495') throw Error('Unverified reference');
 for (const ln of source.split('\n')) {
  const c=ln.split('|').slice(1,-1).map(s=>s.trim());
  if(c.length>=3 && ja(c[1]) && /[A-Za-z]/.test(c[2])) catalog.set(c[1]+'\n'+c[2],c[0]);
 }
}
function read(rev,file) {
 return rev==='WORKTREE' ? readFileSync(file,'utf8') : git('show',rev+':'+file);
}
function extract(file,source) {
 if(file.endsWith('.css')) {
  // Generated glyphs can carry meaning (for example, an expanded cycle). Empty
  // pseudo-elements are purely decorative but remain accounted for in the file hash.
  return source.split('\n').flatMap((line,i)=>{
   const generated=[...line.matchAll(/(?:^|[;{])\s*content\s*:\s*(['"])(.*?)\1/g)].map(match=>match[2]).filter(Boolean);
   return generated.map(value=>({symbol:line.slice(0,line.indexOf('{')).trim(),condition:'CSS selector matches',line:i+1,kind:'generated CSS content',ja:value,en:value}));
  });
 }
 const sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 const found=[], seen=new Set();
 const literal=n=>n&&(ts.isStringLiteralLike(n)||ts.isJsxText(n));
 const txt=n=>literal(n)?n.text:n.getText(sf);
 // Preserve expressions in dynamic slots without evaluating application data.
 const template=n=>literal(n)?n.text:ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.PlusToken ? template(n.left)+template(n.right):'{'+n.getText(sf)+'}';
 function anchor(n) {
  const keys=[], guards=[];
  let testid='', element='';
  for(let a=n;a && !ts.isSourceFile(a);a=a.parent){
   if(ts.isIfStatement(a) || ts.isConditionalExpression(a)) guards.unshift(a.expression ? a.expression.getText(sf) : a.condition.getText(sf));
   if(ts.isCaseClause(a)) guards.unshift(a.expression.getText(sf));
   if(ts.isJsxAttribute(a) && a.name.getText(sf)!=='data-testid') keys.unshift('@'+a.name.getText(sf));
   if(ts.isJsxElement(a)||ts.isJsxSelfClosingElement(a)){
    const el=ts.isJsxElement(a)?a.openingElement:a;
    if(!element)element=el.tagName.getText(sf);
    const attr=el.attributes.properties.find(p=>ts.isJsxAttribute(p)&&p.name.getText(sf)==='data-testid');
    if(!testid&&attr?.initializer)testid=attr.initializer.getText(sf);
   }
   if((ts.isFunctionDeclaration(a)||ts.isMethodDeclaration(a)||ts.isVariableDeclaration(a)||ts.isPropertyAssignment(a))&&a.name) keys.unshift(a.name.getText(sf));
   if(ts.isCallExpression(a)&&['cue','switchRole'].includes(a.expression.getText(sf))) keys.push(a.arguments[0]?.getText(sf)||'');
  }
  const location=[...keys,testid,element&&'<'+element+'>'].filter(Boolean).join('.');
  return {symbol:location||'module', condition:guards.join(' → ') || null};
 }
 const lineOf=n=>sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1;
 const mark=n=>{seen.add(n);ts.forEachChild(n,mark);};
 function add(n,jaCopy,enCopy,kind, consumed=[]){
  for(const k of consumed)mark(k);
  const action=anchor(n);
  found.push({...action,line:lineOf(n),kind,ja:jaCopy,en:enCopy});
 }
 function arr(n) {return ts.isCallExpression(n)?n.arguments:ts.isArrayLiteralExpression(n)?n.elements:null;}
 function scan(n) {
  if(seen.has(n))return;
  // Keep complete scope-driven expressions for filenames, metadata and accessible
  // attributes as well as the separate word pairs that may occur inside them.
  let definition;
  if(ts.isJsxAttribute(n)&&['alt','aria-label','aria-description','title','placeholder'].includes(n.name.getText(sf))&&n.initializer&&ts.isJsxExpression(n.initializer))definition=n.initializer.expression;
  else if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken&&['document.title','a.download'].includes(n.left.getText(sf)))definition=n.right;
  else if(ts.isCallExpression(n)&&/^doc\.set(?:Title|Author|Subject)$/.test(n.expression.getText(sf)))definition=n.arguments[0];
  else if(ts.isReturnStatement(n)&&ts.isBlock(n.parent)&&ts.isFunctionDeclaration(n.parent.parent)&&n.parent.parent.name?.text==='learningPdfFilename')definition=n.expression;
  if(definition){const value=template(definition);add(n,value,value,'rendered property definition');}
  if(ts.isConditionalExpression(n) && /^\w+(?:\.\w+)*\s*===?\s*['"](?:ja|en)['"]$/.test(n.condition.getText(sf))){
   const isJa=n.condition.getText(sf).includes('ja');
   add(n,template(isJa?n.whenTrue:n.whenFalse),template(isJa?n.whenFalse:n.whenTrue),'language branch',[n.whenTrue,n.whenFalse]);
  } else if(ts.isCallExpression(n)&&/^(?:t|tx|tr|translate)$/.test(n.expression.getText(sf))&&n.arguments.length===2){
   add(n,template(n.arguments[0]),template(n.arguments[1]),'translation',[...n.arguments]);
  } else if(ts.isObjectLiteralExpression(n)){
   const prop=k=>n.properties.find(p=>ts.isPropertyAssignment(p)&&['"'+k+'"',"'"+k+"'",k].includes(p.name.getText(sf)))?.initializer;
   const a=prop('ja'),b=prop('en');
   if(a && b && literal(a) && literal(b))add(n,a.text,b.text,'locale fields',[a,b]);
  }
  const items=arr(n);
  if(items) for(let i=0;i<items.length-1;i++){
   const a=items[i],b=items[i+1];
   if(!seen.has(a)&&!seen.has(b)&&literal(a)&&literal(b)&&ja(a.text)&&!ja(b.text)&&/[A-Za-z]/.test(b.text))add(a,a.text,b.text,'literal pair',[a,b]);
  }
  if(literal(n)&&!seen.has(n)){
   const s=n.text.trim();const parent=n.parent;
   const attr=ts.isJsxAttribute(parent)?parent.name.getText(sf):'';
   const displayAttribute=['title','aria-label','aria-description','alt','placeholder'].includes(attr);
   const printable=ts.isJsxText(n)||displayAttribute||ja(s)||(/\s/.test(s)&&/[a-zA-Z]{3}/.test(s)&&!/[<>{}=;]|\[data-|\n/.test(s));
   const hasTitle=ts.isCallExpression(parent)&&/\.set(?:Author|Title|Subject)$/.test(parent.expression.getText(sf));
   const helperOnly=attr==='className'||(ts.isNewExpression(parent)&&parent.expression.getText(sf)==='Error')||
    (ts.isCallExpression(parent) && /^(assert|console|document\.querySelector)/.test(parent.expression.getText(sf)));
   if(s && (printable||hasTitle))add(n,ja(s)?s:null,ja(s)?null:s,helperOnly?'technical detail':displayAttribute?'accessible attribute':ts.isJsxText(n)?'JSX text':hasTitle?'PDF metadata':'literal or projection');
  }
  ts.forEachChild(n,scan);
 }
 scan(sf);
 return found;
}
const key=r=>[r.ja,r.en].join('\n');
const context=(file,row)=>contexts[path.basename(file).replace(/\.[^.]+$/,'')] || 'Shared Enterprise labels · Current screen / authorized role';
const prevFiles=filesFor(baseline),nextFiles=filesFor(current);
const fileSet=[...new Set([...prevFiles,...nextFiles])].sort();
const sections=[];
for(const file of fileSet) {
 const prev=prevFiles.includes(file)?read(baseline,file):'',next=nextFiles.includes(file)?read(current,file):'';
 const before=extract(file,prev),after=extract(file,next);
 // Prefer exact anchored copies, then texts moved inside the same module. Pair modified
 // text only when a single candidate occupies that same symbol, kind and condition.
 const remaining=new Set(before),mapped=new Map();
 for(const byAnchor of [true,false])for(const row of after) {
  if(mapped.has(row))continue;
  const matching=[...remaining].filter(x=>key(x)===key(row)&&(!byAnchor||x.symbol===row.symbol));
  if(matching.length) {mapped.set(row,matching[0]);remaining.delete(matching[0]);}
 }
 const sameShape=(a,b)=>a.symbol===b.symbol&&a.condition===b.condition&&a.kind===b.kind;
 for(const row of after) {
  if(mapped.has(row))continue;
  const candidates=[...remaining].filter(x=>sameShape(row,x));
  if(candidates.length===1&&after.filter(x=>!mapped.has(x)&&sameShape(row,x)).length===1){
   mapped.set(row,candidates[0]);remaining.delete(candidates[0]);
  }
 }
 const rows=[];
 function entry(a,b) {
  const p=b||a;
  const state=!b?'retired-at-location':!a?'introduced-at-location':key(a)===key(b)?'retained':'reworded';
  const pairCopy=c=>c&&({line:c.line,ja:c.ja,en:c.en});
  const official=b&&catalog.get(key(b));
  const basis=p.kind==='technical detail'?'Implementation or build diagnostic; retain technical meaning':official?'Approved wording · '+official:state==='retained'?'Existing role, recording or source semantics':state==='retired-at-location'?'Historical source location':'Role, consent and recorded-state wording';
  rows.push({key:file+'#'+p.symbol+':'+p.line,scope:context(file,p),condition:p.condition||'Enclosing view / projection',kind:p.kind,applicability:state,basis,previous:pairCopy(a),current:pairCopy(b)});
 }
 for(const row of after)entry(mapped.get(row)||null,row);
 for(const row of remaining)entry(row,null);
 sections.push({file,previousSha256:prev?hash(prev):null,sha256:next?hash(next):null,rows});
}
const displayResources=Object.fromEntries(fileSet.map(file=>[file,sections.find(s=>s.file===file)]));
const imported=Object.entries(displayResources).flatMap(([file, section])=>{
 if(!section.sha256) return [];
 const source=read(current,file);
 return [...source.matchAll(/from ['"]([^'"]+\.json)['"]/g)].map(match=>({
  file:path.normalize(path.join(path.dirname(file),match[1])),consumer:file,classification:'Source data, reviewed via permitted projections; retained in original form'
 }));
});
const resourcePaths=['src/enterprise/fonts/learning-alphabet.txt','scripts/prepare-learning-sheet-font.py','src/enterprise/fonts/README.md','docs/circle-model/reports/enterprise-v2.3.md','docs/circle-model/reports/weave-v2.4.md'];
const includedResources=current==='WORKTREE'?resourcePaths.filter(existsSync):git('ls-tree','-r','--name-only',current,'--',...resourcePaths).trim().split('\n').filter(Boolean);
const resources=includedResources.map(file=>({file,sha256:hash(read(current,file)),classification:file.includes('/fonts/')||file.endsWith('.py')?'Glyph coverage / rendering reference':file.includes('v2.3')?'Historical reference; retained':'Current demonstration reference'}));
const result={schema:'weave-circle/copy-inventory/1',baseline,current,scope:'Enterprise source and offline entry only. Source literals and dynamic projection formulas, not participant records. Null locale fields denote literal fragments or independent locale source sites. Unmatched old and new sites remain distinct.',sections,resources,importedSources:imported.map(i=>({...i,sha256:hash(read(current,i.file))}))};
mkdirSync(path.dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(sections.length+' modules; '+sections.reduce((sum,s)=>sum+s.rows.length,0)+' source entries');
