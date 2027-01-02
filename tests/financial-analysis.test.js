'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateFinancialAnalysis, reconcileIncomeStatementItems } = require('../financial-analysis');

const sample = {
  reportingContext: { currency: 'KES', periodStart: '2025-07-01', periodEnd: '2026-06-30', balanceSheetAsOf: '2026-06-30', accountingBasis: 'accrual' },
  incomeStatement: { revenue: 10000000, costOfSales: 6000000, operatingExpenses: 2000000, depreciationAmortisation: 300000, operatingExpensesIncludeDepreciationAmortisation: true, interestExpense: 200000, taxExpense: 450000 },
  balanceSheet: { cash: 500000, tradeReceivables: 1500000, inventory: 2000000, otherCurrentAssets: 100000, nonCurrentAssets: 3900000, currentLiabilities: 1800000, nonCurrentLiabilities: 2500000, equity: 3700000 },
  cashFlow: { netCashFromOperatingActivities: 1200000, capitalExpenditure: 400000, netCashFromInvestingActivities: -400000, netCashFromFinancingActivities: 100000, openingCash: 900000, closingCash: 1800000 },
  debtService: { cashAvailableForDebtService: 1500000, scheduledPrincipal: 600000, scheduledInterest: 200000, interestBearingDebt: 2500000 }
};

test('calculates statement subtotals and core ratios', () => {
  const r = calculateFinancialAnalysis(sample);
  assert.equal(r.incomeStatement.grossProfit, 4000000);
  assert.equal(r.incomeStatement.ebit, 2000000);
  assert.equal(r.incomeStatement.ebitda, 2300000);
  assert.equal(r.incomeStatement.netProfit, 1350000);
  assert.equal(r.balanceSheet.currentAssets, 4100000);
  assert.equal(r.balanceSheet.totalAssets, 8000000);
  assert.equal(r.balanceSheet.totalLiabilities, 4300000);
  assert.equal(r.balanceSheet.balanceSheetReconciliationDifference, 0);
  assert.equal(r.ratios.currentRatio, 4100000 / 1800000);
  assert.equal(r.ratios.debtServiceCoverage, 1.875);
});

test('calculates free cash flow and cash reconciliation', () => {
  const r = calculateFinancialAnalysis(sample);
  assert.equal(r.cashFlow.freeCashFlow, 800000);
  assert.equal(r.cashFlow.netCashMovement, 900000);
  assert.equal(r.cashFlow.cashReconciliationDifference, 0);
});

test('reports zero-denominator ratios as unavailable, not infinity', () => {
  const zero = structuredClone(sample);
  zero.balanceSheet.currentLiabilities = 0;
  zero.debtService.scheduledPrincipal = 0;
  zero.debtService.scheduledInterest = 0;
  const r = calculateFinancialAnalysis(zero);
  assert.equal(r.ratios.currentRatio, null);
  assert.equal(r.ratios.debtServiceCoverage, null);
  assert.match(r.availability.currentRatio, /Unavailable/);
});

test('rejects missing and invalid financial figures', () => {
  const missing = structuredClone(sample);
  delete missing.incomeStatement.revenue;
  assert.throws(() => calculateFinancialAnalysis(missing), /required/);
  const invalid = structuredClone(sample);
  invalid.balanceSheet.cash = -10;
  assert.throws(() => calculateFinancialAnalysis(invalid), /non-negative/);
  const notFinite = structuredClone(sample);
  notFinite.cashFlow.openingCash = Infinity;
  assert.throws(() => calculateFinancialAnalysis(notFinite), /finite/);
});

test('allows signed equity and cash flow values but preserves limitations', () => {
  const caseData = structuredClone(sample);
  caseData.balanceSheet.equity = -100000;
  caseData.cashFlow.netCashFromOperatingActivities = -200000;
  const r = calculateFinancialAnalysis(caseData);
  assert.equal(r.balanceSheet.equity, -100000);
  assert.equal(r.cashFlow.operatingCashFlow, -200000);
  assert.ok(r.limitations.some(x => x.includes('not the same as interest-bearing')));
});

test('exposes formula interpretation notes and methodology version', () => {
  const r = calculateFinancialAnalysis(sample);
  assert.equal(r.methodologyVersion, '0.6.0');
  assert.match(r.explanations.quickRatio, /excludes inventory/);
  assert.match(r.explanations.debtServiceCoverage, /principal plus interest/);
});

test('keeps zero-denominator profitability and coverage ratios unavailable', () => {
  const zero = structuredClone(sample);
  zero.incomeStatement.revenue = 0;
  zero.incomeStatement.interestExpense = 0;
  zero.balanceSheet.equity = 0;
  const r = calculateFinancialAnalysis(zero);
  assert.equal(r.ratios.grossProfitMargin, null);
  assert.equal(r.ratios.netProfitMargin, null);
  assert.equal(r.ratios.interestCoverage, null);
  assert.equal(r.ratios.returnOnEquity, null);
});
test('rejects null, blank and boolean values rather than coercing them to zero', () => {
  for (const missing of [null, '', '   ', false]) {
    const input = structuredClone(sample);
    input.incomeStatement.revenue = missing;
    assert.throws(() => calculateFinancialAnalysis(input), /required/);
  }
});

test('rejects array and object coercion rather than converting them to numbers', () => {
  for (const invalid of [[], [1], {}, { amount: 100 }]) {
    assert.throws(() => calculateFinancialAnalysis({ ...sample, incomeStatement: { ...sample.incomeStatement, revenue: invalid } }), /number or numeric text/);
  }
});

test('rejects finite statement inputs whose derived totals overflow', () => {
  const extreme = structuredClone(sample);
  extreme.balanceSheet.cash = 1e308;
  extreme.balanceSheet.tradeReceivables = 1e308;
  assert.throws(
    () => calculateFinancialAnalysis(extreme),
    /outside the supported numeric range/
  );
});

test('requires an explicit operating-expense D&A inclusion basis', () => {
  const input = structuredClone(sample);
  delete input.incomeStatement.operatingExpensesIncludeDepreciationAmortisation;
  assert.throws(() => calculateFinancialAnalysis(input), /must explicitly state/);
});

test('deducts D&A once when operating expenses exclude it', () => {
  const input = structuredClone(sample);
  input.incomeStatement.operatingExpensesIncludeDepreciationAmortisation = false;
  const r = calculateFinancialAnalysis(input);
  assert.equal(r.incomeStatement.ebit, 1700000);
  assert.equal(r.incomeStatement.ebitda, 2000000);
});

test('adds D&A back once when operating expenses already include it', () => {
  const input = structuredClone(sample);
  input.incomeStatement.operatingExpensesIncludeDepreciationAmortisation = true;
  const r = calculateFinancialAnalysis(input);
  assert.equal(r.incomeStatement.ebit, 2000000);
  assert.equal(r.incomeStatement.ebitda, 2300000);
});

test('requires aligned reporting context and explicit accounting basis', () => {
  assert.throws(() => calculateFinancialAnalysis({ ...sample, reportingContext: undefined }), /Reporting currency/);
  assert.throws(() => calculateFinancialAnalysis({ ...sample, reportingContext: { ...sample.reportingContext, balanceSheetAsOf: '2026-05-31' } }), /balance sheet date must equal/);
  assert.throws(() => calculateFinancialAnalysis({ ...sample, reportingContext: { ...sample.reportingContext, currency: 'KESX' } }), /three-letter/);
  assert.throws(() => calculateFinancialAnalysis({ ...sample, reportingContext: { ...sample.reportingContext, accountingBasis: 'unknown' } }), /Accounting basis/);
});

test('separately reports interest-bearing debt ratios rather than substituting total liabilities', () => {
  const r = calculateFinancialAnalysis(sample);
  assert.equal(r.debtService.interestBearingDebt, 2500000);
  assert.equal(r.ratios.interestBearingDebtToEquity, 2500000 / 3700000);
  assert.equal(r.ratios.interestBearingDebtToEBITDA, 2500000 / 2300000);
});

test('reconciles other operating, non-operating and exceptional income-statement items explicitly', () => {
  const r = reconcileIncomeStatementItems({
    revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,
    depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,
    otherOperatingIncome:100000,otherOperatingExpenses:50000,
    nonOperatingIncome:50000,nonOperatingExpenses:20000,
    exceptionalItems:-25000,exceptionalItemsClassification:'operating',
    interestExpense:200000,taxExpense:450000,
    reportedOperatingProfit:2025000,reportedProfitBeforeTax:1855000
  });
  assert.equal(r.calculated.operatingProfit,2025000);
  assert.equal(r.calculated.ebitda,2325000);
  assert.equal(r.calculated.profitBeforeTax,1855000);
  assert.equal(r.calculated.netProfit,1405000);
  assert.equal(r.reconciliationStatus,'matched_exactly');
  assert.equal(r.variance.operatingProfit,0);
  assert.equal(r.variance.profitBeforeTax,0);
});

test('classifies exceptional items explicitly and flags reported-subtotal variances for human review', () => {
  const input = {
    revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,
    depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,
    otherOperatingIncome:0,otherOperatingExpenses:0,nonOperatingIncome:0,nonOperatingExpenses:0,
    exceptionalItems:100000,exceptionalItemsClassification:'non_operating',
    interestExpense:200000,taxExpense:450000,
    reportedOperatingProfit:2000000,reportedProfitBeforeTax:1900000
  };
  const r = reconcileIncomeStatementItems(input);
  assert.equal(r.calculated.operatingProfit,2000000);
  assert.equal(r.calculated.profitBeforeTax,1900000);
  assert.equal(r.reconciliationStatus,'matched_exactly');
  assert.equal(reconcileIncomeStatementItems({...input,reportedProfitBeforeTax:1890000}).reconciliationStatus,'variance_requires_human_review');
});

test('income-statement reconciliation rejects missing line items and unclassified exceptional items', () => {
  const input = {
    revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,
    depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,
    otherOperatingIncome:0,otherOperatingExpenses:0,nonOperatingIncome:0,nonOperatingExpenses:0,
    exceptionalItems:0,exceptionalItemsClassification:'operating',
    interestExpense:200000,taxExpense:450000,reportedOperatingProfit:2000000,reportedProfitBeforeTax:1800000
  };
  assert.throws(()=>reconcileIncomeStatementItems({...input,otherOperatingIncome:undefined}),/required/);
  assert.throws(()=>reconcileIncomeStatementItems({...input,exceptionalItemsClassification:undefined}),/explicitly classified/);
  assert.throws(()=>reconcileIncomeStatementItems({...input,operatingExpensesIncludeDepreciationAmortisation:undefined}),/explicitly state/);
});

test('integrates explicit other and exceptional income-statement reconciliation into the financial analysis record', () => {
  const input = structuredClone(sample);
  input.incomeStatement.reconciliation = {
    revenue:10000000,costOfSales:6000000,operatingExpenses:2000000,
    depreciationAmortisation:300000,operatingExpensesIncludeDepreciationAmortisation:true,
    otherOperatingIncome:100000,otherOperatingExpenses:50000,
    nonOperatingIncome:50000,nonOperatingExpenses:20000,
    exceptionalItems:-25000,exceptionalItemsClassification:'operating',
    interestExpense:200000,taxExpense:450000,
    reportedOperatingProfit:2025000,reportedProfitBeforeTax:1855000
  };
  const result = calculateFinancialAnalysis(input);
  assert.equal(result.incomeStatement.reconciliation.reconciliationStatus, 'matched_exactly');
  assert.equal(result.incomeStatement.reconciliation.calculated.operatingProfit, 2025000);
  assert.equal(result.incomeStatement.reconciliation.calculated.profitBeforeTax, 1855000);
  assert.equal(result.incomeStatement.reconciliation.exceptionalItemsClassification, 'operating');
  const mismatch = structuredClone(input);
  mismatch.incomeStatement.reconciliation.reportedProfitBeforeTax = 1800000;
  assert.equal(calculateFinancialAnalysis(mismatch).incomeStatement.reconciliation.reconciliationStatus, 'variance_requires_human_review');
  assert.equal(calculateFinancialAnalysis(sample).incomeStatement.reconciliation, null);
});

test('labels closing-balance and average-balance return metrics separately', () => {
  const input = structuredClone(sample);
  input.balanceSheet.openingTotalAssets = 7000000;
  input.balanceSheet.openingEquity = 3400000;
  const r = calculateFinancialAnalysis(input);
  assert.equal(r.balanceSheet.averageTotalAssets,7500000);
  assert.equal(r.balanceSheet.averageEquity,3550000);
  assert.equal(r.ratios.returnOnAssets,1350000/8000000*100);
  assert.equal(r.ratios.returnOnEquity,1350000/3700000*100);
  assert.equal(r.ratios.returnOnAverageAssets,1350000/7500000*100);
  assert.equal(r.ratios.returnOnAverageEquity,1350000/3550000*100);
  assert.match(r.explanations.returnOnAssets,/closing total assets/);
  assert.match(r.explanations.returnOnAverageAssets,/average of opening and closing total assets/);
});

test('does not assume missing opening balances equal closing balances for average returns', () => {
  const r = calculateFinancialAnalysis(sample);
  assert.equal(r.ratios.returnOnAverageAssets,null);
  assert.equal(r.ratios.returnOnAverageEquity,null);
  assert.match(r.availability.returnOnAverageAssets,/opening total assets were not supplied/);
  assert.match(r.availability.returnOnAverageEquity,/opening equity was not supplied/);
  assert.throws(()=>calculateFinancialAnalysis({...sample,balanceSheet:{...sample.balanceSheet,openingTotalAssets:-1}}),/non-negative/);
});
