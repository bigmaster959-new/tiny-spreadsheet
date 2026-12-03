import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const fl=Math.floor;
const E=c=>({e:c});
const e=v=>v&&typeof v==='object'&&typeof v.e==='string';
const NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function P(src){
const ts=[];let m,i=0;
TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push([...m]);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',{c1:Math.min(p[0],q[0]),r1:Math.min(p[1],q[1]),c2:Math.max(p[0],q[0]),r2:Math.max(p[1],q[1])},p===q]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['l',E('#NAME?')];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const z=cmp();i++;return z;
};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
}
function W(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r};
if(s[0]==='=')(x.ast=P(s.slice(1))),order.push(ref);
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const forms=[...cells.values()].filter(x=>x.ast);
const ds=n=>{const s=new Set();(function w(x){if(!x)return;const k=x[0];if(k==='g'){for(const g of forms)if(g.c>=x[1].c1&&g.c<=x[1].c2&&g.r>=x[1].r1&&g.r<=x[1].r2)s.add(g)}else if(k==='b'){w(x[2]);w(x[3])}else if(k==='n')w(x[2]);else if(k==='p')w(x[1]);else if(k==='f')for(const a of x[2])w(a)})(n);return s};
const circ=new Set();
for(const f of forms){const seen=new Set([f]),st=[...ds(f.ast)];while(st.length){const x=st.pop();if(x===f){circ.add(f);break}if(!seen.has(x)){seen.add(x);st.push(...ds(x.ast))}}}
const CIRC=E('#CIRC!');
const G=(c,r)=>{const x=cells.get(r*32+c);return!x?null:circ.has(x)||x.busy?CIRC:'v' in x?x.v:(x.busy=1,x.v=ev(x.ast)??null,x.busy=0,x.v)};
const N=v=>{
if(typeof v==='number')return v;
if(v==null)return 0;
if(e(v))return v;
if(typeof v==='boolean')return v?1:0;
const q=NUMRE.exec(v);
return q?q[2]?+q[1]/100:+q[1]:E('#VALUE!');
};
const S=v=>typeof v==='string'?v:v==null?'':e(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':v===0?'0':String(Number(v.toPrecision(15)));
const Bo=v=>typeof v==='boolean'?v:e(v)?v:v==null?false:typeof v==='number'?v!==0:(v=v.toUpperCase())==='TRUE'?true:v==='FALSE'?false:E('#VALUE!');
const fin=x=>Number.isFinite(x)?x:E('#NUM!');
const whole=v=>e(v)?v:Math.trunc(v);
const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const nz=(v,o)=>v==null?(typeof o==='number'?0:typeof o==='string'?'':false):v;
const ord=(a,b)=>{a=nz(a,b);b=nz(b,a);const x=rank(a),y=rank(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const R=n=>n[0]==='g'?n[1]:null;
const L=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(G(c,r));return o};
const U=a=>{const o=[];for(const n of a){const q=R(n);if(q){for(const v of L(q)){if(e(v))return v;if(typeof v==='number')o.push(v)}}else{const v=N(ev(n));if(e(v))return v;o.push(v)}}return o};
const K=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||e(x)||rank(x)!==rank(v))continue;const o=ord(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const side=(a,left)=>{const t=S(ev(a[0]));if(e(t))return t;const n=a.length===2?whole(N(ev(a[1]))):1;if(e(n))return n;if(n<0)return E('#VALUE!');return left?t.slice(0,n):n?t.slice(-n):''};
const part=(a,k)=>{let n=N(ev(a[0]));if(e(n))return n;n=fl(n);if(n<61||n>2958465)return E('#NUM!');const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k]};
const F={
SUM:a=>{const x=U(a);return e(x)?x:fin(x.reduce((s,y)=>s+y,0))},
AVERAGE:a=>{const x=U(a);return e(x)?x:x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):E('#DIV/0!')},
MIN:a=>{const x=U(a);return e(x)?x:x.reduce((m,y)=>y<m?y:m,x[0]??0)},
MAX:a=>{const x=U(a);return e(x)?x:x.reduce((m,y)=>y>m?y:m,x[0]??0)},
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q){for(const v of L(q))if(typeof v==='number')n++}else{const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean')n++;else if(typeof v==='string'&&!e(N(v)))n++}}return n},
IF:a=>{const c=Bo(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{const v=ev(a[0]);if(e(v))return v;if(v==null)return E('#N/A');const q=R(a[1]);if(!q)return E('#VALUE!');const col=whole(N(ev(a[2])));if(e(col))return col;const ap=a.length===4?Bo(ev(a[3])):true;if(e(ap))return ap;if(col<1)return E('#VALUE!');if(col>q.c2-q.c1+1)return E('#REF!');const k=K(v,L({...q,c2:q.c1}),ap?1:0);return k<0?E('#N/A'):G(q.c1+col-1,q.r1+k)},
INDEX:a=>{const q=R(a[0]);if(!q)return E('#VALUE!');let r=whole(N(ev(a[1])));if(e(r))return r;let c=1;if(a.length===3){c=whole(N(ev(a[2])));if(e(c))return c}else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return E('#VALUE!');if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return E('#REF!');return G(q.c1+c-1,q.r1+r-1)},
MATCH:a=>{const v=ev(a[0]);if(e(v))return v;if(v==null)return E('#N/A');const q=R(a[1]);if(!q)return E('#VALUE!');let t=1;if(a.length===3){t=whole(N(ev(a[2])));if(e(t))return t;t=Math.sign(t)}if(q.r1!==q.r2&&q.c1!==q.c2)return E('#N/A');const k=K(v,L(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q?L(q):[ev(x)]){const t=S(v);if(e(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{const t=S(ev(a[0]));return e(t)?t:t.length},
DATE:a=>{const p=[];for(const x of a){const v=whole(N(ev(x)));if(e(v))return v;p.push(v)}const[y,mo,d]=p;if(y<1900||y>9999)return E('#NUM!');const ms=y*12+mo-1,yy=fl(ms/12);const s=Date.UTC(yy,ms-yy*12,1)/864e5+d+25568;return s<61||s>2958465?E('#NUM!'):s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
function bin(op,a,b){
if(op==='&'){const s=S(a);if(e(s))return s;const t=S(b);return e(t)?t:s+t}
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){if(e(a))return a;if(e(b))return b;const o=ord(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
const x=N(a);if(e(x))return x;
const y=N(b);if(e(y))return y;
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?E('#DIV/0!'):fin(x/y);
if(x===0&&y===0)return E('#NUM!');
if(x===0&&y<0)return E('#DIV/0!');
const p=Math.pow(x,y);
return Number.isNaN(p)?E('#NUM!'):fin(p);
}
function ev(n){
const[k,a,b,c]=n;
if(k==='l')return a;
if(k==='g')return b?G(a.c1,a.r1):E('#VALUE!');
if(k==='n'){if(a==='+')return ev(b);const x=N(ev(b));return e(x)?x:-x||0}
if(k==='p'){const x=N(ev(a));return e(x)?x:x/100}
if(k==='f')return Object.hasOwn(F,a)?F[a](b):E('#NAME?');
return bin(a,ev(b),ev(c));
}
const fmt=v=>e(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?v?'TRUE':'FALSE':''+(v||0);
return order.map(ref=>ref+'\t'+fmt(G(at(ref)[0],at(ref)[1]))+'\n').join('');
}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',W(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
