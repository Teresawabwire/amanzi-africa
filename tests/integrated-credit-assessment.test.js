const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {createSyntheticAssessment,validateReport,renderSyntheticReportHtml}=require('../integrated-credit-assessment.js');

test('integrates financial computation, working capital, facility, risk and controls',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.case.status,'development_test_record');
 assert.equal(report.financialAnalysis.incomeStatement.revenue,12000000);
 assert.equal(report.cfadsReconciliation.cashAvailableForDebtService,700000);
 assert.equal(report.financialAnalysis.debtService.cashAvailableForDebtService,report.cfadsReconciliation.cashAvailableForDebtService);
 assert.equal(report.financialInterpretations.length,4);
 assert.ok(report.financialInterpretations.some(x=>x.metric==='cfads' && x.flags.includes('analyst_method_and_rationale_required')));
 assert.ok(report.financialInterpretations.every(x=>x.flags.includes('human_review_pending')));
 assert.equal(report.sections[2].content.financialInterpretations.length,4);
 assert.ok(report.workingCapital.cashConversionCycle>0);
 assert.ok(report.facilityScenarios.stressScenarios.length===2);
 assert.equal(report.riskRegister[0].ratingCalibrationStatus,'not_calibrated_no_automatic_rating');
 assert.equal(report.covenantRegister[0].status,'proposed_not_approved');
 assert.equal(report.preDrawdownRegister[0].status,'unverified');
});
test('integrated sample validates governance guardrails',()=>{
 const report=createSyntheticAssessment();
 const result=validateReport(report);
 assert.equal(result.valid,true);
 assert.equal(report.audit.productionUseCleared,false);
 assert.equal(report.audit.realClientDataUsed,false);
 assert.equal(report.executiveSummary.creditDecision,'NOT_MADE');
 assert.equal(report.sections.length,16);
 assert.deepEqual(report.sections.map(s=>s.number),Array.from({length:16},(_,i)=>i+1));
 assert.equal(report.sections[15].status,'required_before_operational_use');
});
test('does not label synthetic sample as client-ready',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.reportStatus,'NOT_FOR_CLIENT_OR_LENDER_USE');
 assert.ok(report.outstandingInformation.length>=5);
 assert.ok(report.assumptionsAndLimitations.some(x=>x.includes('synthetic')));
});
test('validator rejects a report with changed production guardrail',()=>{
 const report=createSyntheticAssessment();
 const unsafe={...report,audit:{...report.audit,productionUseCleared:true}};
 assert.throws(()=>validateReport(unsafe),/safety controls/);
});
test('validator rejects altered pre-drawdown or covenant approval states',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,preDrawdownRegister:[{...report.preDrawdownRegister[0],status:'verified'}]}),/unverified/);
 assert.throws(()=>validateReport({...report,covenantRegister:[{...report.covenantRegister[0],status:'approved'}]}),/proposed/);
});


test('validator rejects altered synthetic-use, client-data and human-review guardrails',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,reportStatus:'CLIENT_READY'}),/use restriction/);
 assert.throws(()=>validateReport({...report,audit:{...report.audit,realClientDataUsed:true}}),/safety controls/);
 assert.throws(()=>validateReport({...report,executiveSummary:{...report.executiveSummary,creditDecision:'APPROVED'}}),/decision and human-review/);
 assert.throws(()=>validateReport({...report,executiveSummary:{...report.executiveSummary,humanReviewRequired:false}}),/decision and human-review/);
});

test('validator requires all sixteen ordered report sections and controlled registers',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,sections:report.sections.slice(0,15)}),/16 controlled sections/);
 assert.throws(()=>validateReport({...report,sections:report.sections.map((s,i)=>i===4?{...s,number:99}:s)}),/16 controlled sections/);
 assert.throws(()=>validateReport({...report,preDrawdownRegister:[null]}),/pre-drawdown conditions must remain unverified/);
 assert.throws(()=>validateReport({...report,covenantRegister:[null]}),/covenants must remain proposed/);
});


test('integrated sample validates mitigation and monitoring links to its own case risks',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.mitigationRegister[0].linkedRiskId,report.riskRegister[0].id);
 assert.equal(report.monitoringRegister[0].caseReference,report.case.caseId);
 assert.deepEqual(report.monitoringRegister[0].linkedRiskIds,[report.riskRegister[0].id]);
 assert.equal(validateReport(report).valid,true);
});

test('validator rejects orphaned mitigations, cross-case monitoring and register mismatches',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,mitigationRegister:[{...report.mitigationRegister[0],linkedRiskId:'UNKNOWN-RISK'}]}),/Every mitigation must reference a risk/);
 assert.throws(()=>validateReport({...report,monitoringRegister:[{...report.monitoringRegister[0],caseReference:'OTHER-CASE'}]}),/Monitoring events must reference this assessment case/);
 assert.throws(()=>validateReport({...report,covenantRegister:[{...report.covenantRegister[0],id:'OTHER-COVENANT'}]}),/Covenant records must match/);
 assert.throws(()=>validateReport({...report,preDrawdownRegister:[{...report.preDrawdownRegister[0],id:'OTHER-CONDITION'}]}),/Pre-drawdown records must match/);
});

test('validator rejects duplicate identifiers across separate synthetic registers',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,mitigationRegister:[{...report.mitigationRegister[0],id:report.case.financialRecords[0].id}]}),/unique across registers/);
});


test('validator requires complete case and report registers',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,mitigationRegister:undefined}),/registers must be arrays/);
 assert.throws(()=>validateReport({...report,monitoringRegister:[]}),/register completeness/);
 assert.throws(()=>validateReport({...report,case:{...report.case,riskRegister:[]}}),/register completeness/);
});

test('integrated sample exposes source traceability and CFADS source evidence',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.calculationTraceability.requiredCalculationFields,24);
 assert.equal(report.calculationTraceability.blockingIssueCount,0);
 assert.equal(report.calculationTraceability.reviewIssueCount,26);
 assert.equal(report.calculationTraceability.status,'linked_pending_independent_verification');
 assert.equal(validateReport(report).valid,true);
});
test('integrated sample maps every 24 income statement, balance sheet, cash flow and debt service input',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.case.financialRecords.length,24);
 assert.equal(report.calculationTraceability.requiredCalculationFields,24);
 assert.equal(report.calculationTraceability.linkedCalculationFields,24);
 assert.equal(report.calculationTraceability.blockingIssueCount,0);
 assert.equal(report.calculationTraceability.reviewIssueCount,26);
 assert.equal(report.calculationTraceability.status,'linked_pending_independent_verification');
 assert.equal(validateReport(report).valid,true);
});
test('validator rejects a synthetic report with blocking source traceability defects',()=>{
 const report=createSyntheticAssessment();
 const altered={...report,calculationTraceability:{...report.calculationTraceability,blockingIssueCount:1,status:'incomplete_or_conflicted'}};
 assert.throws(()=>validateReport(altered),/source traceability/);
});

test('renders all sixteen synthetic report sections and escapes untrusted content',()=>{
 const report=createSyntheticAssessment();
 const altered={...report,sections:report.sections.map((section,index)=>index===0?{...section,title:'<script>alert(1)</script>'}:section)};
 const html=renderSyntheticReportHtml(altered);
 assert.equal((html.match(/class="report-section"/g)||[]).length,16);
 assert.match(html,/NOT FOR CLIENT OR LENDER USE/);
 assert.match(html,/assets\/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER\.webp/);
 assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.doesNotMatch(html,/<script>alert\(1\)<\/script>/);
});

test('integrates income-statement line-item and reported-subtotal reconciliation',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.incomeStatementReconciliation.reconciliationStatus,'matched_exactly');
 assert.equal(report.incomeStatementReconciliation.calculated.operatingProfit,report.financialAnalysis.incomeStatement.ebit);
 assert.equal(report.incomeStatementReconciliation.calculated.profitBeforeTax,report.financialAnalysis.incomeStatement.profitBeforeTax);
 assert.equal(report.sections[1].content.incomeStatementReconciliation.reconciliationStatus,'matched_exactly');
 assert.equal(report.sections[3].content.incomeStatementReconciliation.reconciliationStatus,'matched_exactly');
 assert.equal(validateReport(report).valid,true);
});
test('integrated report validator requires income-statement subtotal reconciliation',()=>{
 const report=createSyntheticAssessment();
 assert.throws(()=>validateReport({...report,incomeStatementReconciliation:undefined}),/Income-statement subtotal reconciliation record is required/);
});

test('integrated report includes a seasonal irregular repayment scenario without facility sizing',()=>{
 const report=createSyntheticAssessment();
 assert.equal(report.seasonalRepaymentScenario.facilitySizingPerformed,false);
 assert.equal(report.seasonalRepaymentScenario.schedule.length,3);
 assert.equal(report.sections[6].content.seasonalRepaymentScenario.resultScope,'seasonal_repayment_scenario_only_not_facility_sizing');
 assert.equal(report.sections[6].content.seasonalRepaymentScenario.schedule[1].proposedPayment,80000);
});

test('integrated report includes a parameterised cash-flow ceiling without a financing recommendation',()=>{
 const report=createSyntheticAssessment();
 const sizing=report.indicativeCashFlowCeiling;
 assert.equal(sizing.facilitySizingPerformed,true);
 assert.equal(sizing.automatedDecision,false);
 assert.equal(sizing.recommendation,null);
 assert.equal(sizing.resultScope,'indicative_cash_flow_ceiling_not_financing_recommendation');
 assert.equal(sizing.targetDscrReference,'SYN-POLICY-DSCR-01');
 assert.equal(report.sections[6].content.indicativeCashFlowCeiling.maximumPrincipalUnderSuppliedAssumptions,sizing.maximumPrincipalUnderSuppliedAssumptions);
 assert.ok(sizing.schedule.every(period=>period.dscr>=sizing.minimumDscr-1e-9));
});

test('official logo master asset remains byte-identical to the approved source',()=>{
 const logo=fs.readFileSync(path.join(__dirname,'..','assets','AMANZI_AFRICA_OFFICIAL_LOGO_MASTER.webp'));
 const sha=crypto.createHash('sha256').update(logo).digest('hex');
 assert.equal(sha,'0be999ab035185b0f9c442c5dfda1d5080bbbd33fa299abd38b8e997a1b6b86f');
});


test('synthetic report print stylesheet adds browser page numbering and heading pagination safeguards',()=>{
 const html=renderSyntheticReportHtml(createSyntheticAssessment());
 assert.match(html,/@bottom-right\\{content:"Page " counter\\(page\\) " of " counter\\(pages\\)/);
 assert.match(html,/page-break-after:avoid/);
 assert.match(html,/orphans:3;widows:3/);
});
