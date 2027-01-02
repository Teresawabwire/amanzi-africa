(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFinancialAnalysis = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.6.0';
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
  function isoDate(value, field) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError(field + ' must be an ISO date (YYYY-MM-DD).');
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(0); date.setUTCHours(0,0,0,0); date.setUTCFullYear(year,month-1,day);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month-1 || date.getUTCDate() !== day) throw new TypeError(field + ' must be a valid calendar date.');
    return value;
  }
  function percent(value) { return value === null ? null : value * 100; }

  function reconcileIncomeStatementItems(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Income-statement reconciliation inputs are required.');
    const revenue = amount(input.revenue, 'Revenue');
    const costOfSales = amount(input.costOfSales, 'Cost of sales');
    const operatingExpenses = amount(input.operatingExpenses, 'Operating expenses');
    const depreciationAmortisation = amount(input.depreciationAmortisation, 'Depreciation and amortisation');
    if (typeof input.operatingExpensesIncludeDepreciationAmortisation !== 'boolean') {
      throw new TypeError('Operating expenses basis must explicitly state whether it includes depreciation and amortisation.');
    }
    const otherOperatingIncome = amount(input.otherOperatingIncome, 'Other operating income');
    const otherOperatingExpenses = amount(input.otherOperatingExpenses, 'Other operating expenses');
    const nonOperatingIncome = amount(input.nonOperatingIncome, 'Non-operating income');
    const nonOperatingExpenses = amount(input.nonOperatingExpenses, 'Non-operating expenses');
    const exceptionalItems = amount(input.exceptionalItems, 'Exceptional items', true);
    const exceptionalItemsClassification = input.exceptionalItemsClassification;
    if (!['operating','non_operating'].includes(exceptionalItemsClassification)) {
      throw new TypeError('Exceptional items must be explicitly classified as operating or non-operating.');
    }
    const interestExpense = amount(input.interestExpense, 'Interest expense');
    const taxExpense = amount(input.taxExpense, 'Tax expense', true);
    const reportedOperatingProfit = amount(input.reportedOperatingProfit, 'Reported operating profit', true);
    const reportedProfitBeforeTax = amount(input.reportedProfitBeforeTax, 'Reported profit before tax', true);
    const grossProfit = revenue - costOfSales;
    const operatingProfitBeforeExceptional = grossProfit - operatingExpenses -
      (input.operatingExpensesIncludeDepreciationAmortisation ? 0 : depreciationAmortisation) +
      otherOperatingIncome - otherOperatingExpenses;
    const operatingProfit = operatingProfitBeforeExceptional +
      (exceptionalItemsClassification === 'operating' ? exceptionalItems : 0);
    const ebitda = operatingProfit + depreciationAmortisation;
    const profitBeforeTax = operatingProfit + nonOperatingIncome - nonOperatingExpenses -
      interestExpense + (exceptionalItemsClassification === 'non_operating' ? exceptionalItems : 0);
    const netProfit = profitBeforeTax - taxExpense;
    const operatingProfitVariance = operatingProfit - reportedOperatingProfit;
    const profitBeforeTaxVariance = profitBeforeTax - reportedProfitBeforeTax;
    for (const [field, value] of Object.entries({grossProfit, operatingProfit, ebitda, profitBeforeTax, netProfit, operatingProfitVariance, profitBeforeTaxVariance})) {
      if (!Number.isFinite(value)) throw new RangeError(field + ' is outside the supported numeric range.');
    }
    return Object.freeze({
      methodologyVersion: VERSION,
      signConvention: 'income_and_expense_inputs_are_non_negative; exceptional_items_are_signed_positive_for_income_and_negative_for_expense',
      exceptionalItemsClassification,
      operatingExpensesIncludeDepreciationAmortisation: input.operatingExpensesIncludeDepreciationAmortisation,
      calculated: Object.freeze({grossProfit, operatingProfit, ebitda, profitBeforeTax, netProfit}),
      reported: Object.freeze({operatingProfit: reportedOperatingProfit, profitBeforeTax: reportedProfitBeforeTax}),
      variance: Object.freeze({operatingProfit: operatingProfitVariance, profitBeforeTax: profitBeforeTaxVariance}),
      reconciliationStatus: operatingProfitVariance === 0 && profitBeforeTaxVariance === 0 ? 'matched_exactly' : 'variance_requires_human_review',
      limitations: Object.freeze([
        'Exceptional items must be explicitly classified; the function does not infer whether they are operating or non-operating.',
        'The reported subtotal comparison is exact arithmetic only; any non-zero variance requires human reconciliation and is not automatically accepted.',
        'This helper does not authenticate source statements or establish accounting-policy compliance.'
      ])
    });
  }
  function calculateFinancialAnalysis(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Financial statement inputs are required.');
    const context = input.reportingContext || {};
    const reportingCurrency = context.currency;
    if (typeof reportingCurrency !== 'string' || !/^[A-Z]{3}$/.test(reportingCurrency)) throw new TypeError('Reporting currency must be a three-letter uppercase code.');
    const periodStart = isoDate(context.periodStart, 'Reporting period start');
    const periodEnd = isoDate(context.periodEnd, 'Reporting period end');
    const balanceSheetAsOf = isoDate(context.balanceSheetAsOf, 'Balance sheet as-of date');
    if (periodStart > periodEnd || balanceSheetAsOf !== periodEnd) throw new TypeError('Income statement and cash flow period must be ordered and the balance sheet date must equal the reporting period end.');
    const accountingBasis = context.accountingBasis;
    if (!['accrual','cash','mixed'].includes(accountingBasis)) throw new TypeError('Accounting basis must be explicitly declared as accrual, cash or mixed.');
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
    const openingTotalAssets = b.openingTotalAssets === undefined || b.openingTotalAssets === null ? null : amount(b.openingTotalAssets, 'Opening total assets');
    const openingEquity = b.openingEquity === undefined || b.openingEquity === null ? null : amount(b.openingEquity, 'Opening equity', true);
    const operatingCashFlow = amount(c.netCashFromOperatingActivities, 'Net cash from operating activities', true);
    const capitalExpenditure = amount(c.capitalExpenditure, 'Capital expenditure');
    const investingCashFlow = amount(c.netCashFromInvestingActivities, 'Net cash from investing activities', true);
    const financingCashFlow = amount(c.netCashFromFinancingActivities, 'Net cash from financing activities', true);
    const openingCash = amount(c.openingCash, 'Opening cash');
    const closingCash = amount(c.closingCash, 'Closing cash');
    const cfads = amount(d.cashAvailableForDebtService, 'Cash available for debt service', true);
    const principal = amount(d.scheduledPrincipal, 'Scheduled principal');
    const scheduledInterest = amount(d.scheduledInterest, 'Scheduled interest');
    const interestBearingDebt = amount(d.interestBearingDebt, 'Interest-bearing debt');

    const incomeStatementReconciliation = i.reconciliation === undefined || i.reconciliation === null
      ? null
      : reconcileIncomeStatementItems(i.reconciliation);
    const grossProfit = revenue - costOfSales;
    // If operating expenses already include D&A, EBIT is gross profit less that
    // total. Otherwise D&A is deducted separately before the EBITDA add-back.
    const ebit = grossProfit - operatingExpenses - (i.operatingExpensesIncludeDepreciationAmortisation ? 0 : depreciationAmortisation);
    const ebitda = ebit + depreciationAmortisation;
    const profitBeforeTax = ebit - interestExpense;
    const netProfit = profitBeforeTax - taxExpense;
    const currentAssets = cash + receivables + inventory + otherCurrentAssets;
    const totalAssets = currentAssets + nonCurrentAssets;
    const averageTotalAssets = openingTotalAssets === null ? null : (openingTotalAssets + totalAssets) / 2;
    const averageEquity = openingEquity === null ? null : (openingEquity + equity) / 2;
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
      returnOnAverageAssets: averageTotalAssets === null ? null : percent(ratio(netProfit, averageTotalAssets)),
      returnOnAverageEquity: averageEquity === null ? null : percent(ratio(netProfit, averageEquity)),
      debtServiceCoverage: ratio(cfads, totalDebtService),
      interestBearingDebtToEquity: ratio(interestBearingDebt, equity),
      interestBearingDebtToEBITDA: ratio(interestBearingDebt, ebitda)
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
      returnOnEquity: 'Net profit divided by closing equity; this is a closing-balance return measure.',
      returnOnAverageAssets: 'Net profit divided by the average of opening and closing total assets; unavailable unless opening total assets are supplied.',
      returnOnAverageEquity: 'Net profit divided by the average of opening and closing equity; unavailable unless opening equity is supplied and negative/near-zero average equity is considered.',
      debtServiceCoverage: 'Cash available for debt service divided by scheduled principal plus interest for the same period.',
      interestBearingDebtToEquity: 'Interest-bearing debt divided by reported equity; negative or near-zero equity makes the ratio difficult to interpret.',
      interestBearingDebtToEBITDA: 'Interest-bearing debt divided by EBITDA; EBITDA must be positive and period-matched, and the ratio is descriptive only.'
    };
    const availability = Object.fromEntries(Object.entries(ratios).map(([key, value]) => [
      key, value === null ? (key === 'returnOnAverageAssets' && openingTotalAssets === null ? 'Unavailable: opening total assets were not supplied; do not substitute closing assets.' : key === 'returnOnAverageEquity' && openingEquity === null ? 'Unavailable: opening equity was not supplied; do not substitute closing equity.' : 'Unavailable: denominator is zero; obtain the missing denominator or assess qualitatively.') : 'Calculated; interpretation requires period, sector, accounting policy and verified source data.'
    ]));
    const result = Object.freeze({
      methodologyVersion: VERSION,
      reportingContext: Object.freeze({currency:reportingCurrency,periodStart,periodEnd,balanceSheetAsOf,accountingBasis}),
      incomeStatement: Object.freeze({
        revenue, costOfSales, grossProfit, operatingExpenses,
        operatingExpensesIncludeDepreciationAmortisation: i.operatingExpensesIncludeDepreciationAmortisation,
        depreciationAmortisation, ebit, ebitda, interestExpense, profitBeforeTax, taxExpense, netProfit,
        reconciliation: incomeStatementReconciliation
      }),
      balanceSheet: Object.freeze({ currentAssets, quickAssets, nonCurrentAssets, totalAssets, openingTotalAssets, averageTotalAssets, currentLiabilities, nonCurrentLiabilities, totalLiabilities, equity, openingEquity, averageEquity, netWorkingCapital, balanceSheetReconciliationDifference }),
      cashFlow: Object.freeze({ operatingCashFlow, capitalExpenditure, freeCashFlow: operatingCashFlow - capitalExpenditure, investingCashFlow, financingCashFlow, netCashMovement, openingCash, closingCash, cashReconciliationDifference }),
      debtService: Object.freeze({ cashAvailableForDebtService: cfads, scheduledPrincipal: principal, scheduledInterest, totalDebtService, interestBearingDebt }),
      ratios: Object.freeze(ratios), explanations: Object.freeze(explanations), availability: Object.freeze(availability),
      limitations: Object.freeze([
        'Operating expenses must explicitly identify whether depreciation and amortisation are already included; the engine will not infer this basis.',
        'Reporting currency, income-statement/cash-flow period, balance-sheet as-of date and accounting basis must be declared; this function checks metadata alignment but does not verify underlying source records.',
        'Interest-bearing debt is separately supplied and must not be substituted with total liabilities; debt/equity and debt/EBITDA are descriptive only.',
        'Other operating income/expenses, non-operating items and exceptional items are included only when an explicit incomeStatement.reconciliation object is supplied; otherwise they remain outside the core subtotals and must be reconciled and disclosed before interpretation.',
        'An attached income-statement reconciliation is a separate arithmetic cross-check. A variance requires human review and does not automatically replace the core statement values or authenticate the source statement.',
        'All figures must relate to the same reporting period and consistent currency and accounting basis.',
        'Ratios are descriptive calculations, not credit decisions or universal pass/fail thresholds.',
        'Return on assets and return on equity use closing balances. Average-balance return metrics are separately calculated only when opening assets/equity are supplied; missing opening balances are not assumed to equal closing balances.',
        'Total liabilities are not the same as interest-bearing borrowings.',
        'Cash available for debt service must be independently defined and reconciled; do not assume it equals EBITDA or operating cash flow.',
        'Cash reconciliation differences require investigation of non-cash movements, foreign exchange, acquisitions, disposals and classification.'
      ])
    });
    assertFiniteDerivedValues(result, 'Financial analysis output');
    return result;
  }
  return Object.freeze({ calculateFinancialAnalysis, reconcileIncomeStatementItems, methodologyVersion: VERSION });
});
