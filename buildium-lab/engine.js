/* Fictional rental accounting. All monetary values are integer cents. */
(function(root,factory){const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api; else root.Lab=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const DAY=86400000, now='2026-06-30', start='2026-06-01';
const props=[{id:'maple',name:'18 Maple Court',owner:'Avery Morgan'},{id:'birch',name:'27 Birch Lane',owner:'Jordan Ellis'}];
const leases=[{id:'L100',name:'Taylor Reed',property:'maple',unit:'1',rent:120000,from:'2026-01-01'},{id:'L200',name:'Morgan Lane',property:'birch',unit:'2',rent:80000,from:'2026-01-01'}];
const expense=['Repairs & Maintenance','Utilities','Management Fees'];
const vendors=['Maple Plumbing','Northlight Electric','Cedar Maintenance'];
const kinds=['Income statement','Balance sheet','Cash flow statement','Rent roll','Delinquent tenants','Unpaid bills by property','Unpaid bills by vendor','Income statement detailed','Income statement by unit','Rental owner statement'];
const ac={bank:'Operating Account',undep:'Undeposited Funds',ar:'Accounts Receivable',ap:'Accounts Payable',equity:'Opening Equity',deposit:'Security Deposit Liability',rent:'Rent Income'};
const sum=(ls,f=x=>x)=>ls.reduce((a,x)=>a+f(x),0);
const date=(s)=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Enter a valid date.');const n=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)throw Error('Enter a valid date.');return s};
const cents=(v)=>{const s=String(v??'').trim();if(!/^\d+(\.\d{1,2})?$/.test(s))throw Error('Enter an amount with up to two decimal places.');const [whole,part='']=s.split('.');const n=Number(whole)*100+Number(part.padEnd(2,'0'));if(!Number.isSafeInteger(n)||n<=0||n>100000000)throw Error('Enter an amount between $0.01 and $1,000,000.');return n};
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const uid=(s,p)=>p+String(++s.seq);
const lease=id=>{const l=leases.find(x=>x.id===id);if(!l)throw Error('Select a lease.');return l};
const pName=id=>props.find(x=>x.id===id)?.name??id;
const clean=(v)=>String(v??'').trim().slice(0,180);
const before=(x,d)=>x.date<=d;
function seed(){return {v:1,seq:0,charges:[{id:'seed-c',lease:'L200',date:'2026-04-01',amount:80000,account:ac.rent,memo:'April rent',boot:true}],payments:[],deposits:[],bills:[{id:'seed-b',property:'birch',unit:'2',vendor:'Northlight Electric',date:'2026-05-12',due:'2026-05-22',amount:6500,account:'Utilities',memo:'Common area power',reference:'EL-218',boot:true}],billPayments:[],batches:[],reports:{}}}
function exampleState(x){return x?.v===1&&Number.isSafeInteger(x.seq)&&['charges','payments','deposits','bills','billPayments','batches'].every(k=>Array.isArray(x[k]))&&x.reports&&typeof x.reports==='object'}
function charge(s,v){
 const l=lease(v.lease),d=date(v.date);if(d<l.from)throw Error('The charge cannot precede the lease.');
 if(![ac.rent,ac.deposit].includes(v.account))throw Error('Select a charge account.');
 const r={id:uid(s,'C'),lease:l.id,date:d,amount:cents(v.amount),account:v.account,memo:clean(v.memo)};s.charges.push(r);return r;
}
function remaining(s,c,asof=now){return c.amount-sum(s.payments.filter(x=>x.charge===c.id&&before(x,asof)),x=>x.amount)}
function receive(s,v){
 const l=lease(v.lease),d=date(v.date),c=s.charges.find(x=>x.id===v.charge&&x.lease===l.id),n=cents(v.amount);
 if(!c||d<c.date)throw Error('Choose an existing charge on or before the payment date.');
 if(n>remaining(s,c,'9999-12-31'))throw Error('The payment exceeds the unallocated balance on this charge.');
 if(v.method==='Check'&&!clean(v.reference))throw Error('Enter a practice check number.');
 const r={id:uid(s,'P'),lease:l.id,date:d,charge:c.id,amount:n,account:c.account,method:clean(v.method),reference:clean(v.reference),memo:clean(v.memo)};s.payments.push(r);return r;
}
function waiting(s,asof='9999-12-31'){const used=new Set(s.deposits.filter(x=>before(x,asof)).flatMap(x=>x.payments));return s.payments.filter(x=>before(x,asof)&&!used.has(x.id))}
function deposit(s,v){
 const d=date(v.date),ids=[...new Set(v.ids??[])],available=waiting(s),rows=ids.map(id=>available.find(x=>x.id===id));
 if(!rows.length||rows.some(x=>!x||x.date>d))throw Error('Select undeposited receipts dated on or before this deposit.');
 if(rows.some(x=>x.account===ac.deposit))throw Error('This lesson has only an operating account. Security-deposit receipts stay in undeposited funds in this demo.');
 const r={id:uid(s,'D'),date:d,payments:ids,amount:sum(rows,x=>x.amount),memo:clean(v.memo)};s.deposits.push(r);return r;
}
function bill(s,v){
 const d=date(v.date),due=date(v.due),p=props.find(x=>x.id===v.property),l=leases.find(x=>x.property===v.property&&x.unit===v.unit);
 if(due<d)throw Error('The due date cannot precede the bill date.');
 if(!p||!l||!vendors.includes(v.vendor)||!expense.includes(v.account))throw Error('Select a valid property, unit, vendor and expense account.');
 const r={id:uid(s,'B'),property:p.id,unit:l.unit,vendor:v.vendor,date:d,due,amount:cents(v.amount),account:v.account,memo:clean(v.memo),reference:clean(v.reference),attachment:clean(v.attachment)};s.bills.push(r);return r;
}
const paid=(s,b,d='9999-12-31')=>s.billPayments.find(p=>p.bill===b.id&&before(p,d));
function pay(s,v){
 const d=date(v.date),ids=[...new Set(v.ids??[])],bs=ids.map(id=>s.bills.find(b=>b.id===id));
 if(!ids.length||bs.some(b=>!b||b.date>d||paid(s,b)))throw Error('Choose unpaid bills dated on or before the payment.');
 if(!clean(v.reference))throw Error('Enter a practice check number.');
 const dates=[d,...s.billPayments.map(x=>x.date)].filter(x=>x>=d).sort();
 for(const p of props){
  const n=sum(bs.filter(b=>b.property===p.id),b=>b.amount);
  if(n&&dates.some(t=>n>balance(s,ac.bank,t,p.id)))throw Error('Insufficient recorded operating cash for '+p.name+' on or after that date.');
 }
 const rs=bs.map(b=>({id:uid(s,'K'),bill:b.id,date:d,amount:b.amount,reference:clean(v.reference)}));s.billPayments.push(...rs);return rs;
}
function journal(s){
 const entries=[]; const post=(d,p,debit,credit,n,id,memo,unit='')=>entries.push({date:d,property:p,unit,debit,credit,n,id,memo});
 post('2026-01-01','maple',ac.bank,ac.equity,500000,'OPEN1','Opening operating cash');
 post('2026-01-01','birch',ac.bank,ac.equity,250000,'OPEN2','Opening operating cash');
 for(const c of s.charges){const l=lease(c.lease);post(c.date,l.property,ac.ar,c.account,c.amount,c.id,c.memo,l.unit)}
 for(const r of s.payments){const l=lease(r.lease);post(r.date,l.property,ac.undep,ac.ar,r.amount,r.id,r.memo,l.unit)}
 for(const d of s.deposits)for(const id of d.payments){const r=s.payments.find(x=>x.id===id);if(r){const l=lease(r.lease);post(d.date,l.property,ac.bank,ac.undep,r.amount,d.id,d.memo,l.unit)}}
 for(const b of s.bills){post(b.date,b.property,b.account,ac.ap,b.amount,b.id,b.memo,b.unit);const k=paid(s,b);if(k)post(k.date,b.property,ac.ap,ac.bank,k.amount,k.id,b.memo,b.unit)}
 return entries.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id,'en',{numeric:true}));
}
const scope=(row,p)=>!p||row.property===p;
const range=(date,from,to)=>date>=from&&date<=to;
function balance(s,account,asof=now,property=''){return sum(journal(s).filter(x=>before(x,asof)&&scope(x,property)),x=>(x.debit===account?x.n:0)-(x.credit===account?x.n:0))}
function aging(dateDue,asof){const n=Math.floor((Date.parse(asof)-Date.parse(dateDue))/DAY);return n<=0?0:n<=30?1:n<=60?2:n<=90?3:4}
function agingLines(rows,key){const g=new Map();for(const row of rows){const label=key(row);if(!g.has(label))g.set(label,[0,0,0,0,0]);g.get(label)[row.bucket]+=row.amount}return [...g].map(([k,v])=>[k,...v.map(money),money(sum(v))])}
function report(s,v){
 const key=v.key, to=date(v.to??now), from=date(v.from??start), p=v.property??'', cash=v.basis==='Cash',unit=v.unit??'',account=v.account??'';
 if(!kinds.includes(key))throw Error('Select a report.');
 if(p&&!props.some(x=>x.id===p))throw Error('Select a property.');
 if(to<from)throw Error('The end date cannot precede the start date.');
 const post=journal(s).filter(x=>scope(x,p));
 const cashIn=sum(post.filter(x=>range(x.date,from,to)&&x.debit===ac.bank&&x.credit===ac.undep),x=>x.n), openingAdded=sum(post.filter(x=>range(x.date,from,to)&&x.debit===ac.bank&&x.credit===ac.equity),x=>x.n), cashOut=sum(post.filter(x=>range(x.date,from,to)&&x.credit===ac.bank),x=>x.n);
 const accEntries=[...s.charges.filter(x=>x.account===ac.rent).map(x=>({...x,...lease(x.lease),id:x.id,d:x.date,amount:x.amount,income:true})),...s.bills.map(x=>({...x,d:x.date,income:false}))];
 const cashEntries=[...s.payments.filter(x=>x.account===ac.rent).map(x=>({...x,...lease(x.lease),id:x.id,d:x.date,amount:x.amount,income:true})),...s.bills.flatMap(x=>{const k=paid(s,x);return k?[{...x,d:k.date,income:false}]:[]})];
 const entries=(cash?cashEntries:accEntries).filter(x=>scope(x,p)&&range(x.d,from,to)&&(!unit||x.unit===unit)&&(!account||x.account===account)).sort((a,b)=>a.d.localeCompare(b.d)||a.id.localeCompare(b.id));
 const income=sum(entries.filter(x=>x.income),x=>x.amount), costs=sum(entries.filter(x=>!x.income),x=>x.amount);
 const standard=(rows,heads=['Account','Amount'],short='')=>({key,heads,rows,short,notes:[]});
 if(key==='Income statement')return standard([[ac.rent,money(income)],...expense.map(a=>[a,money(sum(entries.filter(x=>x.account===a),x=>x.amount))]),['Total expenses',money(costs)],['Net income',money(income-costs)]]);
 if(key==='Income statement detailed'||key==='Income statement by unit'){
  const rows=entries.map(x=>[x.d,pName(x.property),x.unit,x.account,x.memo,money(x.income?x.amount:-x.amount)]);
  rows.push(['','','','Net income','',money(income-costs)]);
  return standard(rows,['Date','Property','Unit','Account','Memo','Amount']);
 }
 if(key==='Balance sheet'){
   const bank=balance(s,ac.bank,to,p),undep=balance(s,ac.undep,to,p),ar=balance(s,ac.ar,to,p);
   const liabilities=-balance(s,ac.ap,to,p), sd=-balance(s,ac.deposit,to,p), equity=-balance(s,ac.equity,to,p);
   const accumulated=-balance(s,ac.rent,to,p)-sum(expense,a=>balance(s,a,to,p));
   return standard([[ac.bank,money(bank)],[ac.undep,money(undep)],[ac.ar,money(ar)],['Total assets',money(bank+undep+ar)],[ac.ap,money(liabilities)],[ac.deposit,money(sd)],[ac.equity,money(equity)],['Accumulated earnings',money(accumulated)],['Total liabilities and equity',money(liabilities+sd+equity+accumulated)]],['Account','Amount'],'Accrual balance sheet');
 }
 if(key==='Cash flow statement'){
   const opening=sum(post.filter(x=>x.date<from),x=>(x.debit===ac.bank?x.n:0)-(x.credit===ac.bank?x.n:0));
   return standard([['Beginning operating cash',money(opening)],['Deposited receipts',money(cashIn)],['Vendor checks',money(-cashOut)],['Opening equity / contributions',money(openingAdded)],['Net cash change',money(cashIn-cashOut+openingAdded)],['Ending operating cash',money(opening+cashIn-cashOut+openingAdded)]]);
 }
 if(key==='Rent roll'){
  return standard(leases.filter(l=>scope(l,p)&&l.from<=to).map(l=>[pName(l.property),l.unit,l.name,l.from,money(l.rent),money(sum(s.charges.filter(x=>x.lease===l.id&&before(x,to)),x=>remaining(s,x,to)))]),['Property','Unit','Tenant','Lease start','Monthly rent','Open balance']);
 }
 if(key==='Delinquent tenants'){
  const rows=s.charges.filter(c=>c.date<to&&scope(lease(c.lease),p)).map(c=>({c,amount:remaining(s,c,to),bucket:aging(c.date,to)})).filter(x=>x.amount>0);
  return standard(agingLines(rows,row=>lease(row.c.lease).name),['Tenant','Current','1–30 days','31–60 days','61–90 days','Over 90 days','Total']);
 }
 if(key.startsWith('Unpaid bills')){
  const rows=s.bills.filter(b=>before(b,to)&&scope(b,p)&&!paid(s,b,to)).map(b=>({b,amount:b.amount,bucket:aging(b.due,to)}));
  return standard(agingLines(rows,row=>key.endsWith('property')?pName(row.b.property):row.b.vendor),[key.endsWith('property')?'Property':'Vendor','Current','1–30 days','31–60 days','61–90 days','Over 90 days','Total']);
 }
 const ownerRows=[['Deposited receipts',money(cashIn)],['Vendor checks',money(-cashOut)],['Net operating cash activity',money(cashIn-cashOut)],['Ending operating cash',money(balance(s,ac.bank,to,p))]];
 if(v.includeIncome)ownerRows.push(['Income statement · Net income',money(income-costs)]);
 if(v.includeDetails)ownerRows.push(...post.filter(x=>range(x.date,from,to)&&(x.debit===ac.bank||x.credit===ac.bank)).map(x=>[x.date+' · '+pName(x.property)+' · '+(x.memo||x.id),money(x.debit===ac.bank?x.n:-x.n)]));
 const out=standard(ownerRows,['Activity','Amount'],'Training owner statement, not a production distribution calculation.');
 out.notes=v.message?[clean(v.message)]:[];return out;
}
function makeBatch(s,v){
 const p=props.find(x=>x.id===v.property),list=[...new Set(v.reports??[])],from=date(v.from),to=date(v.to);
 if(!p||!list.length||list.some(k=>!kinds.includes(k)))throw Error('Choose a property and at least one report.');
 if(to<from)throw Error('The end date cannot precede the start date.');
 const reports=list.map(key=>report(s,{key,property:p.id,from,to,basis:v.basis,includeIncome:true,includeDetails:true})),attach=(v.attach??[]).filter(id=>s.bills.some(b=>b.id===id&&b.property===p.id));
 const row={id:uid(s,'PACK'),property:p.id,owner:p.owner,from,to,reports,attach,format:v.format==='Separate reports'?'Separate reports':'Consolidated packet',status:'Generated',filename:p.name+' - June accounting packet'};
 s.batches.push(row);return row;
}
function share(s,v){const b=s.batches.find(x=>x.id===v.id),n=clean(v.filename);
 if(!b||b.status!=='Generated'||v.owner!==b.owner||!n)throw Error('Select the fictional owner and name the generated packet.');
 b.filename=n;b.status='Shared (simulation)';return b}
return {start,now,props,leases,expense,vendors,kinds,ac,seed,exampleState,date,cents,money,pName,remaining,waiting,paid,journal,balance,charge,receive,deposit,bill,pay,report,makeBatch,share};
});
