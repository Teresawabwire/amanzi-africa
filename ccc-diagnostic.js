(() => {
  const form=document.getElementById('ccc-form');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const fmt=n=>new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(n);
  const num=name=>Number(form.elements[name].value);
  const error=$('ccc-error'), empty=document.querySelector('.ccc-empty-state'), content=document.querySelector('.ccc-result-content');
  const fields=['cogs','sales','purchases','inventory','receivables','payables','periodStart','periodEnd'];
  const calculate=$('ccc-calculate'), status=$('ccc-entry-status'), count=$('ccc-entry-count'), bar=$('ccc-entry-bar');
  function updateProgress(){
    const entered=fields.filter(k=>form.elements[k].value.trim()!=='').length;
    count.textContent=entered+' of 8 entered';
    status.textContent=entered===8?'All figures entered — ready to calculate':entered===0?'Your figures are ready when you are':'Good progress — keep entering your figures';
    bar.style.width=(entered/8*100)+'%';
  }
  fields.forEach(k=>form.elements[k].addEventListener('input',updateProgress));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const v={};['cogs','sales','purchases','inventory','receivables','payables'].forEach(k=>v[k]=num(k));v.periodStart=form.elements.periodStart.value;v.periodEnd=form.elements.periodEnd.value;
    const numericFields=['cogs','sales','purchases','inventory','receivables','payables'];
    const valid=numericFields.every(k=>form.elements[k].value.trim()!==''&&Number.isFinite(v[k])&&v[k]>=0)&&v.cogs>0&&v.sales>0&&v.purchases>0&&v.periodStart!==''&&v.periodEnd!=='';
    if(!valid){error.hidden=false;status.textContent='Please check the figures and try again';return;}
    error.hidden=true;calculate.disabled=true;
    const original=calculate.innerHTML;
    calculate.textContent='CHECKING YOUR FIGURES…';
    status.textContent='Checking the operating cycle and preparing your report…';
    bar.classList.add('is-calculating');
    window.setTimeout(()=>{
      try {
      const result=window.AmanziFinancialEngine.calculateWorkingCapitalCycle(v);
      const dio=result.inventoryDays, dso=result.receivableDays, dpo=result.payableDays, ccc=result.cashConversionCycle;
      const net=result.netOperatingWorkingCapital;
      $('ccc-days').textContent=ccc.toFixed(1);\n      $('ccc-period').textContent='Reporting period: '+result.periodStart+' to '+result.periodEnd+' ('+result.periodDays+' days)';
      $('dio').textContent=dio.toFixed(1)+' days';$('dso').textContent=dso.toFixed(1)+' days';$('dpo').textContent=dpo.toFixed(1)+' days';
      $('ccc-net').textContent=fmt(net);
      $('ccc-inventory').textContent=fmt(v.inventory);$('ccc-receivables').textContent=fmt(v.receivables);$('ccc-payables').textContent=fmt(v.payables);
      const max=Math.max(v.inventory,v.receivables,v.payables,1);
      $('bar-inventory').style.width=(v.inventory/max*100)+'%';$('bar-receivables').style.width=(v.receivables/max*100)+'%';$('bar-payables').style.width=(v.payables/max*100)+'%';
      const ranked=[['inventory',v.inventory,'Inventory and work in progress'],['receivables',v.receivables,'Unpaid customer invoices'],['payables',v.payables,'Supplier credit']].sort((a,b)=>b[1]-a[1]);
      let message='Your net operating working capital is '+fmt(net)+'. ';
      if(ccc<0)message+='Your calculated cycle is negative on these averages. Confirm that supplier terms are agreed, reliable and sustainable.';
      else if(ccc>0)message+='The business funds a positive cash-conversion gap on these averages. Review the underlying stock, collection and supplier-payment drivers.';
      else message+='Your cycle is around zero on these averages. Check monthly timing, seasonal peaks and non-trade balances that may sit outside this calculation.';
      message+=' The largest balance component is '+ranked[0][2].toLowerCase()+'.';
      $('ccc-insight-text').textContent=message;
      const actions=[];
      const receivablesThroughput=result.fiveDayReceivablesThroughputEquivalent, inventoryThroughput=result.fiveDayInventoryThroughputEquivalent, payablesThroughput=result.fiveDayPayablesThroughputEquivalent;
      actions.push('Review debtor ageing, buyer terms, invoice accuracy, delivery evidence, disputes and collection follow-up. Five-day receivables throughput equivalent: '+fmt(receivablesThroughput)+'. This is a run-rate illustration, not a forecast or cash release.');
      actions.push('Review stock movement, production lead times, purchasing frequency, spoilage or obsolescence and demand planning. Five-day inventory throughput equivalent: '+fmt(inventoryThroughput)+'. This is not a forecast or realised cash release.');
      actions.push('Discuss supplier payment terms in writing and keep payments within agreed terms. Do not extend payable days by paying late. Five-day purchases throughput equivalent: '+fmt(payablesThroughput)+'. This does not establish additional supplier credit.');
      $('ccc-actions-list').innerHTML=actions.map(x=>'<li>'+x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</li>').join('');
      $('ccc-funding-read').textContent=fmt(net);
      $('ccc-cycle-verdict').textContent=ccc<0?'A negative cycle — supplier terms currently help fund operations.':ccc===0?'A near-zero cycle — review seasonal working-capital peaks.':'Cash is tied up for '+ccc.toFixed(1)+' days between operating outflow and collection.';
      $('ccc-next').href='apply.html?service=Amanzi%20Working%20Capital%20Solutions&ccc_days='+encodeURIComponent(ccc.toFixed(1))+'&working_capital='+encodeURIComponent(Math.round(net));
      empty.hidden=true;content.hidden=false;$('ccc-results').querySelector('.ccc-result-status').textContent='YOUR REPORT IS READY';
      calculate.disabled=false;calculate.innerHTML=original;bar.classList.remove('is-calculating');
      status.textContent='Your CCC report is ready';
      $('ccc-results').scrollIntoView({behavior:'smooth',block:'nearest'});
      } catch (err) {
        error.hidden=false;
        error.textContent='These figures are outside the supported calculation range. Please review the amounts and try again. If the problem continues, contact Amanzi Africa for assistance.';
        calculate.disabled=false;
        calculate.innerHTML=original;
        bar.classList.remove('is-calculating');
        status.textContent='The figures could not be calculated — please review and try again';
      }
    },900);
  });
  form.addEventListener('reset',()=>{
    error.hidden=true;empty.hidden=false;content.hidden=true;
    $('ccc-results').querySelector('.ccc-result-status').textContent='AWAITING FIGURES';
    calculate.disabled=false;status.textContent='Your figures are ready when you are';count.textContent='0 of 8 entered';bar.style.width='0%';
  });
  updateProgress();
})();
