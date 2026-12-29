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
    if (value === undefined || value === null || value === '' || typeof value === 'boolean') throw new TypeError(field + ' is required.');
    const n = Number(value);
    if (!Number.isFinite(n) || (!signed && n < 0)) throw new TypeError(field + ' must be a finite ' + (signed ? 'number' : 'non-negative amount') + '.');
    return n;
  }
  function createCfadsReconciliation(input) {
    if (!input || typeof input !== 'object') throw new TypeError('CFADS reconciliation inputs are required.');
    const currency = requiredText(input.currency, 'Currency');
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter uppercase code.');
    const periodStart = requiredText(input.periodStart, 'Period start');
    const periodEnd = requiredText(input.periodEnd, 'Period end');
    if (Number.isNaN(Date.parse(periodStart)) || Number.isNaN(Date.parse(periodEnd)) || periodStart > periodEnd) throw new TypeError('A valid, ordered reporting period is required.');
    const opening = finiteAmount(input.startingOperatingCashFlow, 'Starting operating cash flow', true);
    if (!Array.isArray(input.adjustments) || input.adjustments.length === 0) throw new TypeError('Provide explicit CFADS reconciliation adjustments; no standard bridge is assumed.');
    const ids = new Set();
    const adjustments = input.adjustments.map((item, index) => {
      if (!item || typeof item !== 'object') throw new TypeError('Adjustment ' + (index + 1) + ' is invalid.');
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
        verificationStatus: item.verificationStatus || 'unverified'
      });
    });
    const totalAdjustments = adjustments.reduce((sum, item) => sum + item.signedAmount, 0);
    return Object.freeze({
      methodologyVersion: VERSION,
      currency,
      periodStart,
      periodEnd,
      startingOperatingCashFlow: opening,
      adjustments: Object.freeze(adjustments),
      totalAdjustments,
      cashAvailableForDebtService: opening + totalAdjustments,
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
