// Amanzi Africa Business Readiness Assessment
// All answers and scoring remain in the visitor's browser; nothing is transmitted.
(() => {
  const form = document.getElementById("readiness-assessment");
  const questionsHost = document.getElementById("readiness-questions");
  const resultsHost = document.getElementById("readiness-results");
  if (!form || !questionsHost || !resultsHost) return;

  const scale = [
    { value: 0, label: "Not in place / not currently available" },
    { value: 1, label: "Informal or inconsistent" },
    { value: 2, label: "Partly in place" },
    { value: 3, label: "Mostly in place" },
    { value: 4, label: "Consistent and documented" }
  ];
  const domains = [
    { name: "Financial capacity", description: "The visibility and reliability of your business financial information.", questions: [
      "Does your business prepare regular income and expenditure or management accounts?",
      "Can you explain your recent turnover, gross margins and profitability using business records?",
      "Are your financial records sufficiently up to date to support a financing or growth discussion?"
    ]},
    { name: "Trading history", description: "The strength and continuity of your commercial activity.", questions: [
      "Does the business have a consistent trading history with identifiable customers and suppliers?",
      "Can you demonstrate repeat business, purchase orders, contracts or a regular sales pipeline?",
      "Are sales, purchases and deliveries recorded in a way that can be checked against supporting documents?"
    ]},
    { name: "Cash-flow management", description: "How well the business understands and manages money moving through the business.", questions: [
      "Does the business regularly monitor cash inflows, operating costs and upcoming payment obligations?",
      "Do you understand the time between paying suppliers and receiving payment from customers?",
      "Are business and personal transactions kept separate and business banking activity monitored?"
    ]},
    { name: "Transaction quality", description: "The clarity and commercial basis of the funding or growth requirement.", questions: [
      "Is the amount and purpose of the funding or working-capital requirement clearly defined?",
      "Can the requirement be linked to a specific order, invoice, contract, stock cycle or measurable business activity?",
      "Have you considered the expected costs, margins, timing and source of repayment or return?"
    ]},
    { name: "Documentation", description: "The availability of records needed for proportionate due diligence.", questions: [
      "Are company registration, tax and ownership records available and reasonably up to date?",
      "Can the business provide recent bank statements and relevant financial records when securely requested?",
      "Are key contracts, invoices, purchase orders and buyer/supplier details organised and retrievable?"
    ]}
  ];

  let questionNumber = 0;
  questionsHost.innerHTML = domains.map((domain, domainIndex) => {
    const items = domain.questions.map((question) => {
      questionNumber += 1;
      const name = "readiness_q" + questionNumber;
      return `<fieldset class="readiness-question">
        <legend><span class="question-number">${String(questionNumber).padStart(2,"0")}</span>${question}</legend>
        <div class="readiness-options">${scale.map(option => `
          <label><input type="radio" name="${name}" value="${option.value}" required><span>${option.label}</span></label>
        `).join("")}</div>
      </fieldset>`;
    }).join("");
    return `<section class="readiness-domain">
      <div class="readiness-domain-heading"><span>0${domainIndex+1}</span><div><h3>${domain.name}</h3><p>${domain.description}</p></div></div>
      ${items}
    </section>`;
  }).join("");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const scores = domains.map((domain, domainIndex) => {
      const first = domainIndex * 3 + 1;
      const values = [first, first + 1, first + 2].map(number =>
        Number(form.querySelector(`input[name="readiness_q${number}"]:checked`)?.value || 0)
      );
      return { name: domain.name, score: Math.round(values.reduce((a,b)=>a+b,0) / 12 * 100) };
    });
    const total = Math.round(scores.reduce((sum, item) => sum + item.score, 0) / scores.length);
    let label, summary;
    if (total < 40) {
      label = "Building the foundations";
      summary = "Several core records or business disciplines may need attention before a financing conversation can be fully supported. Start by organising essential records and improving financial visibility.";
    } else if (total < 60) {
      label = "Developing readiness";
      summary = "Some useful foundations are in place, with clear opportunities to strengthen consistency, evidence and cash-flow visibility.";
    } else if (total < 80) {
      label = "Progressing towards readiness";
      summary = "Your responses indicate a developing level of business and documentation discipline. Focus on closing the gaps highlighted below and assembling verifiable supporting information.";
    } else {
      label = "Well-prepared starting position";
      summary = "Your responses indicate a comparatively strong starting position for a more detailed review. Supporting records and transaction-specific due diligence will still be required.";
    }
    const strengths = [...scores].sort((a,b)=>b.score-a.score).slice(0,2);
    const priorities = [...scores].sort((a,b)=>a.score-b.score).slice(0,2);
    resultsHost.innerHTML = `
      <div class="result-topline"><span class="section-kicker">YOUR PRELIMINARY PROFILE</span><button type="button" class="result-reset" id="readiness-reset">Retake assessment</button></div>
      <div class="result-score"><div><strong>${total}</strong><span>out of 100</span></div><div><h3>${label}</h3><p>${summary}</p></div></div>
      <div class="result-domains"><h4>Readiness by area</h4>${scores.map(item=>`
        <div class="result-domain"><div><span>${item.name}</span><strong>${item.score}%</strong></div><div class="result-track"><span style="width:${item.score}%"></span></div></div>
      `).join("")}</div>
      <div class="result-guidance"><div><strong>Areas currently showing strength</strong><p>${strengths.map(x=>x.name).join(" and ")}</p></div><div><strong>Areas to prioritise</strong><p>${priorities.map(x=>x.name).join(" and ")}</p></div></div>
      <div class="result-next"><strong>What happens next?</strong><p>Amanzi Africa can help you review the gaps, identify the appropriate service pathway and determine which supporting information is needed. A detailed review is undertaken by a person and is separate from this self-assessment.</p><a class="button button-gold" href="#contact">Discuss your readiness with Amanzi <span>→</span></a></div>
      <p class="result-caution">This result is based solely on your answers and is not independently verified. It does not determine creditworthiness, guarantee eligibility or represent a financing approval.</p>
    `;
    resultsHost.hidden = false;
    resultsHost.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("readiness-reset")?.addEventListener("click", () => {
      form.reset(); resultsHost.hidden = true; form.scrollIntoView({behavior:"smooth",block:"start"});
    });
  });
})();
