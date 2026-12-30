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
    if (!input || typeof input !== 'object') throw new TypeError('Financial inputs are required.');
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
    const fiveDayInventoryRelease = cogs / DAYS_PER_YEAR * 5;
    const fiveDayReceivablesRelease = sales / DAYS_PER_YEAR * 5;
    const fiveDayPayablesPreservation = purchases / DAYS_PER_YEAR * 5;
    finiteResult(fiveDayInventoryRelease, 'Five-day inventory release');
    finiteResult(fiveDayReceivablesRelease, 'Five-day receivables release');
    finiteResult(fiveDayPayablesPreservation, 'Five-day payables preservation');
    return Object.freeze({
      inventoryDays, receivableDays, payableDays, cashConversionCycle,
      netOperatingWorkingCapital,
      fiveDayInventoryRelease,
      fiveDayReceivablesRelease,
      fiveDayPayablesPreservation,
      methodology: Object.freeze({
        version: '1.0.0',
        daysPerYear: DAYS_PER_YEAR,
        formulas: Object.freeze({
          inventoryDays: 'averageInventory / annualCostOfSales * 365',
          receivableDays: 'averageTradeReceivables / annualCreditSales * 365',
          payableDays: 'averageTradePayables / annualCreditPurchases * 365',
          cashConversionCycle: 'inventoryDays + receivableDays - payableDays',
          netOperatingWorkingCapital: 'averageInventory + averageTradeReceivables - averageTradePayables'
        })
      })
    });
  }
  return Object.freeze({ calculateWorkingCapitalCycle, DAYS_PER_YEAR });
});
