// Preserve campaign source information while visitors move between Amanzi pages.
(() => {
  try {
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "pathway"];
    const incoming = {};
    keys.forEach(key => {
      const value = params.get(key);
      if (value) incoming[key] = value.slice(0, 120);
    });
    if (Object.keys(incoming).length) {
      const previous = JSON.parse(sessionStorage.getItem("amanzi_campaign_tracking") || "{}");
      const referrer = document.referrer ? new URL(document.referrer).hostname : "direct";
      sessionStorage.setItem("amanzi_campaign_tracking", JSON.stringify({
        ...previous,
        ...incoming,
        landing_page: previous.landing_page || window.location.pathname,
        referrer: previous.referrer || referrer
      }));
    }
  } catch (_) {
    // Tracking is optional; a browser privacy setting must never block navigation.
  }
})();
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navigation');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}));
document.getElementById('year').textContent = new Date().getFullYear();


// Interactive financing explorer: illustrates the evidence questions behind common SME needs.
(() => {
  const root = document.querySelector('.finance-explorer');
  if (!root) return;
  const needs = {
    stock: { title: 'Understand the timing of your working-capital cycle.', copy: 'Map when suppliers need to be paid, when stock converts into sales and when customer payments are expected. This helps clarify the amount and timing of the cash requirement.', focus: 'Supplier terms · Stock cycle · Expected sales · Buyer payment timing' },
    order: { title: 'Connect the order to the cash required to deliver it.', copy: 'Bring the purchase order or contract together with supplier quotations, delivery milestones, margins and the expected payment terms. The transaction should show how the order will be executed and repaid.', focus: 'Buyer confirmation · Input costs · Delivery milestones · Contract payment terms' },
    receivables: { title: 'Make the receivable and collection path visible.', copy: 'Understand who owes the money, what has been delivered, whether the invoice is accepted and when payment is expected. The quality and timing of the receivable matter.', focus: 'Invoice · Proof of delivery · Buyer strength · Ageing and collection history' },
    equipment: { title: 'Test the asset against the business cash flow.', copy: 'Relate the equipment to the capacity it adds, the costs it saves or the revenue it supports. Then examine whether the business cash flow can reasonably support the proposed repayment structure.', focus: 'Supplier quotation · Business use · Added capacity · Cash-flow support' },
    production: { title: 'Map the production cycle and its funding gap.', copy: 'Follow the cycle from inputs and labour through harvesting or processing, storage, sales and collection. This shows when cash is committed and when it is expected to return.', focus: 'Production calendar · Input costs · Yield or output · Sales and collection cycle' },
    growth: { title: 'Separate the growth opportunity from the cash required.', copy: 'Define what expansion will change, what it will cost, how it will be implemented and what evidence supports the expected additional revenue or efficiency.', focus: 'Growth objective · Investment budget · Operating capacity · Revenue assumptions' }
  };
  const frictions = {
    timing: { title: 'Make the cash-conversion gap visible.', copy: 'Line up the dates when cash leaves the business with the dates when sales proceeds are expected. The gap helps define the timing and size of the financing need.', focus: 'Cash outflow dates · Cash inflow dates · Peak funding gap · Repayment source' },
    evidence: { title: 'Bring the separate records into one business story.', copy: 'Connect bank activity, invoices, orders, supplier records and management information so a reviewer can follow the commercial activity and understand the numbers.', focus: 'Bank statements · Sales and purchase records · Contracts · Management accounts' },
    repayment: { title: 'Show how the financing is expected to be repaid.', copy: 'Trace the proposed repayment to identifiable business cash flows rather than relying only on a general growth story. Test timing, margins, existing obligations and realistic assumptions.', focus: 'Cash-flow forecast · Existing obligations · Margins · Identified repayment source' },
    uncertainty: { title: 'Translate the financing request into evidence a reviewer can assess.', copy: 'Start with the purpose, amount and timing, then identify the transaction records and financial information that support the request. Requirements differ by provider and type of facility.', focus: 'Purpose and amount · Business records · Transaction evidence · Provider requirements' }
  };
  let need = 'stock', friction = 'timing';
  const title = root.querySelector('#result-title'), copy = root.querySelector('#result-copy'), focus = root.querySelector('#result-focus'), cta = root.querySelector('#explorer-cta');
  function render() {
    const n = needs[need], f = frictions[friction];
    title.textContent = f.title;
    copy.textContent = f.copy + ' ' + n.copy;
    focus.textContent = f.focus;
    cta.href = 'apply.html?pathway=' + encodeURIComponent(need) + '&challenge=' + encodeURIComponent(friction);
    root.querySelectorAll('[data-need]').forEach(b => { const on = b.dataset.need === need; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', String(on)); });
    root.querySelectorAll('[data-friction]').forEach(b => { const on = b.dataset.friction === friction; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', String(on)); });
  }
  root.querySelectorAll('[data-need]').forEach(b => b.addEventListener('click', () => { need = b.dataset.need; render(); }));
  root.querySelectorAll('[data-friction]').forEach(b => b.addEventListener('click', () => { friction = b.dataset.friction; render(); }));
  render();
})();
