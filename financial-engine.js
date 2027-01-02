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
  function finiteResult(value, field) {
    if (!Number.isFinite(value)) throw new RangeError(field + ' is outside the supported numeric range.');
    return value;
  }
  function calculateWorkingCapitalCycle(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Financial inputs are required.');
    const cogs = finiteNonNegative(input.cogs, 'Cost of sales');
    const sales = finiteNonNegative(input.sales, 'Credit sales');
    const purchases = finiteNonNegative(input.purchases, 'Credit purchases');
    const inventory = finiteNonNegative(input.inventory, 'Average inventory');
    const receivables = finiteNonNegative(input.receivables, 'Average receivables');
    const payables = finiteNonNegative(input.payables, 'Average payables');
    if (cogs === 0 || sales === 0 || purchases === 0) {
      throw new RangeError('Cost of sales, credit sales and credit purchases must be greater than zero.');
    }
    const inventoryDays = inventory / cogs * DAYS_PER_YEAR;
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
    const fiveDayInventoryThroughputEquivalent = cogs / DAYS_PER_YEAR * 5;
    const fiveDayReceivablesThroughputEquivalent = sales / DAYS_PER_YEAR * 5;
    const fiveDayPayablesThroughputEquivalent = purchases / DAYS_PER_YEAR * 5;
    finiteResult(fiveDayInventoryThroughputEquivalent, 'Five-day inventory throughput equivalent');
    finiteResult(fiveDayReceivablesThroughputEquivalent, 'Five-day receivables throughput equivalent');
    finiteResult(fiveDayPayablesThroughputEquivalent, 'Five-day payables throughput equivalent');
    return Object.freeze({
      inventoryDays, receivableDays, payableDays, cashConversionCycle,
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
          fiveDayInventoryThroughputEquivalent: 'annualCostOfSales / 365 * 5',
          fiveDayReceivablesThroughputEquivalent: 'annualCreditSales / 365 * 5',
          fiveDayPayablesThroughputEquivalent: 'annualCreditPurchases / 365 * 5'
        }),
        limitations: Object.freeze([
          'Annual flow inputs and average balance inputs must cover the same reporting period and currency; this function does not verify that alignment.',
          'A five-day throughput equivalent is an arithmetic run-rate illustration, not a forecast, cash release, realised saving or financing amount.',
          'Inventory throughput does not establish saleability or cash conversion; receivables throughput does not establish collectability; payables throughput does not establish agreed supplier credit.',
          'Use average balances for these turnover-day formulas. A closing balance substituted for an average balance changes the measure and must be clearly identified outside this calculation.'
        ])
      })
    });
  }
  return Object.freeze({ calculateWorkingCapitalCycle, DAYS_PER_YEAR });
});
