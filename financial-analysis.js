(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFinancialAnalysis = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.2.0';
  function amount(value, field, allowNegative) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required; missing values are not assumed to be zero.');
    }
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n) || (!allowNegative && n < 0)) {
      throw new TypeError(field + ' must be a finite ' + (allowNegative ? 'number' : 'non-negative number') + '.');
    }
    return n;
  }
  function assertFiniteDerivedValues(value, path) {
    if (typeof value === 'number' && !Number.isFinite(value)) throw new RangeError(path + ' is outside the supported numeric range.');
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) assertFiniteDerivedValues(child, path ? path + '.' + key : key);
    }
  }
  function ratio(numerator, denominator) { return denominator === 0 ? null : numerator / denominator; }
  function percent(value) { return value === null ? null : value * 100; }
  function calculateFinancialAnalysis(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Financial statement inputs are required.');
    const i = input.incomeStatement || {}, b = input.balanceSheet || {}, c = input.cashFlow || {}, d = input.debtService || {};
    const revenue = amount(i.revenue, 'Revenue');
    const costOfSales = amount(i.costOfSales, 'Cost of sales');
    const operatingExpenses = amount(i.operatingExpenses, 'Operating expenses');
    const depreciationAmortisation = amount(i.depreciationAmortisation, 'Depreciation and amortisation');
    if (typeof i.operatingExpensesIncludeDepreciationAmortisation !== 'boolean') {
      throw new TypeError('Operating expenses basis must explicitly state whether it includes depreciation and amortisation.');
    }
    const interestExpense = amount(i.interestExpense, 'Interest expense');
    const taxExpense = amount(i.taxExpense, 'Tax expense', true);
    const cash = amount(b.cash, 'Cash and cash equivalents');
    const receivables = amount(b.tradeReceivables, 'Trade receivables');
    const inventory = amount(b.inventory, 'Inventory');
    const otherCurrentAssets = amount(b.otherCurrentAssets, 'Other current assets');
    const nonCurrentAssets = amount(b.nonCurrentAssets, 'Non-current assets');
    const currentLiabilities = amount(b.currentLiabilities, 'Current liabilities');
    const nonCurrentLiabilities = amount(b.nonCurrentLiabilities, 'Non-current liabilities');
    const equity = amount(b.equity, 'Equity', true);
    const operatingCashFlow = amount(c.netCashFromOperatingActivities, 'Net cash from operating activities', true);
    const capitalExpenditure = amount(c.capitalExpenditure, 'Capital expenditure');
    const investingCashFlow = amount(c.netCashFromInvestingActivities, 'Net cash from investing activities', true);
    const financingCashFlow = amount(c.netCashFromFinancingActivities, 'Net cash from financing activities', true);
    const openingCash = amount(c.openingCash, 'Opening cash');
    const closingCash = amount(c.closingCash, 'Closing cash');
    const cfads = amount(d.cashAvailableForDebtService, 'Cash available for debt service', true);
    const principal = amount(d.scheduledPrincipal, 'Scheduled principal');
    const scheduledInterest = amount(d.scheduledInterest, 'Scheduled interest');

    const grossProfit = revenue - costOfSales;
    // If operating expenses already include D&A, EBIT is gross profit less that
    // total. Otherwise D&A is deducted separately before the EBITDA add-back.
    const ebit = grossProfit - operatingExpenses - (i.operatingExpensesIncludeDepreciationAmortisation ? 0 : depreciationAmortisation);
    const ebitda = ebit + depreciationAmortisation;
    const profitBeforeTax = ebit - interestExpense;
    const netProfit = profitBeforeTax - taxExpense;
    const currentAssets = cash + receivables + inventory + otherCurrentAssets;
    const totalAssets = currentAssets + nonCurrentAssets;
    const totalLiabilities = currentLiabilities + nonCurrentLiabilities;
    const netWorkingCapital = currentAssets - currentLiabilities;
    const balanceSheetReconciliationDifference = totalAssets - (totalLiabilities + equity);
    const quickAssets = cash + receivables;
    const totalDebtService = principal + scheduledInterest;
    const netCashMovement = operatingCashFlow + investingCashFlow + financingCashFlow;
    const cashReconciliationDifference = (closingCash - openingCash) - netCashMovement;
    const ratios = {
      grossProfitMargin: percent(ratio(grossProfit, revenue)),
      operatingProfitMargin: percent(ratio(ebit, revenue)),
      EBITDA_margin: percent(ratio(ebitda, revenue)),
      netProfitMargin: percent(ratio(netProfit, revenue)),
      currentRatio: ratio(currentAssets, currentLiabilities),
      quickRatio: ratio(quickAssets, currentLiabilities),
      totalLiabilitiesToEquity: ratio(totalLiabilities, equity),
      totalLiabilitiesToAssets: percent(ratio(totalLiabilities, totalAssets)),
      interestCoverage: ratio(ebit, interestExpense),
      returnOnAssets: percent(ratio(netProfit, totalAssets)),
      returnOnEquity: percent(ratio(netProfit, equity)),
      debtServiceCoverage: ratio(cfads, totalDebtService)
    };
    const explanations = {
      grossProfitMargin: 'Gross profit as a percentage of revenue; indicates the amount remaining after direct cost of sales.',
      operatingProfitMargin: 'Operating profit as a percentage of revenue before interest and tax, using the explicitly declared D&A inclusion basis.',
      EBITDA_margin: 'EBITDA as a percentage of revenue; calculated as EBIT plus depreciation and amortisation exactly once.',
      netProfitMargin: 'Net profit after the supplied interest and tax expenses as a percentage of revenue.',
      currentRatio: 'Current assets divided by current liabilities; assess asset quality and timing, not just the headline ratio.',
      quickRatio: 'Cash plus trade receivables divided by current liabilities; excludes inventory and other current assets.',
      totalLiabilitiesToEquity: 'Total liabilities divided by reported equity; negative or near-zero equity makes this ratio difficult to interpret.',
      totalLiabilitiesToAssets: 'Total liabilities as a percentage of total assets; this is a broad solvency measure, not interest-bearing debt alone.',
      interestCoverage: 'EBIT divided by interest expense; a zero interest expense makes the ratio unavailable.',
      returnOnAssets: 'Net profit divided by closing total assets; use average assets for a period-average return measure.',
      returnOnEquity: 'Net profit divided by closing equity; use average equity and consider negative equity before interpretation.',
      debtServiceCoverage: 'Cash available for debt service divided by scheduled principal plus interest for the same period.'
    };
    const availability = Object.fromEntries(Object.entries(ratios).map(([key, value]) => [
      key, value === null ? 'Unavailable: denominator is zero; obtain the missing denominator or assess qualitatively.' : 'Calculated; interpretation requires period, sector, accounting policy and verified source data.'
    ]));
    const result = Object.freeze({
      methodologyVersion: VERSION,
      incomeStatement: Object.freeze({
        revenue, costOfSales, grossProfit, operatingExpenses,
        operatingExpensesIncludeDepreciationAmortisation: i.operatingExpensesIncludeDepreciationAmortisation,
        depreciationAmortisation, ebit, ebitda, interestExpense, profitBeforeTax, taxExpense, netProfit
      }),
      balanceSheet: Object.freeze({ currentAssets, quickAssets, nonCurrentAssets, totalAssets, currentLiabilities, nonCurrentLiabilities, totalLiabilities, equity, netWorkingCapital, balanceSheetReconciliationDifference }),
      cashFlow: Object.freeze({ operatingCashFlow, capitalExpenditure, freeCashFlow: operatingCashFlow - capitalExpenditure, investingCashFlow, financingCashFlow, netCashMovement, openingCash, closingCash, cashReconciliationDifference }),
      debtService: Object.freeze({ cashAvailableForDebtService: cfads, scheduledPrincipal: principal, scheduledInterest, totalDebtService }),
      ratios: Object.freeze(ratios), explanations: Object.freeze(explanations), availability: Object.freeze(availability),
      limitations: Object.freeze([
        'Operating expenses must explicitly identify whether depreciation and amortisation are already included; the engine will not infer this basis.',
        'Other operating income/expenses, non-operating items and exceptional items are not separately modelled in this version and must be reconciled and disclosed before interpretation.',
        'All figures must relate to the same reporting period and consistent currency and accounting basis.',
        'Ratios are descriptive calculations, not credit decisions or universal pass/fail thresholds.',
        'Return on assets and return on equity use closing balances; average balances are preferable for period returns.',
        'Total liabilities are not the same as interest-bearing borrowings.',
        'Cash available for debt service must be independently defined and reconciled; do not assume it equals EBITDA or operating cash flow.',
        'Cash reconciliation differences require investigation of non-cash movements, foreign exchange, acquisitions, disposals and classification.'
      ])
    });
    assertFiniteDerivedValues(result, 'Financial analysis output');
    return result;
  }
  return Object.freeze({ calculateFinancialAnalysis, methodologyVersion: VERSION });
});
