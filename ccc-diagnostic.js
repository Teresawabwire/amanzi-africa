(() => {
  const form=document.getElementById('ccc-form');
  if(!form)return;
  const $=id=>document.getElementById(id);
  const fmt=n=>new Intl.NumberFormat('en-KE',{style:'currency',currency:'KES',maximumFractionDigits:0}).format(n);
  const num=name=>Number(form.elements[name].value);
  const error=$('ccc-error'), empty=document.querySelector('.ccc-empty-state'), content=document.querySelector('.ccc-result-content');
  const fields=['cogs','sales','purchases','inventory','receivables','payables'];
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const v={};fields.forEach(k=>v[k]=num(k));
    const valid=fields.every(k=>form.elements[k].value.trim()!==''&&Number.isFinite(v[k])&&v[k]>=0)&&v.cogs>0&&v.sales>0&&v.purchases>0;
    if(!valid){error.hidden=false;return;}
    error.hidden=true;
    const dio=v.inventory/v.cogs*365, dso=v.receivables/v.sales*365, dpo=v.payables/v.purchases*365, ccc=dio+dso-dpo;
    const net=v.inventory+v.receivables-v.payables;
    $('ccc-days').textContent=ccc.toFixed(1);
    $('dio').textContent=dio.toFixed(1)+' days';$('dso').textContent=dso.toFixed(1)+' days';$('dpo').textContent=dpo.toFixed(1)+' days';
    $('ccc-net').textContent=fmt(net);
    $('ccc-inventory').textContent=fmt(v.inventory);$('ccc-receivables').textContent=fmt(v.receivables);$('ccc-payables').textContent=fmt(v.payables);
    const max=Math.max(v.inventory,v.receivables,v.payables,1);
    $('bar-inventory').style.width=(v.inventory/max*100)+'%';$('bar-receivables').style.width=(v.receivables/max*100)+'%';$('bar-payables').style.width=(v.payables/max*100)+'%';
    const ranked=[['inventory',v.inventory,'Inventory and work in progress'],['receivables',v.receivables,'Unpaid customer invoices'],['payables',v.payables,'Supplier credit']].sort((a,b)=>b[1]-a[1]);
    let message='Your net operating working capital is '+fmt(net)+'. ';
    if(ccc<0)message+='Your calculated cycle is negative, meaning supplier payment timing currently extends beyond the inventory and collection cycle on these averages. Check that this is sustainable and that supplier terms are stable.';
    else if(ccc>90)message+='Your cash is tied up for a relatively extended period. Review stock turnover, customer collection timing and the alignment of supplier terms.';
    else if(ccc>0)message+='The business funds a positive cash-conversion gap. Examine the largest balance component and whether its timing can be shortened or financed appropriately.';
    else message+='Your cycle is around zero. Review seasonal peaks and whether the averages conceal short-term cash pressure.';
    message+=' The largest balance component is '+ranked[0][2].toLowerCase()+'.';
    $('ccc-insight-text').textContent=message;
    $('ccc-next').href='apply.html?service=Amanzi%20Working%20Capital%20Solutions&ccc_days='+encodeURIComponent(ccc.toFixed(1))+'&working_capital='+encodeURIComponent(Math.round(net));
    empty.hidden=true;content.hidden=false;$('ccc-results').querySelector('.ccc-result-status').textContent='CALCULATION COMPLETE';
    $('ccc-results').scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  form.addEventListener('reset',()=>{error.hidden=true;empty.hidden=false;content.hidden=true;$('ccc-results').querySelector('.ccc-result-status').textContent='AWAITING FIGURES';});
})();