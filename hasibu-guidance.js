(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziHasibuGuidance = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function finite(value, field, allowNegative) {
    if (value === null || value === undefined || (typeof value === 'string' && !value.trim()) || typeof value === 'boolean') {
      throw new TypeError(field + ' is required.');
    }
    const number = Number(value);
    if (!Number.isFinite(number) || (!allowNegative && number < 0)) throw new TypeError(field + ' must be a finite ' + (allowNegative ? 'number' : 'non-negative number') + '.');
    return number;
  }

  function buildGuidance(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Guidance inputs are required.');
    const purpose = requiredText(input.purpose, 'Financing purpose');
    const ccc = finite(input.ccc, 'Cash conversion cycle', true);
    finite(input.inventoryDays, 'Inventory days', false);
    finite(input.receivableDays, 'Receivable days', false);
    finite(input.payableDays, 'Payable days', false);

    const key = purpose.toLowerCase();
    let facility = 'Working-capital structure matched to the documented cash-flow gap';
    if (key.includes('order') || key.includes('contract')) {
      facility = 'Order or contract finance linked to a verified buyer obligation';
    } else if (key.includes('equipment') || key.includes('machinery')) {
      facility = 'Asset finance for productive equipment';
    } else if (key.includes('receivable') || key.includes('invoice')) {
      facility = 'Receivables-backed working capital against eligible, verified invoices';
    } else if (key.includes('seasonal') || key.includes('production')) {
      facility = 'Seasonal production or working-capital structure aligned to the production cycle';
    } else if (key.includes('stock') || key.includes('inventory') || key.includes('supplier')) {
      facility = 'Working-capital structure linked to documented stock procurement and sales';
    }

    const tenor = key.includes('equipment') || key.includes('machinery')
      ? 'No tenor is prescribed by this diagnostic. A financier should assess useful asset life, cash generation, repayment capacity and downside scenarios before setting terms.'
      : 'No tenor is prescribed by this diagnostic. A financier should align any proposed tenor with verified transaction milestones, the cash-conversion cycle, identified repayment inflows and downside scenarios.';

    const interpretation = ccc < 0
      ? 'The calculated cycle is negative on the supplied annual averages. Confirm that supplier terms are reliable, agreed and sustainable, and check seasonal cash requirements.'
      : ccc === 0
        ? 'The calculated cycle is around zero on the supplied annual averages. Check monthly timing, seasonal peaks and any non-trade balances excluded from the calculation.'
        : 'The business funds a positive cash-conversion gap on the supplied annual averages. Review the underlying stock, collection and supplier-payment drivers, together with seasonal cash requirements.';

    const practices = Object.freeze([
      'Review debtor ageing, buyer terms, invoice accuracy, delivery evidence, disputes and collection follow-up. The five-day cash-release figure is an illustration, not a performance target.',
      'Review stock movement, production lead times, purchasing frequency, spoilage or obsolescence and demand planning. The five-day cash-release figure is an illustration, not a performance target.',
      'Discuss supplier payment terms in writing and keep payments within agreed terms. Do not extend payable days by paying late; the five-day figure is an illustration only.',
      'Maintain a rolling cash-flow forecast and reconcile it to actual receipts, payments, stock and existing debt obligations.',
      'Match any proposed facility drawdown to a documented use and an identifiable repayment source; stress-test timing and amount before a financier considers terms.'
    ]);

    return Object.freeze({ facility, tenor, interpretation, practices });
  }

  return Object.freeze({ buildGuidance });
});
