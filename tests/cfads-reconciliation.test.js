const test=require('node:test');
const assert=require('node:assert/strict');
const {createCfadsReconciliation}=require('../cfads-reconciliation.js');
const base={currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',startingOperatingCashFlow:950000,adjustments:[{id:'ADJ-01',category:'capital_expenditure',description:'Cash capital expenditure',amount:250000,direction:'subtract',rationale:'Deduct cash investment outflow for the stated CFADS definition',sourceReference:'SYN-CF-01',verificationStatus:'management_declared'}]};
test('reconciles operating cash flow to CFADS using explicit supplied adjustments',()=>{
 const r=createCfadsReconciliation(base);
 assert.equal(r.cashAvailableForDebtService,700000);
 assert.equal(r.totalAdjustments,-250000);
 assert.equal(r.reconciliationStatus,'calculated_subject_to_source_verification');
});
test('does not invent a standard CFADS bridge or adjustments',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[]}),/no standard bridge is assumed/);
});
test('preserves period, currency, source and verification status',()=>{
 const r=createCfadsReconciliation(base);
 assert.equal(r.periodStart,'2025-07-01');
 assert.equal(r.currency,'KES');
 assert.equal(r.adjustments[0].sourceReference,'SYN-CF-01');
 assert.equal(r.adjustments[0].verificationStatus,'management_declared');
});
test('rejects missing amounts and invalid directions',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,startingOperatingCashFlow:undefined}),/required/);
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],direction:'maybe'}]}),/direction/);
});
test('rejects duplicate adjustment identifiers',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[base.adjustments[0],base.adjustments[0]]}),/Duplicate/);
});
test('rejects invalid period and currency',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,periodStart:'2026-07-01'}),/ordered reporting period/);
 assert.throws(()=>createCfadsReconciliation({...base,currency:'KESX'}),/three-letter/);
});

test('rejects impossible calendar dates and non-ISO date formats',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,periodStart:'2025-02-30'}),/valid calendar date/);
 assert.throws(()=>createCfadsReconciliation({...base,periodEnd:'30/06/2026'}),/valid ISO date/);
});
test('rejects unsupported verification states and missing adjustment amounts',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],verificationStatus:'approved_by_ai'}]}),/unsupported verification status/);
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],amount:null}]}),/required/);
});

test('rejects finite CFADS inputs whose adjustment total overflows',()=>{
 assert.throws(()=>createCfadsReconciliation({
  ...base,
  startingOperatingCashFlow:0,
  adjustments:[
   {...base.adjustments[0],id:'ADJ-A',amount:1.79e308,direction:'add'},
   {...base.adjustments[0],id:'ADJ-B',amount:1.79e308,direction:'add'}
  ]
 }),/outside the supported numeric range/);
});


test('rejects object and array coercion in CFADS inputs and adjustments',()=>{
 assert.throws(()=>createCfadsReconciliation([]),/must be an object/);
 assert.throws(()=>createCfadsReconciliation({...base,startingOperatingCashFlow:[]}),/number or numeric text/);
 assert.throws(()=>createCfadsReconciliation({...base,startingOperatingCashFlow:{amount:950000}}),/number or numeric text/);
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[[]]}),/must be an object/);
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],amount:[250000]}]}),/number or numeric text/);
});

test('falsey CFADS verification states are not silently defaulted',()=>{
 assert.throws(()=>createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],verificationStatus:false}]}),/unsupported verification status/);
 assert.equal(createCfadsReconciliation({...base,adjustments:[{...base.adjustments[0],verificationStatus:undefined}]}).adjustments[0].verificationStatus,'unverified');
});
