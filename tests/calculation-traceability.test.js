const test=require('node:test');
const assert=require('node:assert/strict');
const {validateCalculationTraceability}=require('../calculation-traceability.js');
const record=(overrides={})=>({
 id:'FIN-01',metric:'Operating cash flow',value:950000,currency:'KES',
 periodStart:'2025-07-01',periodEnd:'2026-06-30',
 sourceType:'management_accounts',verificationStatus:'management_declared',
 source:{reference:'DOC-CF-01'},...overrides
});
const base={
 assessmentCase:{reportingCurrency:'KES',financialRecords:[record()]},
 calculationLinks:[{calculationField:'operatingCashFlow',sourceRecordId:'FIN-01',periodStart:'2025-07-01',periodEnd:'2026-06-30'}],
 requiredCalculationFields:['operatingCashFlow']
};
test('links a material calculation field to a period-matched source record',()=>{
 const result=validateCalculationTraceability(base);
 assert.equal(result.linkedCalculationFields,1);
 assert.equal(result.blockingIssueCount,0);
 assert.equal(result.reviewIssueCount,1);
 assert.equal(result.status,'linked_pending_independent_verification');
});
test('flags missing source records and missing required calculation links',()=>{
 const result=validateCalculationTraceability({...base,calculationLinks:[{calculationField:'operatingCashFlow',sourceRecordId:'MISSING'}]});
 assert.ok(result.issues.some(x=>x.code==='SOURCE_RECORD_MISSING'));
 assert.equal(result.blockingIssueCount,1);
 assert.equal(validateCalculationTraceability({...base,calculationLinks:[]}).issues[0].code,'CALCULATION_LINK_MISSING');
});
test('flags a source amount that conflicts with the value consumed by a calculation',()=>{
 const result=validateCalculationTraceability({...base,calculationLinks:[{
  calculationField:'operatingCashFlow',sourceRecordId:'FIN-01',expectedValue:960000,
  periodStart:'2025-07-01',periodEnd:'2026-06-30'
 }]});
 assert.ok(result.issues.some(x=>x.code==='SOURCE_VALUE_MISMATCH'));
 assert.equal(result.blockingIssueCount,1);
});
test('flags period and currency mismatches rather than silently accepting them',()=>{
 const result=validateCalculationTraceability({
  ...base,assessmentCase:{reportingCurrency:'KES',financialRecords:[record({currency:'USD',periodEnd:'2025-12-31'})]}
 });
 assert.ok(result.issues.some(x=>x.code==='CURRENCY_MISMATCH'));
 assert.ok(result.issues.some(x=>x.code==='PERIOD_END_MISMATCH'));
 assert.equal(result.status,'incomplete_or_conflicted');
});
test('flags missing source references and duplicate calculation field links',()=>{
 const result=validateCalculationTraceability({...base,assessmentCase:{reportingCurrency:'KES',financialRecords:[record({source:{}})]}});
 assert.ok(result.issues.some(x=>x.code==='SOURCE_REFERENCE_MISSING'));
 assert.throws(()=>validateCalculationTraceability({...base,calculationLinks:[...base.calculationLinks,...base.calculationLinks]}),/exactly one traceability link/);
});
test('traces CFADS opening cash flow and each adjustment to matching source records',()=>{
 const records=[
  record({id:'FIN-CF',metric:'Operating cash flow',value:950000,source:{reference:'DOC-CF'}}),
  record({id:'FIN-CAPEX',metric:'Cash capital expenditure',value:250000,source:{reference:'DOC-CAPEX'}})
 ];
 const cfads={currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',startingOperatingCashFlow:950000,startingOperatingCashFlowSourceRecordId:'FIN-CF',
  adjustments:[{id:'ADJ-01',amount:250000,sourceRecordId:'FIN-CAPEX',sourceReference:'DOC-CAPEX'}]};
 const result=validateCalculationTraceability({assessmentCase:{reportingCurrency:'KES',financialRecords:records},calculationLinks:[],cfadsReconciliation:cfads});
 assert.equal(result.blockingIssueCount,0);
 assert.equal(result.reviewIssueCount,2);
});
test('flags CFADS missing, mismatched, conflicting and period/currency source evidence',()=>{
 const records=[
  record({id:'FIN-CF',source:{reference:'DOC-CF'}}),
  record({id:'FIN-CAPEX',value:260000,currency:'USD',periodEnd:'2025-12-31',source:{reference:'OTHER-DOC'}})
 ];
 const result=validateCalculationTraceability({assessmentCase:{reportingCurrency:'KES',financialRecords:records},calculationLinks:[],
  cfadsReconciliation:{currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',startingOperatingCashFlow:950000,startingOperatingCashFlowSourceRecordId:'UNKNOWN',
   adjustments:[{id:'ADJ-01',amount:250000,sourceRecordId:'FIN-CAPEX',sourceReference:'DOC-CAPEX'}]}});
 for (const code of ['CFADS_OPENING_SOURCE_MISSING','CFADS_ADJUSTMENT_CURRENCY_MISMATCH','CFADS_ADJUSTMENT_PERIOD_MISMATCH','CFADS_ADJUSTMENT_REFERENCE_CONFLICT','CFADS_ADJUSTMENT_AMOUNT_CONFLICT']) {
  assert.ok(result.issues.some(x=>x.code===code),code);
 }
});
test('rejects malformed traceability inputs and impossible dates',()=>{
 assert.throws(()=>validateCalculationTraceability([]),/must be an object/);
 assert.throws(()=>validateCalculationTraceability({...base,calculationLinks:[{calculationField:'x',sourceRecordId:'FIN-01',periodStart:'2026-02-31'}]}),/valid calendar date/);
 assert.throws(()=>validateCalculationTraceability({...base,assessmentCase:{reportingCurrency:'KES',financialRecords:{}}}),/must be an array/);
});
