'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateFacilityScenarios, calculateSeasonalRepaymentScenario, calculateIndicativeCashFlowCeiling } = require('../facility-scenarios');

const base = {
  principal: 1200000,
  annualInterestRatePercent: 12,
  tenorMonths: 12,
  monthlyCashAvailableForDebtService: 180000,
  existingMonthlyDebtService: 20000,
  stressScenarios: [
    { name: 'Sales delay', cfadsReductionPercent: 20, annualRateIncreasePercentagePoints: 0 },
    { name: 'Combined pressure', cfadsReductionPercent: 20, annualRateIncreasePercentagePoints: 3 }
  ]
};

test('calculates equal monthly amortising repayment and base DSCR', () => {
  const r = calculateFacilityScenarios(base);
  assert.ok(r.base.proposedMonthlyPayment > 100000 && r.base.proposedMonthlyPayment < 110000);
  assert.equal(r.base.totalMonthlyDebtService, r.base.proposedMonthlyPayment + 20000);
  assert.equal(r.base.dscr, 180000 / r.base.totalMonthlyDebtService);
  assert.equal(r.base.totalProposedRepayments, r.base.proposedMonthlyPayment * 12);
  assert.equal(r.resultScope, 'repayment_scenario_only_not_facility_sizing');
  assert.equal(r.facilitySizingPerformed, false);
  assert.ok(r.assumptions.some(x => x.includes('does not calculate, recommend or approve a facility size')));
});

test('zero interest rate produces straight-line principal repayments', () => {
  const r = calculateFacilityScenarios({ ...base, annualInterestRatePercent: 0, stressScenarios: [] });
  assert.equal(r.base.proposedMonthlyPayment, 100000);
  assert.equal(r.base.totalInterestOverTenor, 0);
});

test('stress scenarios reduce CFADS and increase repayment when rates rise', () => {
  const r = calculateFacilityScenarios(base);
  assert.equal(r.stressScenarios[0].stressedMonthlyCashAvailableForDebtService, 144000);
  assert.ok(r.stressScenarios[1].proposedMonthlyPayment > r.base.proposedMonthlyPayment);
  assert.ok(r.stressScenarios[1].dscr < r.base.dscr);
});

test('requires explicit scenarios and rejects invalid terms', () => {
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: undefined }), /explicit/);
  assert.throws(() => calculateFacilityScenarios({ ...base, tenorMonths: 0 }), /positive whole number/);
  assert.throws(() => calculateFacilityScenarios({ ...base, principal: -1 }), /non-negative/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Bad', cfadsReductionPercent: 101, annualRateIncreasePercentagePoints: 0 }] }), /cannot exceed/);
});

test('does not introduce an unapproved DSCR pass or fail threshold', () => {
  const r = calculateFacilityScenarios(base);
  assert.equal(typeof r.base.dscr, 'number');
  assert.ok(!Object.keys(r.base).some(k => /approved|pass|fail|decision/i.test(k)));
  assert.ok(r.assumptions.some(x => x.includes('fees')));
});

test('rejects negative rates, fractional tenors and incomplete stress observations', () => {
  assert.throws(() => calculateFacilityScenarios({ ...base, annualInterestRatePercent: -0.01 }), /non-negative/);
  assert.throws(() => calculateFacilityScenarios({ ...base, tenorMonths: 12.5 }), /positive whole number/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Missing reduction', annualRateIncreasePercentagePoints: 0 }] }), /required/);
  assert.throws(() => calculateFacilityScenarios({ ...base, stressScenarios: [{ name: 'Negative shock', cfadsReductionPercent: -1, annualRateIncreasePercentagePoints: 0 }] }), /non-negative/);
});
test('preserves a negative CFADS observation without converting it into a pass/fail decision', () => {
  const r = calculateFacilityScenarios({ ...base, monthlyCashAvailableForDebtService: -10000, stressScenarios: [] });
  assert.equal(r.base.monthlyCashAvailableForDebtService, -10000);
  assert.ok(r.base.dscr < 0);
  assert.ok(!Object.keys(r.base).some(k => /decision|approved|rejected/i.test(k)));
});

test('rejects array and object coercion rather than converting them to numbers', () => {
  for (const invalid of [[], [1], {}, { amount: 100 }]) {
    assert.throws(() => calculateFacilityScenarios({ ...base, principal: invalid }), /number or numeric text/);
  }
});

test('rejects finite facility inputs whose calculated repayments overflow', () => {
  assert.throws(
    () => calculateFacilityScenarios({ ...base, principal: 1.79e308, stressScenarios: [] }),
    /outside the supported numeric range/
  );
});

test('seasonal repayment scenario uses user-supplied irregular payments and actual period days',()=>{
 const r=calculateSeasonalRepaymentScenario({
  principal:1000000,annualInterestRatePercent:12,dayCountBasis:'actual_365',
  periods:[
   {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:160000,proposedPayment:110000,existingDebtService:20000},
   {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:250000,proposedPayment:200000,existingDebtService:20000},
   {periodStart:'2026-03-01',periodEnd:'2026-03-31',cashAvailableForDebtService:180000,proposedPayment:150000,existingDebtService:20000}
  ]
 });
 assert.equal(r.facilitySizingPerformed,false);
 assert.equal(r.resultScope,'seasonal_repayment_scenario_only_not_facility_sizing');
 assert.equal(r.schedule[0].periodDays,31);
 assert.equal(r.schedule[1].periodDays,28);
 assert.equal(r.schedule[0].proposedPayment,110000);
 assert.equal(r.schedule[1].proposedPayment,200000);
 assert.ok(r.schedule[1].openingBalance<r.schedule[0].openingBalance);
 assert.equal(r.schedule[0].totalDebtService,130000);
 assert.ok(r.outstandingPrincipalAtEnd>0);
});

test('seasonal repayment scenario rejects gaps, negative amortisation and overpayment',()=>{
 const base={principal:100000,annualInterestRatePercent:12,dayCountBasis:'actual_365',periods:[
  {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:20000,proposedPayment:10000,existingDebtService:0}
 ]};
 assert.throws(()=>calculateSeasonalRepaymentScenario({...base,periods:[...base.periods,{periodStart:'2026-02-02',periodEnd:'2026-02-28',cashAvailableForDebtService:20000,proposedPayment:10000,existingDebtService:0}]}),/contiguous/);
 assert.throws(()=>calculateSeasonalRepaymentScenario({...base,periods:[{...base.periods[0],proposedPayment:100}]}),/negative amortisation/);
 assert.throws(()=>calculateSeasonalRepaymentScenario({...base,periods:[{...base.periods[0],proposedPayment:102000}]}),/exceeds the outstanding balance/);
});

test('seasonal repayment scenario requires explicit day-count basis and period data',()=>{
 const base={principal:100000,annualInterestRatePercent:12,periods:[{periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:20000,proposedPayment:10000,existingDebtService:0}]};
 assert.throws(()=>calculateSeasonalRepaymentScenario(base),/explicit actual\/365 or actual\/360/);
 assert.throws(()=>calculateSeasonalRepaymentScenario({...base,dayCountBasis:'actual_365',periods:[]}),/explicit repayment periods/);
});

test('cash-flow ceiling uses explicit CFADS, target DSCR and seasonal principal weights',()=>{
 const r=calculateIndicativeCashFlowCeiling({
  currency:'KES',annualInterestRatePercent:12,minimumDscr:1.3,targetDscrReference:'SYN-POLICY-DSCR-01',targetDscrOwner:'Synthetic lender policy',
  cfadsDefinitionReference:'SYN-CFADS-DEF-01',cfadsDefinitionOwner:'Synthetic lender definition',dayCountBasis:'actual_365',
  periods:[
   {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.2},
   {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:180000,existingDebtService:30000,principalRepaymentWeight:0.3},
   {periodStart:'2026-03-01',periodEnd:'2026-03-31',cashAvailableForDebtService:400000,existingDebtService:30000,principalRepaymentWeight:0.5}
  ]
 });
 assert.equal(r.methodologyVersion,'0.2.0');
 assert.equal(r.facilitySizingPerformed,true);
 assert.equal(r.automatedDecision,false);
 assert.equal(r.recommendation,null);
 assert.equal(r.resultScope,'indicative_cash_flow_ceiling_not_financing_recommendation');
 assert.equal(r.currency,'KES');
 assert.equal(r.sizingStatus,'indicative_ceiling_calculated_subject_to_validation');
 assert.ok(r.maximumPrincipalUnderSuppliedAssumptions>0);
 assert.equal(r.bindingPeriodIndex,1);
 assert.ok(r.schedule.every(x=>x.dscr>=1.3-1e-9));
 assert.ok(Math.abs(r.schedule[1].dscr-1.3)<1e-9);
});

test('cash-flow ceiling rejects unreferenced target DSCR and invalid repayment weights',()=>{
 const base={currency:'KES',annualInterestRatePercent:12,minimumDscr:1.25,targetDscrReference:'SYN-POLICY-01',targetDscrOwner:'Synthetic policy',cfadsDefinitionReference:'SYN-CFADS-01',cfadsDefinitionOwner:'Synthetic definition',dayCountBasis:'actual_365',periods:[
  {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.4},
  {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.6}
 ]};
 assert.throws(()=>calculateIndicativeCashFlowCeiling({...base,targetDscrReference:''}),/Target DSCR source reference is required/);
 assert.throws(()=>calculateIndicativeCashFlowCeiling({...base,periods:[{...base.periods[0],principalRepaymentWeight:0.2},base.periods[1]]}),/must sum to exactly 1/);
 assert.throws(()=>calculateIndicativeCashFlowCeiling({...base,periods:[...base.periods,{...base.periods[1],periodStart:'2026-03-02',periodEnd:'2026-03-31'}]}),/contiguous/);
});

test('cash-flow ceiling returns zero rather than a positive amount when CFADS cannot cover existing debt service',()=>{
 const r=calculateIndicativeCashFlowCeiling({
  currency:'KES',annualInterestRatePercent:10,minimumDscr:1.2,targetDscrReference:'SYN-DSCR-01',targetDscrOwner:'Synthetic policy',
  cfadsDefinitionReference:'SYN-CFADS-01',cfadsDefinitionOwner:'Synthetic definition',dayCountBasis:'actual_365',
  periods:[{periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:20000,existingDebtService:30000,principalRepaymentWeight:1}]
 });
 assert.equal(r.maximumPrincipalUnderSuppliedAssumptions,0);
 assert.equal(r.sizingStatus,'no_positive_principal_supported_by_supplied_inputs');
 assert.equal(r.schedule[0].proposedPayment,0);
});

test('cash-flow ceiling requires one explicit ISO-style currency code',()=>{
 const base={currency:'KES',annualInterestRatePercent:12,minimumDscr:1.25,targetDscrReference:'SYN-POLICY-01',targetDscrOwner:'Synthetic policy',cfadsDefinitionReference:'SYN-CFADS-01',cfadsDefinitionOwner:'Synthetic definition',dayCountBasis:'actual_365',periods:[
  {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.4},
  {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.6}
 ]};
 assert.throws(()=>calculateIndicativeCashFlowCeiling({...base,currency:'KES/USD'}),/three-letter uppercase code/);
});

test('cash-flow ceiling changes with the explicitly selected actual/365 versus actual/360 basis',()=>{
 const base={currency:'KES',annualInterestRatePercent:12,minimumDscr:1.3,targetDscrReference:'SYN-DSCR-01',targetDscrOwner:'Synthetic policy',cfadsDefinitionReference:'SYN-CFADS-01',cfadsDefinitionOwner:'Synthetic definition',periods:[
  {periodStart:'2026-01-01',periodEnd:'2026-01-31',cashAvailableForDebtService:200000,existingDebtService:30000,principalRepaymentWeight:0.4},
  {periodStart:'2026-02-01',periodEnd:'2026-02-28',cashAvailableForDebtService:220000,existingDebtService:30000,principalRepaymentWeight:0.6}
 ]};
 const a365=calculateIndicativeCashFlowCeiling({...base,dayCountBasis:'actual_365'});
 const a360=calculateIndicativeCashFlowCeiling({...base,dayCountBasis:'actual_360'});
 assert.ok(a360.maximumPrincipalUnderSuppliedAssumptions<a365.maximumPrincipalUnderSuppliedAssumptions);
});
