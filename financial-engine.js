(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFinancialEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DAYS_PER_YEAR = 365;
  function finiteNonNegative(value, field) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required; missing values are not assumed to be zero.');
    }
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) throw new TypeError(field + ' must be a finite, non-negative number.');
    return n;
  }
  function validIsoDate(value, field) {\n    if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) throw new TypeError(field + ' must be an ISO date (YYYY-MM-DD).');\n    const [year, month, day] = value.split('-').map(Number);\n    const date = new Date(0); date.setUTCHours(0, 0, 0, 0); date.setUTCFullYear(year, month - 1, day);\n    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new TypeError(field + ' must be a valid calendar date.');\n    return value;\n  }\n  function finiteResult(value, field) {
    if (!Number.isFinite(value)) throw new RangeError(field + ' is outside the supported numeric range.');
    return value;
  }
  function calculateWorkingCapitalCycle(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Financial inputs are required.');
    const periodStart = validIsoDate(input.periodStart, 'Reporting period start');\n    const periodEnd = validIsoDate(input.periodEnd, 'Reporting period end');\n    const periodDays = (Date.parse(periodEnd + 'T00:00:00Z') - Date.parse(periodStart + 'T00:00:00Z')) / 86400000 + 1;\n    if (periodStart > periodEnd || periodDays < 360 || periodDays > 366) throw new RangeError('A consistent annual reporting period of 360 to 366 days is required.');\n    const cogs = finiteNonNegative(input.cogs, 'Cost of sales');
    const sales = finiteNonNegative(input.sales, 'Credit sales');
    const purchases = finiteNonNegative(input.purchases, 'Credit purchases');
    const inventory = finiteNonNegative(input.inventory, 'Average inventory');
    const receivables = finiteNonNegative(input.receivables, 'Average receivables');
    const payables = finiteNonNegative(input.payables, 'Average payables');
    if (cogs === 0 || sales === 0 || purchases === 0) {
      throw new RangeError('Cost of sales, credit sales and credit purchases must be greater than zero.');
    }
    const inventoryDays = inventory / cogs * periodDays;
    const receivableDays = receivables / sales * DAYS_PER_YEAR;
    const payableDays = payables / purchases * DAYS_PER_YEAR;
    const cashConversionCycle = inventoryDays + receivableDays - payableDays;
    const netOperatingWorkingCapital = inventory + receivables - payables;
    finiteResult(inventoryDays, 'Inventory days');
    finiteResult(receivableDays, 'Receivable days');
    finiteResult(payableDays, 'Payable days');
    finiteResult(cashConversionCycle, 'Cash conversion cycle');
    finiteResult(netOperatingWorkingCapital, 'Net operating working capital');
    // These are five-day run-rate throughput equivalents, not realised cash releases.
    // Actual cash impact depends on operational changes, timing, collectability,
    // inventory conversion, supplier agreements and whether the change is sustained.
    const fiveDayInventoryThroughputEquivalent = cogs / periodDays * 5;
    const fiveDayReceivablesThroughputEquivalent = sales / periodDays * 5;
    const fiveDayPayablesThroughputEquivalent = purchases / periodDays * 5;
    finiteResult(fiveDayInventoryThroughputEquivalent, 'Five-day inventory throughput equivalent');
    finiteResult(fiveDayReceivablesThroughputEquivalent, 'Five-day receivables throughput equivalent');
    finiteResult(fiveDayPayablesThroughputEquivalent, 'Five-day payables throughput equivalent');
    return Object.freeze({
      periodStart, periodEnd, periodDays,\n      inventoryDays, receivableDays, payableDays, cashConversionCycle,
      netOperatingWorkingCapital,
      fiveDayInventoryThroughputEquivalent,
      fiveDayReceivablesThroughputEquivalent,
      fiveDayPayablesThroughputEquivalent,
      methodology: Object.freeze({
        version: '1.0.1',
        daysPerYear: DAYS_PER_YEAR,
        balanceBasis: 'average balances',
        flowBasis: 'annual flows',
        formulas: Object.freeze({
          inventoryDays: 'averageInventory / annualCostOfSales * 365',
          receivableDays: 'averageTradeReceivables / annualCreditSales * 365',
          payableDays: 'averageTradePayables / annualCreditPurchases * 365',
          cashConversionCycle: 'inventoryDays + receivableDays - payableDays',
          netOperatingWorkingCapital: 'averageInventory + averageTradeReceivables - averageTradePayables',
          fiveDayInventoryThroughputEquivalent: 'annualCostOfSales / periodDays * 5',
          fiveDayReceivablesThroughputEquivalent: 'annualCreditSales / periodDays * 5',
          fiveDayPayablesThroughputEquivalent: 'annualCreditPurchases / periodDays * 5'
        }),
        limitations: Object.freeze([
          'Annual flow inputs and average balance inputs are assumed to cover the declared 360–366-day reporting period; the function validates dates but cannot independently verify the source periods or currency.',
          'A five-day throughput equivalent is an arithmetic run-rate illustration, not a forecast, cash release, realised saving or financing amount.',
          'Inventory throughput does not establish saleability or cash conversion; receivables throughput does not establish collectability; payables throughput does not establish agreed supplier credit.',
          'Use average balances for these turnover-day formulas. A closing balance substituted for an average balance changes the measure and must be clearly identified outside this calculation.'
        ])
      })
    });
  }
  return Object.freeze({ calculateWorkingCapitalCycle, DAYS_PER_YEAR });
});
