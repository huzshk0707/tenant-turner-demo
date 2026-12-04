/* All mutations are local and pass through engine.js. No server or production integrations. */
'use strict';
const $=s=>document.querySelector(s), L=Lab, K='buildium-accounting-lab-v1', MOD='buildium-accounting-lab-mode', STEP='buildium-accounting-lab-step';
let noticeTimer;
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
let state=L.seed();
try{const candidate=JSON.parse(read(K));if(L.exampleState(candidate))state=candidate}catch{}
let mode=read(MOD)==='free'?'free':'tutorial', step=Math.min(9,Math.max(0,Number(read(STEP))||0)), activeLease='L100', reportQuery='', selectedReport='', lastReport=null, reportValues={}, bankOnly='', billStatus='All', billProperty='', billVendor='', packetView='', ledgerType='All';
const labState=()=>write(K,JSON.stringify(state));
const h=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0), m=L.money;
const toast=value=>{$('#toast').textContent=value;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',2800)};
const labels={dashboard:'Overview',rentals:'Rentals · Rent roll',ledger:'Rentals · Financials',balances:'Rentals',banking:'Accounting',bills:'Accounting',reports:'Reports',packets:'Reports',portal:'Rental Owner Portal'};
const route=()=>Object.hasOwn(labels,location.hash.slice(1))?location.hash.slice(1):'dashboard';
const link=(dest,label)=>'<a class="btn" href="#'+dest+'">'+h(label)+'</a>';
const button=(label,id,primary=false)=>'<button type="button" class="btn '+(primary?'primary':'')+'" data-do="'+id+'">'+h(label)+'</button>';
const opt=(value,label=value,selected='')=>'<option value="'+h(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+h(label)+'</option>';
const field=(title,markup,wide=false)=>'<label class="field'+(wide?' full':'')+'">'+h(title)+markup.replace(/^<(input|select|textarea)\b/,(_,tag)=>'<'+tag+' aria-label="'+h(title)+'"')+'</label>';
const inp=(name,value,attrs='')=>'<input name="'+name+'" value="'+h(value)+'" '+attrs+'>';
const dropdown=(name,options)=>'<select name="'+name+'">'+options+'</select>';
const prop=(v='',all='All rentals')=>opt('',all,v)+L.props.map(p=>opt(p.id,p.name,v)).join('');
const strip=(str)=>({Cash:'Cash',Accrual:'Accrual'}[str]||'Accrual');
const basis=(v='Accrual')=>dropdown('basis',['Cash','Accrual'].map(x=>opt(x,x,v)).join(''));
const mark=(name,label,checked=false,val='yes')=>'<label class="check"><input type="checkbox" name="'+name+'" value="'+h(val)+'"'+(checked?' checked':'')+'>'+h(label)+'</label>';
const table=(heads,rows,html=false)=>'<div class="scroll"><table><thead><tr>'+heads.map(x=>'<th scope="col">'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(x=>'<td>'+(html?x:h(x))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+heads.length+'">No matching records.</td></tr>')+'</tbody></table></div>';
const stat=(v,l)=>'<div class="stat"><strong>'+h(v)+'</strong><span>'+h(l)+'</span></div>';
const tag=(v,cls='')=>'<span class="label '+cls+'">'+h(v)+'</span>';
const heading=(r,t,sub='',actions='')=>'<header class="page-head"><div><p class="eyebrow">'+h(labels[r])+'</p><h1>'+h(t)+'</h1>'+(sub?'<p class="subtle">'+h(sub)+'</p>':'')+'</div><div class="actions">'+actions+'</div></header>';
const moneyInput=()=>inp('amount','','type="number" min="0.01" max="1000000" step="0.01" required inputmode="decimal"');
const dt=(name,value)=>inp(name,value,'type="date" required');
const fetchForm=form=>Object.fromEntries(new FormData(form));
const openFor=(id)=>state.charges.filter(c=>c.lease===id&&L.remaining(state,c,'9999-12-31')>0);
const accounts=(values,selected)=>values.map(x=>opt(x,x,selected)).join('');
const hasReport=k=>Object.keys(state.reports).some(x=>x===k||x.startsWith(k+' · '));
const lessons=[
 ['Post June rent','ledger','Open Taylor Reed’s ledger. Enter a $1,200 Rent Income charge dated June 1, 2026.',()=>state.charges.some(x=>x.lease==='L100'&&x.amount===120000&&x.account===L.ac.rent&&x.date==='2026-06-01')],
 ['Receive a partial payment','ledger','Receive $1,000 on June 3, 2026. Select Check, use practice check number 104, and allocate it to the June rent charge. The target open balance is $200.',()=>state.payments.some(x=>x.lease==='L100'&&x.amount===100000&&x.date==='2026-06-03'&&state.charges.some(c=>c.id===x.charge&&c.date==='2026-06-01'&&c.amount===120000&&c.account===L.ac.rent))],
 ['Record the bank deposit','banking','Open Operating Account. Record a June 4, 2026 deposit with the $1,000 rent receipt. It should disappear from undeposited funds and appear in the register.',()=>state.deposits.some(d=>d.date==='2026-06-04'&&d.payments.some(id=>state.payments.some(p=>p.id===id&&p.lease==='L100'&&p.amount===100000&&p.date==='2026-06-03')))],
 ['Record a vendor bill','bills','Record a June 5 bill, due June 15: Maple Plumbing, 18 Maple Court, unit 1, Repairs & Maintenance, $150. Use “Leaky faucet” for the memo.',()=>state.bills.some(x=>x.property==='maple'&&x.vendor==='Maple Plumbing'&&x.amount===15000&&x.account==='Repairs & Maintenance'&&x.date==='2026-06-05'&&x.due==='2026-06-15')],
 ['Review payables before paying','reports','Open Unpaid bills by property and Unpaid bills by vendor. Run both through June 30 while the $150 Maple bill is still unpaid.',()=>['Unpaid bills by property','Unpaid bills by vendor'].every(k=>state.reports[k+' · Maple unpaid'])],
 ['Pay the vendor by check','bills','Filter for Maple Plumbing, generate the bill list, select the $150 bill and Operating Account, then record June 10 with check number 501. This is a simulation.',()=>state.billPayments.some(k=>k.date==='2026-06-10'&&state.bills.some(b=>b.id===k.bill&&b.property==='maple'&&b.amount===15000&&b.vendor==='Maple Plumbing'))],
 ['Run the financial and lease reports','reports','Run all seven listed views: Income statement, Balance sheet, Cash flow statement, Rent roll, Delinquent tenants, and the two expense-detail versions (Income statement detailed and Income statement by unit). The two payables views were practiced earlier.',()=>L.kinds.filter(k=>!k.startsWith('Unpaid bills')&&k!=='Rental owner statement').every(hasReport)],
 ['Build the owner statement','reports','Open Rental owner statement. Choose 18 Maple Court and June 1–30. Include the income statement and transaction details, then Run report.',()=>!!state.reports['Rental owner statement · Maple detailed']],
 ['Generate and share an owner packet','packets','Create a Maple Court batch with Balance sheet and Rental owner statement. Include the $150 bill as a simulated supporting document, generate the batch, and share it with Avery Morgan.',()=>state.batches.some(b=>b.property==='maple'&&b.status.startsWith('Shared')&&b.reports.some(x=>x.key==='Balance sheet')&&b.reports.some(x=>x.key==='Rental owner statement')&&b.attach.some(id=>state.bills.some(x=>x.id===id&&x.amount===15000)))],
 ['Verify the owner view','portal','Open the shared packet as the fictional owner. Review the report and check that the supporting bill appears with it.',()=>state.batches.some(b=>b.viewed)]
];
function guide(){
 const e=$('#guide');e.hidden=mode!=='tutorial';if(e.hidden)return;
 const [title,r,body,done]=lessons[step],n=lessons.filter(x=>x[3]()).length;
 e.innerHTML='<small>GUIDED COURSE · '+n+'/'+lessons.length+' checked</small><h2>'+h((step+1)+'. '+title)+'</h2><p>'+h(body)+'</p><div class="buttons">'+link(r,'Open this screen')+' '+(done()?tag('Checkpoint passed','paid'):tag('Checkpoint not yet met'))+' <button class="btn" type="button" data-step="'+Math.min(step+1,lessons.length-1)+'" '+(step===9?'disabled':'')+'>Next lesson</button></div><div class="steps" aria-label="Jump to a lesson">'+lessons.map((x,i)=>'<button type="button" data-step="'+i+'" aria-label="'+h((i+1)+'. '+x[0])+ '" '+(i===step?'aria-current="step" ':'')+(x[3]()?'data-done':'')+'>'+ (x[3]()?'✓':i+1)+'</button>').join('')+'</div>';
}
function render(){
 const r=route();document.querySelectorAll('.side nav a').forEach(a=>a.hash==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#tutorial').setAttribute('aria-pressed',String(mode==='tutorial'));$('#free').setAttribute('aria-pressed',String(mode==='free'));
 guide();$('#work').innerHTML=pages[r]();
}
function selectLease(id){activeLease=id;ledgerType='All';if(route()==='ledger')render();else location.hash='ledger'}
function modal(title,fields,onSubmit,label='Save',setup=null){
 const d=$('#modal');if(d.open)d.close();
 d.innerHTML='<form><header><h2 id="modal-title">'+h(title)+'</h2><button class="btn" type="button" data-close aria-label="Close dialog">×</button></header><section>'+fields+'</section><p class="error" role="alert"></p><footer><button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="submit">'+h(label)+'</button></footer></form>';
 const f=d.querySelector('form');for(const b of d.querySelectorAll('[data-close]'))b.onclick=()=>d.close();
 f.onsubmit=e=>{e.preventDefault();if(!f.reportValidity())return;try{const result=onSubmit(fetchForm(f),new FormData(f));if(result!=='keep'){d.close();labState();render()}}catch(err){d.querySelector('.error').textContent=err.message}};
 if(setup)setup(f);d.showModal();
}
const grid=(fields)=>'<div class="form-grid">'+fields.join('')+'</div>';
const pages={
dashboard(){return heading('dashboard','Practice the full accounting cycle','June 2026 · fictional portfolio')+'<div class="stats">'+stat(m(L.balance(state,L.ac.bank)), 'Operating cash')+stat(m(L.balance(state,L.ac.ar)), 'Open tenant receivables')+stat(m(-L.balance(state,L.ac.ap)), 'Unpaid bills')+'</div><section class="panel"><h2>Start here</h2><p>In Tutorial mode the June case advances through the same connected records. In Free practice you can start from any workspace. Refreshing keeps your practice data in this browser.</p><div class="route-grid">'+link('ledger','1. Open the lease ledger')+link('banking','2. Review banking')+link('bills','3. Work with bills')+link('reports','4. Run reports')+link('packets','5. Build an owner packet')+'</div></section>'},
rentals(){return heading('rentals','Rent roll','Select a fictional lease to open Financials → Ledger')+'<section class="panel">'+table(['Property','Unit','Tenant','Rent','Lease'],L.leases.map(x=>[h(L.pName(x.property)),h(x.unit),h(x.name),h(m(x.rent)),button('Open lease','lease:'+x.id)]),true)+'</section>'},
ledger(){
 const l=L.leases.find(x=>x.id===activeLease),cs=state.charges.filter(x=>x.lease===l.id),ps=state.payments.filter(x=>x.lease===l.id),rows=[...cs.map(x=>({...x,type:'Charge'})),...ps.map(x=>({...x,type:'Payment',amount:-x.amount}))].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id,'en',{numeric:true}));
 let running=0;const tableRows=rows.map(x=>{running+=x.amount;return [x.date,x.type,x.account,x.memo,x.amount>0?m(x.amount):'—',x.amount<0?m(-x.amount):'—',m(running)]}).filter(x=>ledgerType==='All'||x[1]===ledgerType);
 return heading('ledger',L.pName(l.property)+' · Unit '+l.unit+' · '+l.name,'Active lease · '+l.id+' · Financials / Ledger',button('Receive payment','receive',true)+button('Enter charge','charge'))+'<div class="stats">'+stat(m(running),'Lease ledger balance')+stat(m(l.rent),'Monthly rent')+'</div><section class="panel"><div class="filters">'+field('Lease',dropdown('ledger-lease',L.leases.map(x=>opt(x.id,x.name,x.id===l.id?x.id:'')).join('')))+field('Transactions',dropdown('ledger-type',accounts(['All','Charge','Payment'],ledgerType)))+'</div>'+table(['Date','Type','Account','Memo','Increase','Decrease','Balance'],tableRows)+'</section>';
},
balances(){const rows=L.leases.map(l=>{const n=sum(state.charges.filter(c=>c.lease===l.id),c=>L.remaining(state,c));return [h(L.pName(l.property)),h(l.name),h(m(n)),button('Open lease','lease:'+l.id)]}).filter(x=>x[2]!=='$0.00');return heading('balances','Outstanding lease balances','As of '+L.now,link('reports','Open aging reports'))+'<section class="panel">'+table(['Property','Tenant','Balance','Lease'],rows,true)+'</section>'},
banking(){
 const us=L.waiting(state),j=L.journal(state).filter(x=>x.debit===L.ac.bank||x.credit===L.ac.bank);
 let run=0;const rows=j.map(x=>{run+=x.debit===L.ac.bank?x.n:-x.n;return {x,run}}).filter(({x})=>!bankOnly||x.property===bankOnly);
 return heading('banking','Banking · Operating Account','Property-level register · practice only',button('Record deposit','deposit',true))+'<div class="stats">'+stat(m(L.balance(state,L.ac.bank,'9999-12-31')),'Operating cash')+stat(m(sum(us,x=>x.amount)),'Undeposited receipts')+'</div><section class="panel"><h2>Account register</h2><div class="filters">'+field('Property',dropdown('bank-property',prop(bankOnly)))+'</div>'+table(['Date','Property','Reference','Memo','Payment','Deposit / opening','Portfolio running balance'],rows.map(({x,run})=>[x.date,L.pName(x.property),x.id,x.memo,x.credit===L.ac.bank?m(x.n):'—',x.debit===L.ac.bank?m(x.n):'—',m(run)]))+'</section>';
},
bills(){const bs=state.bills.filter(b=>(billStatus==='All'||(billStatus==='Paid')===!!L.paid(state,b))&&(!billProperty||b.property===billProperty)&&(!billVendor||b.vendor===billVendor));
 return heading('bills','Bills','Code invoices, filter unpaid bills, and record checks.',button('Record bill','bill',true)+button('Pay bills by check','pay'))+'<section class="panel"><div class="filters">'+field('Property',dropdown('bill-property',prop(billProperty)))+field('Vendor',dropdown('bill-vendor',opt('','All vendors',billVendor)+accounts(L.vendors,billVendor)))+field('Status',dropdown('bill-status',accounts(['All','Unpaid','Paid'],billStatus)))+'</div>'+table(['Status','Due','Vendor','Property / unit','Account','Memo','Amount','Detail'],bs.map(b=>[L.paid(state,b)?tag('Paid','paid'):tag(b.due<L.now?'Overdue':'Unpaid','open'),h(b.due),h(b.vendor),h(L.pName(b.property)+' · '+b.unit),h(b.account),h(b.memo),h(m(b.amount)),button('View bill','openbill:'+b.id)]),true)+'</section>';
},
reports(){
 const list=L.kinds.filter(x=>x.toLowerCase().includes(reportQuery.toLowerCase())),v=reportValues;
 if(!selectedReport)return heading('reports','Reports','Individual reports',link('packets','Batched reports'))+'<section class="panel">'+field('Search reports',inp('report-search',reportQuery,'type="search"'))+'<h2>Financial, lease and owner reports</h2><div class="report-grid" id="report-list">'+catalog(list)+'</div></section>';
 const key=selectedReport,asof=key==='Balance sheet'||key==='Rent roll'||key==='Delinquent tenants'||key.startsWith('Unpaid bills'),detailed=key==='Income statement detailed'||key==='Income statement by unit',canBasis=detailed||['Income statement','Rental owner statement'].includes(key);
 return heading('reports',key,asof?'As-of reporting':'Period reporting',button('Back to reports','catalog'))+'<section class="panel"><form id="report-form"><div class="filters">'+field('Property',dropdown('property',prop(v.property)))+(!asof?field('From',dt('from',v.from??L.start)):'')+field(asof?'As of':'To',dt('to',v.to??L.now))+(canBasis?field('Accounting basis',basis(v.basis)):'')+(detailed?field('Unit',dropdown('unit',opt('','All units',v.unit)+accounts(['1','2'],v.unit)))+field('Account',dropdown('account',opt('','All accounts',v.account)+accounts(L.expense,v.account))):'')+'</div>'+
 (key==='Rental owner statement'?'<div class="filters">'+mark('includeIncome','Income statement',v.includeIncome!==false)+mark('includeDetails','Transaction details',v.includeDetails!==false)+field('Statement message',inp('message',v.message??'','maxlength="180"'))+'</div>':'')+
 '<div class="actions"><button class="btn primary" type="submit">Run report</button>'+(lastReport?button('Export CSV','export'):'')+'</div><div class="error" id="report-error" role="alert"></div></form></section>'+
 (lastReport?'<section class="panel"><h2>Report result</h2>'+reportBlock(lastReport)+'</section>':'');
},
packets(){
 const rows=state.batches.map(b=>[h(b.filename),h(L.pName(b.property)),h(b.owner),h(b.status),h(b.format),button('View packet','preview:'+b.id)+(b.status==='Generated'?' '+button('Share','share:'+b.id):'')]);
 return heading('packets','Batched reports','Build practice owner packets and check sharing status.',button('Create batch','batch',true))+'<section class="panel"><h2>Recent batched reports</h2>'+table(['Title','Property','Owner','Status','Output','Actions'],rows,true)+'</section>';
},
portal(){
 const records=state.batches.filter(b=>b.status.startsWith('Shared'));
 const b=records.find(x=>x.id===packetView);
 return heading('portal','Documents','Simulated recipient view. No notification was sent.')+'<section class="panel"><h2>Shared reports</h2>'+table(['Name','Owner','Category','Action'],records.map(x=>[h(x.filename),h(x.owner),'Shared Reports',button('Open document','portal:'+x.id)+' '+button('Preview notification','notification:'+x.id)]),true)+'</section>'+
 (b?'<section class="panel"><h2>'+h(b.filename)+'</h2><p>'+h(b.owner)+' · '+h(b.from)+' to '+h(b.to)+'</p>'+packetBlock(b)+'</section>':'');
}};
const catalog=list=>list.length?list.map(k=>'<button type="button" class="report-link" data-do="report:'+h(k)+'">'+h(k)+'</button>').join(''):'<p>No report names found.</p>';
function reportBlock(r){return (r.short?'<p class="hint">'+h(r.short)+'</p>':'')+table(r.heads,r.rows)+(r.notes.length?'<p>'+h(r.notes.join(' '))+'</p>':'')}
function packetBlock(b){return b.reports.map(r=>'<h3>'+h(r.key)+'</h3>'+reportBlock(r)).join('')+'<h3>Supporting bills</h3>'+(b.attach.length?'<ul>'+b.attach.map(id=>{const x=state.bills.find(v=>v.id===id);return '<li>'+h(x?[x.vendor,x.memo,m(x.amount),x.attachment||'simulated bill copy'].join(' · '):id)+'</li>'}).join('')+'</ul>':'<p>No attachments selected.</p>')}
function action(id){
 const [k,...bits]=id.split(':'),v=bits.join(':');
 if(k==='lease'){selectLease(v);return}
 if(k==='report'){selectedReport=v;lastReport=null;reportValues={};render();return}
 if(k==='catalog'){selectedReport='';lastReport=null;render();return}
 if(k==='charge'){
  modal('Enter charge',grid([field('Date',dt('date',L.start)),field('Account',dropdown('account',accounts([L.ac.rent,L.ac.deposit]))),field('Amount',moneyInput()),field('Memo',inp('memo','','maxlength="180"'))]),form=>{L.charge(state,{...form,lease:activeLease});toast('Charge added to the lease ledger.');});return;
 }
 if(k==='receive'){
  const open=openFor(activeLease);
  modal('Receive payment',open.length?grid([field('Date',dt('date','2026-06-03')),field('Amount',moneyInput()),field('Payment method',dropdown('method',accounts(['Check','Cash','Other']))),field('Check / reference number',inp('reference','','maxlength="24"')),field('Received from',inp('payer',L.leases.find(x=>x.id===activeLease).name,'readonly')),field('Memo',inp('memo','','maxlength="180"')),field('Apply payment to balances',dropdown('charge',open.map(x=>opt(x.id,x.date+' · '+x.account+' · '+m(L.remaining(state,x,'9999-12-31')))).join(''))),mark('receipt','Show a receipt after saving')]):'<p>No open charges on this lease. Enter a charge first.</p>',form=>{if(!open.length)throw Error('Enter a charge before recording a payment.');const n=L.receive(state,{...form,lease:activeLease});toast(form.receipt?'Practice receipt '+n.id+' · '+m(n.amount)+'. Nothing sent.':'Payment received; available to deposit.');},'Save payment');return;
 }
 if(k==='deposit'){
  const open=L.waiting(state);
  modal('Record deposit',grid([field('Deposit bank account',dropdown('bank',opt(L.ac.bank))),field('Date',dt('date','2026-06-04')),field('Memo',inp('memo','','maxlength="180"'))])+'<h3>Undeposited payments</h3>'+(open.length?open.map(x=>mark('ids',x.date+' · '+L.leases.find(l=>l.id===x.lease).name+' · '+m(x.amount),false,x.id)).join(''):'<p>No receipts are waiting to deposit.</p>')+'<p class="hint" id="deposit-total">Selected: $0.00</p>',(f,data)=>{L.deposit(state,{...f,ids:data.getAll('ids')});toast('Deposit posted to the operating register.');},'Save',f=>f.onchange=()=>{$('#deposit-total').textContent='Selected: '+m(sum(open.filter(x=>[...f.querySelectorAll('[name=ids]:checked')].some(e=>e.value===x.id)),x=>x.amount))});return;
 }
 if(k==='bill'){
  modal('Record bill',grid([field('Date',dt('date','2026-06-05')),field('Due date',dt('due','2026-06-15')),field('Pay to',dropdown('vendor',accounts(L.vendors))),field('Reference number',inp('reference','','maxlength="24"')),field('Property or company',dropdown('property',L.props.map(p=>opt(p.id,p.name)).join(''))),field('Unit',dropdown('unit',opt('1'))),field('Expense account',dropdown('account',accounts(L.expense))),field('Amount',moneyInput()),field('Memo',inp('memo','','maxlength="180"')),field('Bill attachment (name only; not uploaded)',inp('attachment','','type="file"'))]),(f,data)=>{L.bill(state,{...f,attachment:data.get('attachment')?.name??''});toast('Bill saved as unpaid.');},'Save',form=>{form.elements.property.onchange=()=>{form.elements.unit.innerHTML=L.leases.filter(l=>l.property===form.elements.property.value).map(l=>opt(l.unit)).join('')}});return;
 }
 if(k==='openbill'){const b=state.bills.find(x=>x.id===v);if(!b)return;modal('Bill details',reportBlock({heads:['Field','Value'],rows:[['Vendor',b.vendor],['Property',L.pName(b.property)],['Amount',m(b.amount)],['Account',b.account],['Status',L.paid(state,b)?'Paid':'Unpaid'],['Attachment',b.attachment||'No file selected']],notes:[]}),()=>{},'Close');return}
 if(k==='pay'){
  modal('Pay bills by check · Find bills to pay',grid([field('Vendor',dropdown('vendor',opt('','All vendors')+accounts(L.vendors))),field('Property',dropdown('property',prop()))]),f=>{payList(f);return 'keep'},'Generate list of bills');return;
 }
 if(k==='batch'){batchWizard();return}
 if(k==='preview'){const b=state.batches.find(x=>x.id===v);if(b)modal(b.filename,packetBlock(b),()=>{},'Close');return}
 if(k==='share'){const b=state.batches.find(x=>x.id===v);if(b)modal('Share batched reports · Select recipients','<p class="hint">Simulation only. No message or document leaves this browser.</p>'+grid([field('Rental owner',dropdown('owner',opt('','Choose owner')+opt(b.owner))),field('Shared file name',inp('filename',b.filename,'required maxlength="180"'))]),f=>{L.share(state,{...f,id:b.id});toast('Shared in the practice owner portal. Nothing was sent.');},'Share in simulation');return}
 if(k==='notification'){const b=state.batches.find(x=>x.id===v&&x.status.startsWith('Shared'));if(b)modal('View new shared reports!','<p>Hi '+h(b.owner)+',</p><p>A new practice report is ready in Documents.</p><p><strong>'+h(b.filename)+'</strong></p><p class="hint">Simulated email preview. No email was sent.</p>',()=>{packetView=b.id;b.viewed=true;},'View shared reports');return}
 if(k==='portal'){const b=state.batches.find(x=>x.id===v&&x.status.startsWith('Shared'));if(b){b.viewed=true;packetView=b.id;labState();render()}return}
 if(k==='export'&&lastReport){const all=[lastReport.heads,...lastReport.rows],csv=all.map(r=>r.map(x=>{const val=String(x);return '"'+(/^[=+@-]/.test(val)&&!/^[-]?\$[\d,.]+$/.test(val)?"'":'')+val.replaceAll('"','""')+'"'}).join(',')).join('\r\n');const href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=href;a.download=selectedReport.toLowerCase().replaceAll(' ','-')+'-practice.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000)}
}
function payList(scope){const bs=state.bills.filter(x=>!L.paid(state,x)&&(!scope.vendor||x.vendor===scope.vendor)&&(!scope.property||x.property===scope.property));
 modal('Pay bills by check · Select bills and bank account',grid([field('Bank account',dropdown('bank',opt(L.ac.bank))),field('Payment date',dt('date','2026-06-10')),field('Check number',inp('reference','','required maxlength="24"'))])+'<h3>Unpaid bills</h3>'+(bs.length?bs.map(b=>mark('ids',b.vendor+' · '+L.pName(b.property)+' · '+m(b.amount),false,b.id)).join(''):'<p>No unpaid bills match your filters.</p>')+'<p class="hint" id="check-total">Selected: $0.00</p>',(f,fd)=>{L.pay(state,{...f,ids:fd.getAll('ids')});toast('Practice check posted. No money moved.');},'Save',f=>f.onchange=()=>{$('#check-total').textContent='Selected: '+m(sum(bs.filter(b=>[...f.querySelectorAll('[name=ids]:checked')].some(e=>e.value===b.id)),x=>x.amount))});
}
function batchWizard(){
 modal('Create batch · Report entity',grid([field('Report type',dropdown('type',opt('Rentals'))),field('Property',dropdown('property',L.props.map(p=>opt(p.id,p.name)).join('')))]),f=>{batchReports(f);return 'keep'},'Next');
}
function batchReports(f){
 const names=['Balance sheet','Rental owner statement','Income statement','Cash flow statement','Rent roll','Delinquent tenants','Unpaid bills by property','Unpaid bills by vendor','Income statement detailed','Income statement by unit'];let chosen=new Set(names.slice(0,2));
 const rows=()=>names.map((v,i)=>'<div class="file-row">'+mark('reports',v,chosen.has(v),v)+'<span><button class="btn" type="button" data-move="'+i+':-1" aria-label="Move '+h(v)+' up" '+(i===0?'disabled':'')+'>↑</button> <button class="btn" type="button" data-move="'+i+':1" aria-label="Move '+h(v)+' down" '+(i===names.length-1?'disabled':'')+'>↓</button></span></div>').join('');
 modal('Create batch · Select and order reports','<div id="orders">'+rows()+'</div>',(_,d)=>{const reports=d.getAll('reports');if(!reports.length)throw Error('Select at least one report.');batchFilters({...f,reports});return 'keep'},'Next',form=>form.onclick=e=>{const b=e.target.closest('[data-move]');if(!b)return;chosen=new Set(new FormData(form).getAll('reports'));const [i,n]=b.dataset.move.split(':').map(Number);[names[i],names[i+n]]=[names[i+n],names[i]];form.querySelector('#orders').innerHTML=rows();form.querySelector('[data-move="'+(i+n)+':'+n+'"]:not(:disabled)')?.focus()});
}
function batchFilters(f){
 modal('Create batch · Report filters',grid([field('From',dt('from',L.start)),field('To',dt('to',L.now)),field('Accounting basis',basis())])+'<p class="hint">This practice build applies the same property and date scope to the selected reports. As-of reports use the end date.</p>',v=>{if(v.from>v.to)throw Error('The end date cannot precede the start date.');batchFinish({...f,...v});return 'keep'},'Next')
}
function batchFinish(f){
 const bs=state.bills.filter(x=>x.property===f.property);
 modal('Create batch · Attachments and output','<h3>Add a supporting bill</h3>'+(bs.length?bs.map(b=>mark('attach',b.vendor+' · '+b.memo+' · '+m(b.amount),false,b.id)).join(''):'<p>No bills available for this property.</p>')+'<h3>Organize the output</h3>'+field('Output',dropdown('format',accounts(['Consolidated packet','Separate reports']))), (x,data)=>{L.makeBatch(state,{...f,...x,attach:data.getAll('attach')});toast('Practice packet generated. Review it, then choose Share.');},'Generate batch');
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do],[data-step]');
 if(el?.dataset.do){e.preventDefault();action(el.dataset.do)}
 if(el?.dataset.step!==undefined){step=Number(el.dataset.step);if(lessons[step][1]==='ledger')activeLease='L100';write(STEP,step);guide();}
});
document.addEventListener('change',e=>{
 if(!e.target.closest('#work'))return;
 const v=e.target.value;
 switch(e.target.name){case 'ledger-lease':selectLease(v);return;case 'ledger-type':ledgerType=v;break;case 'bank-property':bankOnly=v;break;case 'bill-property':billProperty=v;break;case 'bill-status':billStatus=v;break;case 'bill-vendor':billVendor=v;break;default:return}
 render();
});
document.addEventListener('input',e=>{if(e.target.name==='report-search'){reportQuery=e.target.value;$('#report-list').innerHTML=catalog(L.kinds.filter(x=>x.toLowerCase().includes(reportQuery.toLowerCase())));}});
document.addEventListener('submit',e=>{
 if(e.target.id!=='report-form')return;e.preventDefault();
 const f=fetchForm(e.target),isAsOf=selectedReport==='Balance sheet'||selectedReport==='Rent roll'||selectedReport==='Delinquent tenants'||selectedReport.startsWith('Unpaid bills');
 const query={...f,key:selectedReport,from:isAsOf?'0001-01-01':f.from,basis:strip(f.basis),includeIncome:!!f.includeIncome,includeDetails:!!f.includeDetails};
 try{
  lastReport=L.report(state,query);reportValues=query;state.reports[selectedReport]=true;
  if(selectedReport.startsWith('Unpaid bills')&&state.bills.some(b=>b.property==='maple'&&b.amount===15000&&b.date<=query.to&&!L.paid(state,b,query.to))&&(!query.property||query.property==='maple'))state.reports[selectedReport+' · Maple unpaid']=true;
  if(selectedReport==='Rental owner statement'&&query.property==='maple'&&query.includeIncome&&query.includeDetails)state.reports['Rental owner statement · Maple detailed']=true;
  labState();render();
 }catch(err){$('#report-error').textContent=err.message}
});
$('#tutorial').onclick=()=>{mode='tutorial';write(MOD,mode);render()};
$('#free').onclick=()=>{mode='free';write(MOD,mode);render()};
$('#reset').onclick=()=>modal('Reset practice data','<p>Restore the fictional starting records and clear course progress in this browser?</p>',()=>{state=L.seed();step=0;activeLease='L100';selectedReport='';lastReport=null;packetView='';write(STEP,0);toast('Practice data reset.');if(route()!=='dashboard')location.hash='dashboard'},'Reset practice data');
window.addEventListener('hashchange',()=>{render();$('#main').focus({preventScroll:true});window.scrollTo(0,0)});render();
