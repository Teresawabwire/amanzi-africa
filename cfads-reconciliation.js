(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziCfadsReconciliation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '1.1.0';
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
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) throw new TypeError(field + ' must be a valid calendar date.');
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
    const definitionReference = requiredText(input.definitionReference, 'CFADS definition reference');
    const definitionOwner = requiredText(input.definitionOwner, 'CFADS definition owner');
    const startingCashFlowBasis = input.startingCashFlowBasis;
    if (!['reported_operating_cash_flow_after_tax','reported_operating_cash_flow_before_tax','other_lender_defined'].includes(startingCashFlowBasis)) {
      throw new TypeError('Starting cash-flow basis must be explicitly identified.');
    }
    const opening = finiteAmount(input.startingOperatingCashFlow, 'Starting operating cash flow', true);
    if (!Array.isArray(input.adjustments) || input.adjustments.length === 0) throw new TypeError('Provide explicit CFADS reconciliation adjustments; no standard bridge is assumed.');
    const ids = new Set(), equivalentAdjustments = new Set();
    const adjustments = input.adjustments.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new TypeError('Adjustment ' + (index + 1) + ' must be an object.');
      const id = requiredText(item.id, 'Adjustment ' + (index + 1) + ' identifier');
      if (ids.has(id)) throw new TypeError('Duplicate CFADS adjustment identifier: ' + id);
      ids.add(id);
      const direction = item.direction;
      if (!['add','subtract'].includes(direction)) throw new TypeError('Adjustment direction must be add or subtract.');
      const amount = finiteAmount(item.amount, 'Adjustment ' + id + ' amount', false);
      const category = requiredText(item.category, 'Adjustment ' + id + ' category').toLowerCase();
      if (category === 'existing_debt_service') throw new TypeError('Existing debt service must remain outside CFADS and be assessed in the debt-service denominator.');
      if (category === 'tax_paid' && startingCashFlowBasis === 'reported_operating_cash_flow_after_tax') {
        throw new TypeError('Tax paid is already reflected in the after-tax operating cash-flow basis and must not be deducted again.');
      }
      if (category === 'tax_paid' && startingCashFlowBasis === 'reported_operating_cash_flow_before_tax' && direction !== 'subtract') {
        throw new TypeError('Tax paid must be recorded as a subtracting adjustment when starting from pre-tax operating cash flow.');
      }
      const sourceReference = requiredText(item.sourceReference, 'Adjustment ' + id + ' source reference');
      const adjustmentCurrency = requiredText(item.currency, 'Adjustment ' + id + ' currency');
      if (!/^[A-Z]{3}$/.test(adjustmentCurrency) || adjustmentCurrency !== currency) throw new TypeError('Adjustment ' + id + ' currency must match the CFADS reconciliation currency.');
      const adjustmentPeriodStart = validIsoDate(item.periodStart, 'Adjustment ' + id + ' period start');
      const adjustmentPeriodEnd = validIsoDate(item.periodEnd, 'Adjustment ' + id + ' period end');
      if (adjustmentPeriodStart > adjustmentPeriodEnd || adjustmentPeriodStart !== periodStart || adjustmentPeriodEnd !== periodEnd) {
        throw new TypeError('Adjustment ' + id + ' period must exactly match the CFADS reconciliation period.');
      }
      const equivalentKey = [category.toLowerCase(), amount, direction, sourceReference.toLowerCase(), adjustmentCurrency, adjustmentPeriodStart, adjustmentPeriodEnd].join('|');
      if (equivalentAdjustments.has(equivalentKey)) throw new TypeError('Equivalent CFADS adjustment appears more than once; review for duplicate or double counting.');
      equivalentAdjustments.add(equivalentKey);
      const verificationStatus = item.verificationStatus === undefined ? 'unverified' : item.verificationStatus;
      if (!['unverified','management_declared','analyst_estimated','independently_verified'].includes(verificationStatus)) {
        throw new TypeError('Adjustment ' + id + ' has an unsupported verification status.');
      }
      let reviewer = null, reviewerRole = null, reviewedAt = null;
      if (verificationStatus === 'independently_verified') {
        reviewer = requiredText(item.reviewer, 'Adjustment ' + id + ' independent reviewer');
        reviewerRole = requiredText(item.reviewerRole, 'Adjustment ' + id + ' independent reviewer role');
        if (!['credit_risk_reviewer','independent_verifier'].includes(reviewerRole)) throw new TypeError('Adjustment ' + id + ' requires an authorised independent reviewer role.');
        reviewedAt = requiredText(item.reviewedAt, 'Adjustment ' + id + ' review timestamp');
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(reviewedAt) || !Number.isFinite(Date.parse(reviewedAt))) {
          throw new TypeError('Adjustment ' + id + ' review timestamp must be ISO 8601 with timezone.');
        }
      }
      const signedAmount = direction === 'add' ? amount : -amount;
      return Object.freeze({
        id, category,
        description: requiredText(item.description, 'Adjustment ' + id + ' description'),
        amount, direction, signedAmount,
        rationale: requiredText(item.rationale, 'Adjustment ' + id + ' rationale'),
        sourceReference, currency: adjustmentCurrency,
        periodStart: adjustmentPeriodStart, periodEnd: adjustmentPeriodEnd,
        verificationStatus, reviewer, reviewerRole, reviewedAt
      });
    });
    if (startingCashFlowBasis === 'reported_operating_cash_flow_before_tax' && !adjustments.some(item => item.category === 'tax_paid')) {
      throw new TypeError('A pre-tax operating cash-flow basis requires an explicit tax-paid adjustment, including an explicit zero where applicable.');
    }
    const totalAdjustments = finiteDerived(adjustments.reduce((sum, item) => sum + item.signedAmount, 0), 'Total CFADS adjustments');
    const cashAvailableForDebtService = finiteDerived(opening + totalAdjustments, 'Cash available for debt service');
    return Object.freeze({
      methodologyVersion: VERSION, currency, periodStart, periodEnd, definitionReference, definitionOwner, startingCashFlowBasis,
      startingOperatingCashFlow: opening, adjustments: Object.freeze(adjustments),
      totalAdjustments, cashAvailableForDebtService,
      reconciliationStatus: 'calculated_subject_to_source_verification',
      limitations: Object.freeze([
        'The bridge is tied to the explicitly identified CFADS definition, its owner and the starting cash-flow basis; no universal CFADS formula is imposed.',
        'A pre-tax operating cash-flow basis requires an explicit tax-paid adjustment. Tax paid cannot be deducted again from an after-tax operating cash-flow basis. Existing debt service is excluded from CFADS and belongs in the debt-service denominator.',
        'Every adjustment must match the bridge currency and reporting period, have a unique ID and be checked for economically equivalent double counting.',
        'Independently verified adjustments require a named reviewer, authorised reviewer role and timestamp; these metadata fields do not themselves authenticate the reviewer or underlying evidence.',
        'Tax, working-capital movements, capital expenditure, non-recurring items and other adjustments are not inferred or silently added.',
        'Source verification status is preserved; a calculated bridge does not independently verify its inputs.',
        'The result is not a credit decision or a debt-service affordability conclusion.'
      ])
    });
  }
  return Object.freeze({VERSION, createCfadsReconciliation});
});
