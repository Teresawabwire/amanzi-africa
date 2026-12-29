const test=require('node:test');
const assert=require('node:assert/strict');
const {createSyntheticAssessment,validateReport}=require('../integrated-credit-assessment.js');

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
