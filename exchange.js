// Move money between your own accounts — including buying foreign currency
// (e.g. MVR salary account → USD savings). Recorded as a transfer, never as spending.
const rateText=(fromCur,toCur,pay,get)=>{if(!(pay>0&&get>0))return '';const [base,quote,r]=fromCur==='MVR'||toCur!=='MVR'?[toCur,fromCur,pay/get]:[fromCur,toCur,get/pay];return `1 ${base} = ${r>=1?r.toFixed(4):r.toPrecision(4)} ${quote}`};
function moveMoney({from,to}={},title){const accts=data.accounts.filter(a=>!isCard(a));if(accts.length<2){toast('Add at least two accounts first.');return}
 const target=to?account(to):(accts.find(a=>a.currency!=='MVR'&&a.kind==='Savings')||accts.find(a=>a.currency!=='MVR')||accts[1]);
 // Default source: the account you last moved money from into this one, else the largest balance in another account.
 const lastSrc=[...data.transactions].filter(t=>t.type==='transfer'&&t.to===target.id&&account(t.account)&&!isCard(account(t.account))).sort((x,y)=>y.date.localeCompare(x.date))[0]?.account;
 const source=from?account(from):(account(lastSrc)||accts.filter(a=>a.id!==target.id).sort((x,y)=>(y.currency!==target.currency)-(x.currency!==target.currency)||balance(y)-balance(x))[0]);
 const opt=sel=>options(accts.map(a=>({id:a.id,name:`${a.name} · ${a.currency} ${money(balance(a))}`})),sel);
 modal(title||'Exchange currency',`<form id="form"><label>From<select name="from">${opt(source.id)}</select></label><label>To<select name="to">${opt(target.id)}</select></label>
 <div class="two"><label id="mm-get-label">You get<input name="toAmount" type="number" inputmode="decimal" ${amountAttrs}></label>${field('Date','date',today(),'date','required')}</div>
 <div id="mm-pay"><label id="mm-pay-label">You pay<input name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" max="999999999"></label><p class="hint" id="mm-rate"></p></div>
 ${field('Note (optional)','note','','text','maxlength="150"')}<p class="hint" id="mm-hint"></p><button class="primary">Save</button></form>`);
 const f=$('#form');let manual=false;
 const sync=(write=true)=>{const a=account(f.elements.from.value),b=account(f.elements.to.value);if(!a||!b)return;const cross=a.currency!==b.currency;$('#mm-pay').hidden=!cross;f.elements.amount.required=cross;
  $('#mm-get-label').firstChild.textContent=cross?`You get (${b.currency})`:`Amount (${a.currency})`;$('#mm-pay-label').firstChild.textContent=`You pay (${a.currency})`;
  $('#mm-hint').textContent=a.id===b.id?'Choose two different accounts.':cross?`Currency exchange: ${a.currency} leaves ${a.name}, ${b.currency} arrives in ${b.name}. Not counted as spending or income.`:'Moves money between your accounts. Not counted as spending or income.';
  if(!cross)return;const get=Number(f.elements.toAmount.value)||0,mkt=convertAmount(get,b.currency,a.currency);if(write&&!manual&&get>0&&mkt!=null)f.elements.amount.value=mkt.toFixed(2);
  const pay=Number(f.elements.amount.value)||0,mr=fxRate(b.currency,a.currency),used=rateText(a.currency,b.currency,pay,get),market=mr?rateText(a.currency,b.currency,get*mr,get):'';
  const diff=mr&&pay&&get?((pay/get)/mr-1)*100:0;$('#mm-rate').textContent=used?`Your rate: ${used}${market&&Math.abs(diff)>=.05?` · market ${market.split('= ')[1]} (${diff>0?'+':''}${diff.toFixed(1)}%)`:''} · edit “You pay” to match your bank`:(market?`Market rate: ${market} · ${fxAge()}`:'')};
 ['from','to'].forEach(k=>f.elements[k].addEventListener('change',()=>{manual=false;sync()}));f.elements.toAmount.addEventListener('input',()=>{manual=false;sync()});f.elements.amount.addEventListener('input',()=>{manual=true;sync(false)});
 sync();refreshRates().then(()=>{if(document.body.contains(f))sync(!manual)});
 bindForm(v=>{const a=account(v.from),b=account(v.to);if(!a||!b||a.id===b.id)throw Error('Choose two different accounts.');if(isCard(a)||isCard(b))throw Error('Use Pay card for credit cards.');const get=positiveAmount(v.toAmount),cross=a.currency!==b.currency;
  const item={id:uid(),type:'transfer',account:a.id,to:b.id,date:v.date,amount:get,category:a.kind==='Savings'||b.kind==='Savings'?'Savings transfer':'Transfer',note:(v.note||'').trim()};
  if(cross){const pay=positiveAmount(v.amount);item.amount=pay;item.toAmount=get;item.category='Currency exchange';item.rate=Math.round(pay/get*1e6)/1e6;if(!item.note)item.note=`Bought ${b.currency} ${money(get)}`}
  else if(!item.note)item.note=b.kind==='Savings'?'Savings deposit':a.kind==='Savings'?'Savings withdrawal':'Transfer';
  data.transactions.push(item)})}
