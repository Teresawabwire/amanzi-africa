(() => {
  const form=document.getElementById('ccc-form');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const fmt=n=>new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(n);
  const num=name=>Number(form.elements[name].value);
  const error=$('ccc-error'), empty=document.querySelector('.ccc-empty-state'), content=document.querySelector('.ccc-result-content');
  const fields=['cogs','sales','purchases','inventory','receivables','payables'];
  const calculate=$('ccc-calculate'), status=$('ccc-entry-status'), count=$('ccc-entry-count'), bar=$('ccc-entry-bar');
  function updateProgress(){
    const entered=fields.filter(k=>form.elements[k].value.trim()!=='').length;
    count.textContent=entered+' of 6 entered';
    status.textContent=entered===6?'All figures entered — ready to calculate':entered===0?'Your figures are ready when you are':'Good progress — keep entering your figures';
    bar.style.width=(entered/6*100)+'%';
  }
  fields.forEach(k=>form.elements[k].addEventListener('input',updateProgress));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const v={};fields.forEach(k=>v[k]=num(k));
    const valid=fields.every(k=>form.elements[k].value.trim()!==''&&Number.isFinite(v[k])&&v[k]>=0)&&v.cogs>0&&v.sales>0&&v.purchases>0;
    if(!valid){error.hidden=false;status.textContent='Please check the figures and try again';return;}
    error.hidden=true;calculate.disabled=true;
    const original=calculate.innerHTML;
    calculate.textContent='CHECKING YOUR FIGURES…';
    status.textContent='Checking the operating cycle and preparing your report…';
    bar.classList.add('is-calculating');
    window.setTimeout(()=>{
      const result=window.AmanziFinancialEngine.calculateWorkingCapitalCycle(v);
      const dio=result.inventoryDays, dso=result.receivableDays, dpo=result.payableDays, ccc=result.cashConversionCycle;
      const net=result.netOperatingWorkingCapital;
      $('ccc-days').textContent=ccc.toFixed(1);
      $('dio').textContent=dio.toFixed(1)+' days';$('dso').textContent=dso.toFixed(1)+' days';$('dpo').textContent=dpo.toFixed(1)+' days';
      $('ccc-net').textContent=fmt(net);
      $('ccc-inventory').textContent=fmt(v.inventory);$('ccc-receivables').textContent=fmt(v.receivables);$('ccc-payables').textContent=fmt(v.payables);
      const max=Math.max(v.inventory,v.receivables,v.payables,1);
      $('bar-inventory').style.width=(v.inventory/max*100)+'%';$('bar-receivables').style.width=(v.receivables/max*100)+'%';$('bar-payables').style.width=(v.payables/max*100)+'%';
      const ranked=[['inventory',v.inventory,'Inventory and work in progress'],['receivables',v.receivables,'Unpaid customer invoices'],['payables',v.payables,'Supplier credit']].sort((a,b)=>b[1]-a[1]);
      let message='Your net operating working capital is '+fmt(net)+'. ';
      if(ccc<0)message+='Your calculated cycle is negative. On these averages, customer collections and stock conversion happen before supplier payments fall due. Confirm that supplier terms are reliable and sustainable.';
      else if(ccc>90)message+='Your cash remains committed for more than three months on average. This can create material funding pressure, especially where growth or seasonal peaks increase stock and receivables.';
      else if(ccc>0)message+='The business funds a positive cash-conversion gap. Identify which part of the cycle can realistically be shortened and what funding may remain necessary after operational improvements.';
      else message+='Your cycle is around zero. Check whether seasonal peaks or uneven monthly trading create cash pressure that annual averages do not show.';
      message+=' The largest balance component is '+ranked[0][2].toLowerCase()+'.';
      $('ccc-insight-text').textContent=message;
      const actions=[];
      const dsoRelease=v.sales/365*5, dioRelease=v.cogs/365*5, dpoRelease=v.purchases/365*5;
      if(dso>=30)actions.push('Review customer credit limits, invoice accuracy and follow-up. Reducing collection time by 5 days could release about '+fmt(dsoRelease)+' in cash, if sales remain similar.');
      if(dio>=30)actions.push('Review slow-moving stock, purchasing frequency and production planning. Reducing stock days by 5 could release about '+fmt(dioRelease)+' from inventory, if operations are not disrupted.');
      if(v.purchases>0)actions.push('Discuss whether key suppliers can safely extend agreed payment terms by 5 days. That could temporarily preserve about '+fmt(dpoRelease)+' in cash; agree terms rather than paying late.');
      if(!actions.length)actions.push('Your cycle is relatively short on these annual averages. Review monthly or seasonal peaks and confirm that supplier and customer terms remain sustainable.');
      $('ccc-actions-list').innerHTML=actions.map(x=>'<li>'+x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</li>').join('');
      $('ccc-funding-read').textContent=fmt(Math.max(0,net));
      $('ccc-cycle-verdict').textContent=ccc<0?'A negative cycle — supplier terms currently help fund operations.':ccc===0?'A near-zero cycle — review seasonal working-capital peaks.':'Cash is tied up for '+ccc.toFixed(1)+' days between operating outflow and collection.';
      $('ccc-next').href='apply.html?service=Amanzi%20Working%20Capital%20Solutions&ccc_days='+encodeURIComponent(ccc.toFixed(1))+'&working_capital='+encodeURIComponent(Math.round(Math.max(0,net)));
      empty.hidden=true;content.hidden=false;$('ccc-results').querySelector('.ccc-result-status').textContent='YOUR REPORT IS READY';
      calculate.disabled=false;calculate.innerHTML=original;bar.classList.remove('is-calculating');
      status.textContent='Your CCC report is ready';
      $('ccc-results').scrollIntoView({behavior:'smooth',block:'nearest'});
    },900);
  });
  form.addEventListener('reset',()=>{
    error.hidden=true;empty.hidden=false;content.hidden=true;
    $('ccc-results').querySelector('.ccc-result-status').textContent='AWAITING FIGURES';
    calculate.disabled=false;status.textContent='Your figures are ready when you are';count.textContent='0 of 6 entered';bar.style.width='0%';
  });
  updateProgress();
})();