(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziIntegratedAssessment = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function dependency(name, globalName) {
    if (typeof require === 'function') {
      try { return require('./' + name); } catch (error) { if (!rootGlobal()[globalName]) throw error; }
    }
    return rootGlobal()[globalName];
  }
  function rootGlobal() { return typeof globalThis !== 'undefined' ? globalThis : this; }
  function requireModule(moduleName, globalName, exportName) {
    const value = dependency(moduleName, globalName);
    if (!value || typeof value[exportName] !== 'function') throw new Error('Required assessment module unavailable: ' + moduleName);
    return value;
  }
  function createSyntheticAssessment() {
    const records = requireModule('assessment-records.js','AmanziAssessmentRecords','createAssessmentCase');
    const analysisModule = requireModule('financial-analysis.js','AmanziFinancialAnalysis','calculateFinancialAnalysis');
    const cfadsModule = requireModule('cfads-reconciliation.js','AmanziCfadsReconciliation','createCfadsReconciliation');
    const facilityModule = requireModule('facility-scenarios.js','AmanziFacilityScenarios','calculateFacilityScenarios');
    const riskModule = requireModule('risk-taxonomy.js','AmanziRiskTaxonomy','createRiskRecord');
    const controls = requireModule('credit-controls.js','AmanziCreditControls','createCovenant');
    const engine = requireModule('financial-engine.js','AmanziFinancialEngine','calculateWorkingCapitalCycle');
    const interpretationModule = requireModule('financial-interpretation.js','AmanziFinancialInterpretation','interpretFinancialObservation');
    const traceabilityModule = requireModule('calculation-traceability.js','AmanziCalculationTraceability','validateCalculationTraceability');

    const cfadsReconciliation = cfadsModule.createCfadsReconciliation({currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',definitionReference:'SYN-CFADS-DEF-01',definitionOwner:'Synthetic lender definition',startingCashFlowBasis:'reported_operating_cash_flow_after_tax',startingOperatingCashFlow:950000,adjustments:[{id:'SYN-CFADS-ADJ-01',category:'capital_expenditure',description:'Cash capital expenditure',amount:250000,direction:'subtract',rationale:'Deduct the supplied synthetic cash capital expenditure for this illustrative CFADS definition.',sourceReference:'SYN-DOC-CAPEX-01',currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',verificationStatus:'management_declared'}]});
    const financialStatements = {
      reportingContext:{currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',balanceSheetAsOf:'2026-06-30',accountingBasis:'accrual'},
      incomeStatement:{revenue:12000000,costOfSales:7800000,operatingExpenses:2600000,depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,interestExpense:240000,taxExpense:180000},
      balanceSheet:{cash:450000,tradeReceivables:1600000,inventory:2100000,otherCurrentAssets:250000,nonCurrentAssets:3400000,currentLiabilities:2300000,nonCurrentLiabilities:1700000,equity:4050000},
      cashFlow:{netCashFromOperatingActivities:950000,capitalExpenditure:250000,netCashFromInvestingActivities:-250000,netCashFromFinancingActivities:-300000,openingCash:500000,closingCash:900000},
      debtService:{cashAvailableForDebtService:cfadsReconciliation.cashAvailableForDebtService,scheduledPrincipal:250000,scheduledInterest:90000,interestBearingDebt:1700000}
    };
    const analysis = analysisModule.calculateFinancialAnalysis(financialStatements);
    const incomeStatementReconciliation = analysisModule.reconcileIncomeStatementItems({
      revenue:financialStatements.incomeStatement.revenue,
      costOfSales:financialStatements.incomeStatement.costOfSales,
      operatingExpenses:financialStatements.incomeStatement.operatingExpenses,
      depreciationAmortisation:financialStatements.incomeStatement.depreciationAmortisation,
      operatingExpensesIncludeDepreciationAmortisation:financialStatements.incomeStatement.operatingExpensesIncludeDepreciationAmortisation,
      otherOperatingIncome:0,otherOperatingExpenses:0,
      nonOperatingIncome:0,nonOperatingExpenses:0,
      exceptionalItems:0,exceptionalItemsClassification:'operating',
      interestExpense:financialStatements.incomeStatement.interestExpense,
      taxExpense:financialStatements.incomeStatement.taxExpense,
      reportedOperatingProfit:analysis.incomeStatement.ebit,
      reportedProfitBeforeTax:analysis.incomeStatement.profitBeforeTax
    });
    const workingCapital = engine.calculateWorkingCapitalCycle({periodStart:'2025-07-01',periodEnd:'2026-06-30',cogs:7800000,sales:12000000,purchases:7200000,inventory:2100000,receivables:1600000,payables:1450000});
    const annualPeriod = {periodStart:'2025-07-01',periodEnd:'2026-06-30'};
    const closingPeriod = {periodStart:'2026-06-30',periodEnd:'2026-06-30'};
    const statementInputs = [
      ...Object.entries(financialStatements.incomeStatement).filter(([key])=>['revenue','costOfSales','operatingExpenses','depreciationAmortisation','interestExpense','taxExpense'].includes(key)).map(([key,value])=>({field:'incomeStatement.'+key,value,...annualPeriod,reference:'SYN-DOC-INCOME-STATEMENT'})),
      ...Object.entries(financialStatements.balanceSheet).filter(([key])=>['cash','tradeReceivables','inventory','otherCurrentAssets','nonCurrentAssets','currentLiabilities','nonCurrentLiabilities','equity'].includes(key)).map(([key,value])=>({field:'balanceSheet.'+key,value,...closingPeriod,reference:'SYN-DOC-BALANCE-SHEET'})),
      ...Object.entries(financialStatements.cashFlow).map(([key,value])=>({field:'cashFlow.'+(key==='netCashFromOperatingActivities'?'operatingCashFlow':key==='netCashFromInvestingActivities'?'investingCashFlow':key==='netCashFromFinancingActivities'?'financingCashFlow':key),value,...annualPeriod,reference:'SYN-DOC-CASH-FLOW'})),
      ...Object.entries(financialStatements.debtService).filter(([key])=>['cashAvailableForDebtService','scheduledPrincipal','scheduledInterest','interestBearingDebt'].includes(key)).map(([key,value])=>({field:'debtService.'+key,value,...annualPeriod,reference:'SYN-DOC-DEBT-SERVICE'}))
    ];
    const existingSourceIds = {
      'incomeStatement.revenue':'FIN-IS-01',
      'balanceSheet.inventory':'FIN-BS-01',
      'debtService.cashAvailableForDebtService':'FIN-CF-01',
      'cashFlow.operatingCashFlow':'FIN-OCF-01',
      'cashFlow.capitalExpenditure':'FIN-CAPEX-01'
    };
    const supplementalFinancialRecords = statementInputs.filter(x=>!existingSourceIds[x.field]).map((x,index)=>({
      id:'FIN-INPUT-'+String(index+1).padStart(2,'0'),metric:x.field,value:x.value,currency:'KES',
      periodStart:x.periodStart,periodEnd:x.periodEnd,sourceType:'management_accounts',
      verificationStatus:'management_declared',source:{reference:x.reference},
      capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.5.0'
    }));

    const facility = facilityModule.calculateFacilityScenarios({
      principal:1500000,annualInterestRatePercent:18,tenorMonths:12,
      monthlyCashAvailableForDebtService:700000/12,existingMonthlyDebtService:340000/12,
      stressScenarios:[
        {name:'Illustrative moderate downside',cfadsReductionPercent:15,annualRateIncreasePercentagePoints:2},
        {name:'Illustrative severe downside',cfadsReductionPercent:30,annualRateIncreasePercentagePoints:4}
      ]
    });
    const assessmentCase = records.createAssessmentCase({
      caseId:'SYN-AA-2026-001',clientReference:'SYNTHETIC-AGRIBUSINESS-001',assessmentDate:'2026-12-29',reportingCurrency:'KES',
      createdBy:'synthetic-test-fixture',createdAt:'2026-12-29T12:00:00Z',
      financialRecords:[
        {id:'FIN-IS-01',metric:'Annual revenue',value:12000000,currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',sourceType:'management_accounts',verificationStatus:'management_declared',source:{reference:'SYN-DOC-IS-01'},capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.1.0'},
        {id:'FIN-BS-01',metric:'Closing inventory',value:2100000,currency:'KES',periodStart:'2026-06-30',periodEnd:'2026-06-30',sourceType:'management_accounts',verificationStatus:'management_declared',source:{reference:'SYN-DOC-BS-01'},capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.1.0'},
        {id:'FIN-CF-01',metric:'Cash available for debt service',value:700000,currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',sourceType:'analyst_estimate',verificationStatus:'analyst_estimated',source:{reference:'SYN-WP-CFADS-01',note:'Illustrative synthetic estimate'},limitations:'Requires independent reconciliation and verification.',capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.1.0'},
        {id:'FIN-OCF-01',metric:'Net cash from operating activities',value:950000,currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',sourceType:'management_accounts',verificationStatus:'management_declared',source:{reference:'SYN-DOC-OCF-01'},capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.1.0'},
        {id:'FIN-CAPEX-01',metric:'Cash capital expenditure',value:250000,currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',sourceType:'management_accounts',verificationStatus:'management_declared',source:{reference:'SYN-DOC-CAPEX-01'},capturedAt:'2026-12-29T12:00:00Z',methodologyVersion:'0.1.0'},
        ...supplementalFinancialRecords
      ],
      riskRegister:[{id:'SYN-RISK-01',category:'market_customer_concentration',description:'Illustrative buyer concentration risk',evidenceRecordIds:['FIN-BS-01']}],
      covenants:[{id:'SYN-COV-02',category:'reporting_information',rationale:'Support periodic monitoring',measurement:'Receipt of management accounts',evidence:'Management accounts',testingFrequency:'Quarterly'}],
      preDrawdownConditions:[{id:'SYN-PD-02',description:'Verify executed buyer contract',requiredEvidence:'Executed buyer contract',verificationOwner:'Independent reviewer'}]
    });
    const calculationTraceability = traceabilityModule.validateCalculationTraceability({
      assessmentCase,
      requiredCalculationFields:statementInputs.map(x=>x.field),
      calculationLinks:statementInputs.map(x=>({
        calculationField:x.field,
        sourceRecordId:existingSourceIds[x.field] || supplementalFinancialRecords.find(r=>r.metric===x.field).id,
        expectedValue:x.value,
        periodStart:x.periodStart,
        periodEnd:x.periodEnd
      })),
      cfadsReconciliation:{
        ...cfadsReconciliation,
        startingOperatingCashFlowSourceRecordId:'FIN-OCF-01',
        adjustments:cfadsReconciliation.adjustments.map(x=>({...x,sourceRecordId:'FIN-CAPEX-01'}))
      }
    });
    const financialInterpretations = [
      interpretationModule.interpretFinancialObservation({
        metric:'revenue',value:analysis.incomeStatement.revenue,currency:'KES',unit:'KES',
        periodStart:'2025-07-01',periodEnd:'2026-06-30',
        sourceType:'management_accounts',verificationStatus:'management_declared',
        sourceReference:'SYN-DOC-IS-01',accountingBasis:'accrual'
      }),
      interpretationModule.interpretFinancialObservation({
        metric:'ccc',value:workingCapital.cashConversionCycle,currency:'KES',unit:'days',
        periodStart:'2025-07-01',periodEnd:'2026-06-30',
        sourceType:'management_accounts',verificationStatus:'management_declared',
        sourceReference:'SYN-WC-01',accountingBasis:'accrual',
        limitations:'Derived from synthetic average balances and annual flow proxies.'
      }),
      interpretationModule.interpretFinancialObservation({
        metric:'cfads',value:cfadsReconciliation.cashAvailableForDebtService,currency:'KES',unit:'KES',
        periodStart:'2025-07-01',periodEnd:'2026-06-30',
        sourceType:'analyst_estimate',verificationStatus:'analyst_estimated',
        sourceReference:'SYN-WP-CFADS-01',accountingBasis:'accrual',
        limitations:'Illustrative synthetic reconciliation; requires independent review.'
      }),
      interpretationModule.interpretFinancialObservation({
        metric:'dscr',value:analysis.ratios.debtServiceCoverage,currency:'KES',unit:'times',
        periodStart:'2025-07-01',periodEnd:'2026-06-30',
        sourceType:'analyst_estimate',verificationStatus:'analyst_estimated',
        sourceReference:'SYN-WP-DSCR-01',accountingBasis:'accrual',
        limitations:'Illustrative ratio based on synthetic CFADS and debt-service inputs.'
      })
    ];
    const seasonalRepaymentScenario = facilityModule.calculateSeasonalRepaymentScenario({
      principal:1200000,annualInterestRatePercent:14,dayCountBasis:'actual_365',
      periods:[
        {periodStart:'2025-07-01',periodEnd:'2025-07-31',cashAvailableForDebtService:220000,proposedPayment:100000,existingDebtService:30000},
        {periodStart:'2025-08-01',periodEnd:'2025-08-31',cashAvailableForDebtService:150000,proposedPayment:80000,existingDebtService:30000},
        {periodStart:'2025-09-01',periodEnd:'2025-09-30',cashAvailableForDebtService:350000,proposedPayment:150000,existingDebtService:30000}
      ]
    });
    const indicativeCashFlowCeiling = facilityModule.calculateIndicativeCashFlowCeiling({
      currency:'KES',annualInterestRatePercent:12,minimumDscr:1.3,
      targetDscrReference:'SYN-POLICY-DSCR-01',targetDscrOwner:'Synthetic lender policy',
      cfadsDefinitionReference:'SYN-CFADS-DEF-01',cfadsDefinitionOwner:'Synthetic lender definition',
      dayCountBasis:'actual_365',
      periods:[
        {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.2},
        {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:180000,existingDebtService:30000,principalRepaymentWeight:0.3},
        {periodStart:'2026-03-01',periodEnd:'2026-03-31',cashAvailableForDebtService:400000,existingDebtService:30000,principalRepaymentWeight:0.5}
      ]
    });
    const risk = riskModule.createRiskRecord({
      id:'SYN-RISK-01',category:'market_customer_concentration',
      description:'Illustrative dependence on a limited number of buyers may delay collections.',
      rootCause:'Synthetic scenario assumes concentrated buyer exposure.',
      evidence:[{reference:'SYN-AR-01',description:'Synthetic receivables ageing extract',verificationStatus:'management_declared'}],
      inherent:{likelihood:3,impact:4},controls:[{description:'Weekly receivables review',owner:'Finance lead',effectiveness:'not_assessed'}],
      proposedMitigations:[{action:'Obtain buyer confirmations and diversify sales channels',owner:'Management',dueDate:'2027-02-15'}],
      residual:{likelihood:3,impact:3},riskOwner:'Management',monitoringIndicator:'Overdue receivables and top-buyer concentration',
      escalationTrigger:'Material deterioration against lender-approved monitoring terms',
      origin:'analyst_observation',humanReviewStatus:'not_reviewed',methodologyVersion:'1.0.0'
    });
    const mitigation = controls.createMitigationAction({
      id:'SYN-MIT-01',linkedRiskId:'SYN-RISK-01',action:'Obtain buyer confirmations and diversify sales channels',
      owner:'Management',dueDate:'2027-02-15'
    });
    const monitoringEvent = controls.createMonitoringEvent({
      id:'SYN-MON-01',caseReference:'SYN-AA-2026-001',indicator:'Overdue receivables and top-buyer concentration',
      observedValue:'Synthetic baseline pending verified measurement',unit:'text',observationDate:'2026-12-29',
      sourceReference:'SYN-AR-01',verificationStatus:'management_declared',linkedRiskIds:['SYN-RISK-01'],
      escalationOwner:'Credit & Risk reviewer',actionRequired:'Review against lender-approved monitoring terms'
    });
    const covenant = controls.createCovenant({
      id:'SYN-COV-02',category:'reporting_information',rationale:'Provide timely information for monitoring',
      measurement:'Quarterly management accounts received',evidenceRequired:'Signed management accounts',
      testingFrequency:'Quarterly',responsibleParty:'Borrower finance lead',
      breachTrigger:'Missed reporting date as defined in executed facility documents',
      remedialProcess:'Refer to lender monitoring officer under executed facility documents',
      createdAt:'2026-12-29T12:00:00Z',createdBy:'synthetic-test-fixture'
    });
    const condition = controls.createPreDrawdownCondition({
      id:'SYN-PD-02',facilityReference:'SYN-FAC-01',description:'Independent verification of buyer contract',
      rationale:'Evidence transaction and repayment source',evidenceRequired:'Executed buyer contract',
      verificationProcedure:'Independent counterparty confirmation',verificationOwner:'Independent reviewer'
    });
    const report = {
      reportType:'INTERNAL_SYNTHETIC_DEVELOPMENT_SAMPLE',
      reportStatus:'NOT_FOR_CLIENT_OR_LENDER_USE',
      case:assessmentCase,
      executiveSummary:{
        purpose:'Demonstrate traceable integration of synthetic financial inputs, calculations, risks, facility scenarios and control registers.',
        financialAnalysisStatus:'illustrative_calculation_only',
        creditDecision:'NOT_MADE',
        recommendation:'No lending recommendation is made by this synthetic fixture.',
        humanReviewRequired:true
      },
      financialAnalysis:analysis,
      incomeStatementReconciliation,
      calculationTraceability,
      financialInterpretations:Object.freeze(financialInterpretations),
      cfadsReconciliation,
      workingCapital,
      facilityScenarios:facility,
      seasonalRepaymentScenario,
      indicativeCashFlowCeiling,
      riskRegister:[risk],
      mitigationRegister:[mitigation],
      monitoringRegister:[monitoringEvent],
      covenantRegister:[covenant],
      preDrawdownRegister:[condition],
      outstandingInformation:[
        'Obtain complete source documents and independently verify material figures.',
        'Reconcile CFADS to operating cash flow and define treatment of tax, working capital, capex and existing debt.',
        'Confirm actual buyer concentration, receivables ageing and transaction contracts.',
        'Obtain lender-approved facility pricing, tenor, repayment structure and covenant terms.',
        'Complete independent Credit & Risk review and separate production-use validation.'
      ],
      assumptionsAndLimitations:[
        'All names, records and values are synthetic and do not describe a real borrower.',
        'Illustrative figures are not verified and no credit decision is generated.',
        'The equal-monthly facility scenario uses supplied hypothetical rates and stress assumptions; a separate seasonal schedule uses user-supplied irregular repayments and actual/365 interest accrual. The synthetic cash-flow ceiling uses a synthetic user-supplied target DSCR and repayment weights; it is not a financing recommendation or approved facility amount.',
        'Stress scenarios are illustrative only and are not calibrated policy thresholds.',
        'Risk likelihood and impact descriptors are uncalibrated; no aggregate risk score is calculated.',
        'Proposed covenants and pre-drawdown conditions are not lender-approved.'
      ],
      audit:{
        methodologyClearance:'conditional_development_testing_only',
        productionUseCleared:false,
        realClientDataUsed:false,
        automatedCreditDecision:false,
        generatedAt:'2026-12-29T12:00:00Z'
      }
    };
    report.sections = Object.freeze([
      {number:1,title:'Business and financing overview',status:'synthetic_only',content:{caseReference:assessmentCase.caseId,clientReference:assessmentCase.clientReference,facilityPurpose:'Illustrative working-capital scenario only.'}},
      {number:2,title:'Financial performance and position',status:'calculated_from_synthetic_inputs',content:{incomeStatement:analysis.incomeStatement,incomeStatementReconciliation,balanceSheet:analysis.balanceSheet}},
      {number:3,title:'Financial computations and explanations',status:'calculated_with_limitations',content:{ratios:analysis.ratios,explanations:analysis.explanations,availability:analysis.availability,financialInterpretations}},
      {number:4,title:'Trends and reconciliations',status:'requires_period_comparatives_and_review',content:{balanceSheetReconciliationDifference:analysis.balanceSheet.balanceSheetReconciliationDifference,cashReconciliationDifference:analysis.cashFlow.cashReconciliationDifference,incomeStatementReconciliation,workingCapital}},
      {number:5,title:'Short- and long-term credit analysis',status:'not_concluded',content:{note:'Requires verified maturity profile, debt schedule, asset quality, operating cycle and repayment source evidence.'}},
      {number:6,title:'Cash flow and repayment analysis',status:'illustrative_inputs_only',content:{cashFlow:analysis.cashFlow,cfadsReconciliation,debtService:analysis.debtService,dscr:analysis.ratios.debtServiceCoverage}},
      {number:7,title:'Facility sizing and repayment scenarios',status:'illustrative_not_recommended',content:{equalMonthlyScenario:facility,seasonalRepaymentScenario,indicativeCashFlowCeiling}},
      {number:8,title:'Risk register and classification',status:'human_review_pending',content:[risk]},
      {number:9,title:'Mitigation and residual exposure',status:'proposed_not_verified',content:risk.proposedMitigations},
      {number:10,title:'Proposed covenants',status:'not_approved',content:[covenant]},
      {number:11,title:'Pre-drawdown conditions',status:'unverified',content:[condition]},
      {number:12,title:'Stress testing',status:'illustrative_not_calibrated',content:facility.stressScenarios},
      {number:13,title:'Monitoring and early warning',status:'requires_lender_terms_and_human_review',content:{indicator:risk.monitoringIndicator,escalationTrigger:risk.escalationTrigger}},
      {number:14,title:'Outstanding information, assumptions and limitations',status:'open',content:{outstandingInformation:report.outstandingInformation,assumptionsAndLimitations:report.assumptionsAndLimitations}},
      {number:15,title:'Analyst observations and recommendation',status:'no_credit_recommendation',content:{observation:'Synthetic scenario only; no real borrower assessment is performed.',recommendation:'No lending recommendation is made.'}},
      {number:16,title:'Independent human review and decision records',status:'required_before_operational_use',content:{humanReviewRequired:true,creditDecision:'NOT_MADE',productionUseCleared:false}}
    ]);
    return Object.freeze(report);
  }

  function escapeHtml(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function renderSyntheticReportHtml(report) {
    validateReport(report);
    const sections = report.sections.map(section => {
      const content = JSON.stringify(section.content, null, 2);
      return '<section class="report-section"><h2>' + escapeHtml(section.number + '. ' + section.title) +
        '</h2><p class="section-status">' + escapeHtml(section.status) + '</p><pre>' +
        escapeHtml(content) + '</pre></section>';
    }).join('');
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>Amanzi Africa — Internal Synthetic Credit Assessment</title>',
      '<style>@page{size:A4;margin:18mm;@bottom-right{content:"Page " counter(page) " of " counter(pages);font:9px Arial,sans-serif;color:#536258}}*{box-sizing:border-box}body{margin:0;color:#173327;font:12px/1.55 Georgia,serif;background:#fff}.report{max-width:820px;margin:0 auto;padding:24px}header{border-bottom:3px solid #b8860b;padding-bottom:16px;margin-bottom:20px}.brand{font-size:20px;letter-spacing:.08em;font-weight:700;color:#003820}header{position:relative;padding-right:135px}header img{position:absolute;right:0;top:0;width:120px;height:auto;max-height:64px;object-fit:contain}.kicker{font:700 10px/1.4 Arial,sans-serif;letter-spacing:.12em;color:#8b6a12;text-transform:uppercase}h1{font-size:24px;line-height:1.2;margin:8px 0}h2{font-size:16px;color:#003820;margin:0 0 5px;break-after:avoid;page-break-after:avoid}h1,h2,h3{orphans:3;widows:3}.warning{border:1px solid #a36b19;padding:12px;margin:16px 0;background:#fffaf0;font:700 11px/1.5 Arial,sans-serif}.meta{font:11px/1.6 Arial,sans-serif;color:#45564c}.report-section{margin:18px 0;padding-top:12px;border-top:1px solid #d8e1da;break-inside:avoid}.section-status{margin:0 0 8px;color:#8b6a12;font:700 9px/1.4 Arial,sans-serif;text-transform:uppercase;letter-spacing:.08em}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:10px;background:#f4f7f4;color:#263b30;font:10px/1.45 Courier New,monospace}footer{border-top:1px solid #b8860b;margin-top:24px;padding-top:10px;font:10px/1.5 Arial,sans-serif;color:#536258}@media print{.report{padding:0}.report-section{break-inside:auto}pre{break-inside:avoid}}</style>',
      '</head><body><main class="report"><header><img src="assets/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER.webp" alt="Amanzi Africa"><div class="brand">AMANZI AFRICA</div>',
      '<div class="kicker">Agribusiness Financial Intelligence</div><h1>Integrated Credit Assessment Report</h1>',
      '<div class="meta">Case: ' + escapeHtml(report.case.caseId) + '<br>Reporting currency: ' + escapeHtml(report.case.reportingCurrency) + '<br>Assessment date: ' + escapeHtml(report.case.assessmentDate) + '</div></header>',
      '<div class="warning">INTERNAL SYNTHETIC DEVELOPMENT SAMPLE — NOT FOR CLIENT OR LENDER USE. NO CREDIT DECISION OR LENDING RECOMMENDATION HAS BEEN MADE. ALL FIGURES ARE SYNTHETIC AND REQUIRE HUMAN REVIEW.</div>',
      '<p class="meta">Report status: ' + escapeHtml(report.reportStatus) + '</p>',
      sections,
      '<footer>Controlled development artefact. Production use is not cleared. Source verification, independent Credit &amp; Risk validation and separate Founder release approval remain required.</footer>',
      '</main></body></html>'
    ].join('');
  }
  function validateReport(report) {
    if (!report || report.reportType !== 'INTERNAL_SYNTHETIC_DEVELOPMENT_SAMPLE') throw new TypeError('Only the synthetic internal sample is supported.');
    if (report.reportStatus !== 'NOT_FOR_CLIENT_OR_LENDER_USE') throw new Error('Synthetic report use restriction has been altered.');
    if (report.audit?.productionUseCleared !== false || report.audit?.automatedCreditDecision !== false || report.audit?.realClientDataUsed !== false) {
      throw new Error('Synthetic report safety controls have been altered.');
    }
    if (!report.case || report.case.status !== 'development_test_record') throw new Error('Assessment case is not a development test record.');
    if (report.executiveSummary?.creditDecision !== 'NOT_MADE' || report.executiveSummary?.humanReviewRequired !== true) {
      throw new Error('Synthetic report decision and human-review controls have been altered.');
    }
    if (!Array.isArray(report.preDrawdownRegister) || report.preDrawdownRegister.some(x => !x || x.status !== 'unverified')) {
      throw new Error('Synthetic pre-drawdown conditions must remain unverified.');
    }
    if (!Array.isArray(report.covenantRegister) || report.covenantRegister.some(x => !x || x.status !== 'proposed_not_approved')) {
      throw new Error('Synthetic covenants must remain proposed.');
    }
    const registerArrays = [report.case.financialRecords,report.case.riskRegister,report.case.covenantRegister,report.case.preDrawdownConditions,report.riskRegister,report.mitigationRegister,report.monitoringRegister,report.covenantRegister,report.preDrawdownRegister];
    if (registerArrays.some(x => !Array.isArray(x))) throw new Error('All assessment and report registers must be arrays.');
    const caseRisks = report.case.riskRegister;
    const caseCovenants = report.case.covenantRegister;
    const caseConditions = report.case.preDrawdownConditions;
    const risks = report.riskRegister;
    const mitigations = report.mitigationRegister;
    const monitoring = report.monitoringRegister;
    const covenants = report.covenantRegister;
    const conditions = report.preDrawdownRegister;
    if (report.case.financialRecords.length !== 24 || caseRisks.length !== 1 || caseCovenants.length !== 1 || caseConditions.length !== 1 ||
        risks.length !== 1 || mitigations.length !== 1 || monitoring.length !== 1 || covenants.length !== 1 || conditions.length !== 1) {
      throw new Error('Synthetic assessment register completeness has been altered.');
    }
    const ids = [...(report.case.financialRecords || []).map(x => x.id), ...caseRisks.map(x => x.id), ...caseCovenants.map(x => x.id), ...caseConditions.map(x => x.id), ...mitigations.map(x => x && x.id), ...monitoring.map(x => x && x.id)];
    if (ids.some(x => typeof x !== 'string' || !x.trim()) || new Set(ids).size !== ids.length) throw new Error('Assessment identifiers must be present and unique across registers.');
    const riskIds = new Set(caseRisks.map(x => x.id));
    if (risks.length !== riskIds.size || risks.some(x => !x || !riskIds.has(x.id))) throw new Error('Detailed risk records must match the assessment case risk register.');
    if (covenants.length !== caseCovenants.length || covenants.some(x => !x || !caseCovenants.some(y => y.id === x.id))) throw new Error('Covenant records must match the assessment case covenant register.');
    if (conditions.length !== caseConditions.length || conditions.some(x => !x || !caseConditions.some(y => y.id === x.id))) throw new Error('Pre-drawdown records must match the assessment case condition register.');
    if (mitigations.some(x => !x || !riskIds.has(x.linkedRiskId))) throw new Error('Every mitigation must reference a risk in this assessment case.');
    if (monitoring.some(x => !x || x.caseReference !== report.case.caseId || x.linkedRiskIds.some(id => !riskIds.has(id)))) throw new Error('Monitoring events must reference this assessment case and its known risks.');
    if (!report.calculationTraceability || report.calculationTraceability.blockingIssueCount !== 0 ||
        !['linked_pending_independent_verification','traceable_subject_to_human_review'].includes(report.calculationTraceability.status)) {
      throw new Error('Synthetic report source traceability is incomplete or conflicted.');
    }
    if (!report.incomeStatementReconciliation ||
        !['matched_exactly','variance_requires_human_review'].includes(report.incomeStatementReconciliation.reconciliationStatus)) {
      throw new Error('Income-statement subtotal reconciliation record is required.');
    }
    if (!Array.isArray(report.sections) || report.sections.length !== 16 ||
        report.sections.some((section, index) => !section || section.number !== index + 1) ||
        report.sections[15].status !== 'required_before_operational_use') {
      throw new Error('Synthetic integrated report must retain all 16 controlled sections.');
    }
    return Object.freeze({valid:true,checks:Object.freeze(['synthetic-only fixture','no real client data','no automated credit decision','production use blocked','human review required','pre-drawdown unverified','covenants proposed','cross-register identifiers unique','risk and case links valid','monitoring linked to case','calculation source traceability recorded','16 controlled sections'])});
  }
  return Object.freeze({createSyntheticAssessment,validateReport,renderSyntheticReportHtml});
});
