'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateWorkingCapitalCycle } = require('../financial-engine');
const { calculateFinancialAnalysis } = require('../financial-analysis');
const { calculateFacilityScenarios } = require('../facility-scenarios');

const close = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-8, label + ': expected ' + expected + ', received ' + actual);
const wcInput = { cogs:24000000, sales:36000000, purchases:20000000, inventory:3500000, receivables:4000000, payables:2000000 };
const fsInput = {
  incomeStatement:{revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,depreciationAmortisation:300000,interestExpense:200000,taxExpense:450000},
  balanceSheet:{cash:500000,tradeReceivables:1500000,inventory:2000000,otherCurrentAssets:100000,nonCurrentAssets:3900000,currentLiabilities:1800000,nonCurrentLiabilities:2500000,equity:3700000},
  cashFlow:{netCashFromOperatingActivities:1200000,capitalExpenditure:400000,netCashFromInvestingActivities:-400000,netCashFromFinancingActivities:100000,openingCash:900000,closingCash:1800000},
  debtService:{cashAvailableForDebtService:1500000,scheduledPrincipal:600000,scheduledInterest:200000}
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
 close(calculateFacilityScenarios(facilityInput).base.totalInterestOverTenor,79942.55696812012,'total interest');
});
test('V16 combined downside DSCR: reduced CFADS / stressed proposed payment plus existing debt service',()=>{
 close(calculateFacilityScenarios(facilityInput).stressScenarios[1].dscr,1.122282193637188,'combined downside DSCR');
});
