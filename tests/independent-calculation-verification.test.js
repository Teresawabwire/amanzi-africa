'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateWorkingCapitalCycle } = require('../financial-engine');
const { calculateFinancialAnalysis } = require('../financial-analysis');
const { calculateFacilityScenarios } = require('../facility-scenarios');
const { createCfadsReconciliation } = require('../cfads-reconciliation');

const close = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-8, label + ': expected ' + expected + ', received ' + actual);
const wcInput = { periodStart:'2025-07-01',periodEnd:'2026-06-30',cogs:24000000, sales:36000000, purchases:20000000, inventory:3500000, receivables:4000000, payables:2000000 };
const fsInput = {
  reportingContext:{currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',balanceSheetAsOf:'2026-06-30',accountingBasis:'accrual'},
  incomeStatement:{revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,interestExpense:200000,taxExpense:450000},
  balanceSheet:{cash:500000,tradeReceivables:1500000,inventory:2000000,otherCurrentAssets:100000,nonCurrentAssets:3900000,currentLiabilities:1800000,nonCurrentLiabilities:2500000,equity:3700000},
  cashFlow:{netCashFromOperatingActivities:1200000,capitalExpenditure:400000,netCashFromInvestingActivities:-400000,netCashFromFinancingActivities:100000,openingCash:900000,closingCash:1800000},
  debtService:{cashAvailableForDebtService:1500000,scheduledPrincipal:600000,scheduledInterest:200000,interestBearingDebt:2500000}
};
const facilityInput = {principal:1200000,annualInterestRatePercent:12,tenorMonths:12,monthlyCashAvailableForDebtService:180000,existingMonthlyDebtService:20000,stressScenarios:[{name:'Sales delay',cfadsReductionPercent:20,annualRateIncreasePercentagePoints:0},{name:'Combined pressure',cfadsReductionPercent:20,annualRateIncreasePercentagePoints:3}]};

test('V01 inventory days: average inventory / annual cost of sales x 365',()=>{
 close(calculateWorkingCapitalCycle(wcInput).inventoryDays,53.22916666666667,'DIO');
});
test('V02 receivable days: average receivables / annual credit sales x 365',()=>{
 close(calculateWorkingCapitalCycle(wcInput).receivableDays,40.55555555555556,'DSO');
});
test('V03 payable days: average payables / annual credit purchases x 365',()=>{
 close(calculateWorkingCapitalCycle(wcInput).payableDays,36.5,'DPO');
});
test('V04 cash conversion cycle: DIO + DSO - DPO',()=>{
 close(calculateWorkingCapitalCycle(wcInput).cashConversionCycle,57.28472222222223,'CCC');
});
test('V05 net operating working capital: inventory + receivables - payables',()=>{
 assert.equal(calculateWorkingCapitalCycle(wcInput).netOperatingWorkingCapital,5500000);
});
test('V06 gross profit: revenue - cost of sales',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).incomeStatement.grossProfit,4000000);
});
test('V07 EBITDA: gross profit - operating expenses + depreciation and amortisation',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).incomeStatement.ebitda,2300000);
});
test('V08 net profit: EBIT - interest - tax',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).incomeStatement.netProfit,1350000);
});
test('V09 current ratio: current assets / current liabilities',()=>{
 close(calculateFinancialAnalysis(fsInput).ratios.currentRatio,4100000/1800000,'current ratio');
});
test('V10 DSCR: CFADS / (scheduled principal + scheduled interest)',()=>{
 close(calculateFinancialAnalysis(fsInput).ratios.debtServiceCoverage,1.875,'DSCR');
});
test('V11 balance sheet reconciliation: assets - liabilities - equity',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).balanceSheet.balanceSheetReconciliationDifference,0);
});
test('V12 cash reconciliation: closing less opening cash less net cash movement',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).cashFlow.cashReconciliationDifference,0);
});
test('V13 free cash flow: operating cash flow - capital expenditure',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).cashFlow.freeCashFlow,800000);
});
test('V14 monthly amortising payment at 12% nominal annual rate over 12 months',()=>{
 close(calculateFacilityScenarios(facilityInput).base.proposedMonthlyPayment,106618.54641401001,'monthly payment');
});
test('V15 total interest: monthly payment x 12 - principal',()=>{
 close(calculateFacilityScenarios(facilityInput).base.totalInterestOverTenor,79422.55696812016,'total interest');
});
test('V16 combined downside DSCR: reduced CFADS / stressed proposed payment plus existing debt service',()=>{
 close(calculateFacilityScenarios(facilityInput).stressScenarios[1].dscr,1.122282193637188,'combined downside DSCR');
});


// Expanded selected formula coverage. Expected values are independently derived
// from the fixed synthetic inputs above; reviewer sign-off remains outstanding.
test('V17 EBIT: gross profit less operating expenses',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).incomeStatement.ebit,2000000);
});
test('V18 profit before tax: EBIT less interest expense',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).incomeStatement.profitBeforeTax,1800000);
});
test('V19 quick assets: cash plus trade receivables',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).balanceSheet.quickAssets,2000000);
});
test('V20 quick ratio: quick assets divided by current liabilities',()=>{
 close(calculateFinancialAnalysis(fsInput).ratios.quickRatio,1.1111111111111112,'quick ratio');
});
test('V21 total liabilities to equity',()=>{
 close(calculateFinancialAnalysis(fsInput).ratios.totalLiabilitiesToEquity,1.162162162162162,'liabilities to equity');
});
test('V22 total liabilities to assets percentage',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).ratios.totalLiabilitiesToAssets,53.75);
});
test('V23 interest coverage: EBIT divided by interest expense',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).ratios.interestCoverage,10);
});
test('V24 return on assets using closing total assets',()=>{
 assert.equal(calculateFinancialAnalysis(fsInput).ratios.returnOnAssets,16.875);
});
test('V25 return on equity using closing equity',()=>{
 close(calculateFinancialAnalysis(fsInput).ratios.returnOnEquity,36.486486486486484,'return on equity');
});
test('V26 five-day inventory throughput equivalent is not a cash-release estimate',()=>{
 close(calculateWorkingCapitalCycle(wcInput).fiveDayInventoryThroughputEquivalent,328767.1232876712,'five-day inventory throughput equivalent');
});
test('V27 five-day receivables throughput equivalent is not a cash-release estimate',()=>{
 close(calculateWorkingCapitalCycle(wcInput).fiveDayReceivablesThroughputEquivalent,493150.68493150687,'five-day receivables throughput equivalent');
});
test('V28 five-day purchases throughput equivalent does not establish supplier credit',()=>{
 close(calculateWorkingCapitalCycle(wcInput).fiveDayPayablesThroughputEquivalent,273972.602739726,'five-day purchases throughput equivalent');
});


test('V29 CFADS bridge: starting operating cash flow less explicit capital expenditure',()=>{
 const r=createCfadsReconciliation({
  currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',
  definitionReference:'SYN-CFADS-DEF-01',definitionOwner:'Synthetic lender definition',startingCashFlowBasis:'reported_operating_cash_flow_after_tax',
  startingOperatingCashFlow:950000,
  adjustments:[{id:'ADJ-01',category:'capital_expenditure',description:'Cash capital expenditure',amount:250000,direction:'subtract',rationale:'Synthetic test adjustment',sourceReference:'SYN-CF-01',currency:'KES',periodStart:'2025-07-01',periodEnd:'2026-06-30',verificationStatus:'management_declared'}]
 });
 assert.equal(r.cashAvailableForDebtService,700000);
});
test('V30 zero-rate monthly facility payment: principal divided by tenor',()=>{
 const r=calculateFacilityScenarios({...facilityInput,annualInterestRatePercent:0,stressScenarios:[]});
 assert.equal(r.base.proposedMonthlyPayment,100000);
});
test('V31 zero-rate total repayments: monthly payment multiplied by tenor',()=>{
 const r=calculateFacilityScenarios({...facilityInput,annualInterestRatePercent:0,stressScenarios:[]});
 assert.equal(r.base.totalProposedRepayments,1200000);
});
test('V32 zero-rate total interest: total repayments less principal',()=>{
 const r=calculateFacilityScenarios({...facilityInput,annualInterestRatePercent:0,stressScenarios:[]});
 assert.equal(r.base.totalInterestOverTenor,0);
});
test('V33 stressed CFADS after an explicit 20 percent reduction',()=>{
 const r=calculateFacilityScenarios(facilityInput);
 assert.equal(r.stressScenarios[0].stressedMonthlyCashAvailableForDebtService,144000);
});
test('V34 stressed monthly repayment after a 3 percentage-point rate increase',()=>{
 const r=calculateFacilityScenarios(facilityInput);
 close(r.stressScenarios[1].proposedMonthlyPayment,108309.97481418865,'stressed monthly payment');
});
