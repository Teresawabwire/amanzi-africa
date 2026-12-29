(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziCfadsReconciliation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.0.0';
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function finiteAmount(value, field, signed) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') throw new TypeError(field + ' is required.');
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n) || (!signed && n < 0)) throw new TypeError(field + ' must be a finite ' + (signed ? 'number' : 'non-negative amount') + '.');
    return n;
  }
  function validIsoDate(value, field) {
    const text = requiredText(value, field);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    if (!match) throw new TypeError(field + ' must be a valid ISO date (YYYY-MM-DD).');
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new TypeError(field + ' must be a valid calendar date.');
    }
    return text;
  }
  function finiteDerived(value, field) {
    if (!Number.isFinite(value)) throw new RangeError(field + ' is outside the supported numeric range.');
    return value;
  }
  function createCfadsReconciliation(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('CFADS reconciliation inputs must be an object.');
    const currency = requiredText(input.currency, 'Currency');
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter uppercase code.');
    const periodStart = validIsoDate(input.periodStart, 'Period start');
    const periodEnd = validIsoDate(input.periodEnd, 'Period end');
    if (periodStart > periodEnd) throw new TypeError('A valid, ordered reporting period is required.');
    const opening = finiteAmount(input.startingOperatingCashFlow, 'Starting operating cash flow', true);
    if (!Array.isArray(input.adjustments) || input.adjustments.length === 0) throw new TypeError('Provide explicit CFADS reconciliation adjustments; no standard bridge is assumed.');
    const ids = new Set();
    const adjustments = input.adjustments.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new TypeError('Adjustment ' + (index + 1) + ' must be an object.');
      const id = requiredText(item.id, 'Adjustment ' + (index + 1) + ' identifier');
      if (ids.has(id)) throw new TypeError('Duplicate CFADS adjustment identifier: ' + id);
      ids.add(id);
      const direction = item.direction;
      if (!['add','subtract'].includes(direction)) throw new TypeError('Adjustment direction must be add or subtract.');
      const amount = finiteAmount(item.amount, 'Adjustment ' + id + ' amount', false);
      const signedAmount = direction === 'add' ? amount : -amount;
      return Object.freeze({
        id,
        category: requiredText(item.category, 'Adjustment ' + id + ' category'),
        description: requiredText(item.description, 'Adjustment ' + id + ' description'),
        amount,
        direction,
        signedAmount,
        rationale: requiredText(item.rationale, 'Adjustment ' + id + ' rationale'),
        sourceReference: requiredText(item.sourceReference, 'Adjustment ' + id + ' source reference'),
        verificationStatus: (() => {
          const status = item.verificationStatus === undefined ? 'unverified' : item.verificationStatus;
          if (!['unverified','management_declared','analyst_estimated','independently_verified'].includes(status)) {
            throw new TypeError('Adjustment ' + id + ' has an unsupported verification status.');
          }
          return status;
        })()
      });
    });
    const totalAdjustments = finiteDerived(adjustments.reduce((sum, item) => sum + item.signedAmount, 0), 'Total CFADS adjustments');
    const cashAvailableForDebtService = finiteDerived(opening + totalAdjustments, 'Cash available for debt service');
    return Object.freeze({
      methodologyVersion: VERSION,
      currency,
      periodStart,
      periodEnd,
      startingOperatingCashFlow: opening,
      adjustments: Object.freeze(adjustments),
      totalAdjustments,
      cashAvailableForDebtService,
      reconciliationStatus: 'calculated_subject_to_source_verification',
      limitations: Object.freeze([
        'The bridge is specific to the supplied lender or analyst CFADS definition; no universal CFADS formula is imposed.',
        'Every adjustment must be justified, period-matched and checked for double counting.',
        'Tax, working-capital movements, capital expenditure, non-recurring items and other adjustments are not inferred or silently added.',
        'Source verification status is preserved; a calculated bridge does not independently verify its inputs.',
        'The result is not a credit decision or a debt-service affordability conclusion.'
      ])
    });
  }
  return Object.freeze({VERSION, createCfadsReconciliation});
});
