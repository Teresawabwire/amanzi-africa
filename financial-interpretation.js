(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFinancialInterpretation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = '1.0.0';
  const SOURCE_TYPES = Object.freeze([
    'audited_financial_statements', 'management_accounts', 'bank_verified_transaction',
    'client_declared', 'analyst_adjustment', 'analyst_estimate',
    'forecast_or_projection', 'extracted_unverified', 'ai_generated_observation', 'other'
  ]);
  const VERIFICATION_STATES = Object.freeze([
    'unverified', 'management_declared', 'analyst_estimated', 'independently_verified'
  ]);
  const REVIEW_STATES = Object.freeze(['not_reviewed', 'reviewed', 'queried', 'accepted', 'rejected']);

  const METRIC_GUIDANCE = Object.freeze({
    revenue: {
      meaning: 'Reported income from the business activities represented in the source.',
      prompts: ['Check revenue recognition and accounting basis.', 'Separate recurring trading activity from one-off or non-operating income.', 'Compare like periods and investigate seasonality, customer concentration and unusual movements.']
    },
    gross_profit: {
      meaning: 'Revenue less the reported cost of sales for the same period.',
      prompts: ['Check that cost of sales is consistently classified.', 'Consider product mix, input costs, pricing and yield changes.', 'Check whether inventory adjustments or abnormal production costs affect comparability.']
    },
    gross_profit_margin: {
      meaning: 'Gross profit expressed as a proportion of revenue.',
      prompts: ['Assess changes in product and customer mix.', 'Check consistency of revenue and cost-of-sales recognition.', 'Consider input-price, selling-price, yield and seasonality effects.']
    },
    ebitda: {
      meaning: 'Earnings before interest, tax, depreciation and amortisation, based on the supplied classifications.',
      prompts: ['Review the treatment of operating expenses and non-recurring items.', 'Check whether owner compensation, related-party costs or exceptional items require transparent analyst adjustments.', 'Do not treat EBITDA as operating cash flow or CFADS.']
    },
    ebitda_margin: {
      meaning: 'EBITDA expressed as a proportion of revenue.',
      prompts: ['Check consistency of EBITDA adjustments and revenue recognition.', 'Consider business model, operating scale, seasonality and exceptional costs.', 'Reconcile material adjustments to source evidence.']
    },
    operating_cash_flow: {
      meaning: 'Net cash generated from or used in operating activities for the stated period.',
      prompts: ['Review working-capital movements and their sustainability.', 'Separate cash timing effects from underlying operating performance.', 'Reconcile material differences to the cash flow statement and supporting records.']
    },
    current_ratio: {
      meaning: 'Current assets divided by current liabilities at the stated balance-sheet date.',
      prompts: ['Assess the quality, ageing and realisability of current assets.', 'Review liability maturity, supplier terms and near-term obligations.', 'Consider inventory dependence and the timing of cash conversion.']
    },
    quick_ratio: {
      meaning: 'Cash and trade receivables divided by current liabilities, where these inputs are defined consistently.',
      prompts: ['Assess cash restrictions and receivable ageing/collectability.', 'Review the timing of current liabilities and seasonal funding needs.', 'Check whether material current assets have been excluded or classified differently.']
    },
    dio: {
      meaning: 'Inventory days, calculated using an appropriate average inventory balance and cost of sales.',
      prompts: ['Check inventory valuation, ageing, obsolescence and seasonal stock build.', 'Use average inventory where available and disclose any proxy.', 'Confirm cost of sales is an appropriate denominator for the business model.']
    },
    dso: {
      meaning: 'Receivable days, preferably using average trade receivables and credit sales.',
      prompts: ['Separate credit sales from cash sales where records permit.', 'Review ageing, disputes, concentration and subsequent collections.', 'Disclose any use of total revenue or closing balances as a proxy.']
    },
    dpo: {
      meaning: 'Payable days, preferably using average trade payables and credit purchases.',
      prompts: ['Separate credit purchases from total purchases where records permit.', 'Review supplier terms, overdue balances and critical supplier dependencies.', 'Disclose any use of cost of sales or closing balances as a proxy.']
    },
    ccc: {
      meaning: 'Cash conversion cycle: inventory days plus receivable days less payable days.',
      prompts: ['Confirm that inventory, receivables and payables are relevant to the operating model.', 'Assess seasonal and intra-year variation rather than relying only on a year-end snapshot.', 'Do not force this measure onto business models where the underlying components are not meaningful.']
    },
    cfads: {
      meaning: 'Cash flow available for debt service, based on an explicit and reconciled bridge.',
      prompts: ['Inspect every adjustment, sign, rationale, period and source reference.', 'Check that taxes, capital expenditure and working-capital movements are treated consistently with the approved case methodology.', 'Do not substitute EBITDA or operating cash flow for CFADS without a documented reconciliation.']
    },
    dscr: {
      meaning: 'Cash available for debt service divided by scheduled principal and interest for the same period.',
      prompts: ['Match CFADS and debt-service periods and currency.', 'Include relevant existing and proposed debt service in the defined denominator.', 'Review seasonality, repayment timing and downside cash-flow sensitivity; do not apply an unapproved pass/fail threshold.']
    },
    equity: {
      meaning: 'Reported owners’ residual interest in the business at the stated reporting date.',
      prompts: ['Review accumulated losses, owner drawings, capital contributions and related-party balances.', 'Check whether revaluations or unsupported adjustments materially affect reported equity.', 'Negative or near-zero equity requires careful context; ratios using equity may be difficult to interpret.']
    }
  });

  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function optionalText(value, field = 'Optional text') {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value !== 'string') throw new TypeError(field + ' must be text when supplied.');
    return value.trim() || null;
  }
  function validTimestamp(value, field) {
    const v = requiredText(value, field);
    const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.([0-9]{1,9}))?(Z|[+-][0-9]{2}:[0-9]{2})$/.exec(v);
    if (!match) throw new TypeError(field + ' must be an ISO 8601 timestamp with an explicit timezone.');
    validDate(match[1], field + ' date');
    const hour=Number(match[2]), minute=Number(match[3]), second=Number(match[4]);
    if (hour>23 || minute>59 || second>59) throw new TypeError(field + ' contains an invalid time.');
    if (match[6] !== 'Z') {
      const offsetHour=Number(match[6].slice(1,3)), offsetMinute=Number(match[6].slice(4,6));
      if (offsetHour>14 || offsetMinute>59 || (offsetHour===14 && offsetMinute!==0)) throw new TypeError(field + ' contains an invalid timezone offset.');
    }
    if (!Number.isFinite(Date.parse(v))) throw new TypeError(field + ' must be a valid ISO 8601 timestamp.');
    return v;
  }
  function validDate(value, field) {
    const v = requiredText(value, field);
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!match) throw new TypeError(field + ' must be an ISO date (YYYY-MM-DD).');
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      throw new TypeError(field + ' must be a valid calendar date.');
    }
    return v;
  }
  function validAmount(value, field) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) return null;
    if (typeof value === 'boolean') throw new TypeError(field + ' must be a number or numeric text, not a Boolean.');
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be supplied as a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n)) throw new TypeError(field + ' must be a finite number.');
    return n;
  }
  function oneOf(value, list, field) {
    if (!list.includes(value)) throw new TypeError(field + ' must be one of: ' + list.join(', ') + '.');
    return value;
  }
  function periodDays(start, end) {
    return Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000) + 1;
  }
  function sourceDescription(sourceType) {
    const labels = {
      audited_financial_statements: 'Audited financial statements; audit opinion, scope, reporting framework and period still require review.',
      management_accounts: 'Management accounts; assess preparation controls, completeness and reconciliation to underlying records.',
      bank_verified_transaction: 'Bank-verified transaction; confirms the referenced transaction only, not the full financial position.',
      client_declared: 'Client-declared information; not independently verified by this source classification.',
      analyst_adjustment: 'Analyst adjustment; retain the original value, revised value, rationale, author and supporting evidence.',
      analyst_estimate: 'Analyst estimate; disclose method, assumptions, uncertainty and reviewer.',
      forecast_or_projection: 'Forecast or projection; distinguish assumptions from historical actual performance and test sensitivities.',
      extracted_unverified: 'Extracted information not yet checked against the source document.',
      ai_generated_observation: 'AI-generated observation; an unverified analytical prompt requiring human review, not evidence or a decision.',
      other: 'Other source type; describe its origin, limitations and verification basis.'
    };
    return labels[sourceType];
  }
  function comparisonAssessment(current, comparison) {
    if (!comparison) return { comparable: null, flags: [], note: 'No comparison period supplied.' };
    const flags = [];
    const start = validDate(comparison.periodStart, 'Comparison period start');
    const end = validDate(comparison.periodEnd, 'Comparison period end');
    if (end < start) throw new RangeError('Comparison period end cannot precede its start.');
    const currency = requiredText(comparison.currency, 'Comparison currency').toUpperCase();
    if (currency !== current.currency) flags.push('currency_mismatch');
    if (periodDays(start, end) !== periodDays(current.periodStart, current.periodEnd)) flags.push('period_length_mismatch');
    if (comparison.basis && current.accountingBasis && comparison.basis !== current.accountingBasis) flags.push('accounting_basis_mismatch');
    return {
      comparable: flags.length === 0,
      flags,
      note: flags.length ? 'Periods or bases are not directly comparable; explain differences before drawing trend conclusions.' : 'Period length and supplied currency are aligned; confirm accounting policies and business context before comparing.'
    };
  }
  function interpretFinancialObservation(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Financial observation is required.');
    const metric = requiredText(input.metric, 'Metric').toLowerCase();
    const value = validAmount(input.value, 'Financial value');
    const currency = requiredText(input.currency, 'Currency').toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter ISO currency code.');
    const periodStart = validDate(input.periodStart, 'Period start');
    const periodEnd = validDate(input.periodEnd, 'Period end');
    if (periodEnd < periodStart) throw new RangeError('Period end cannot precede period start.');
    const sourceType = oneOf(input.sourceType, SOURCE_TYPES, 'Source type');
    const verificationStatus = oneOf(input.verificationStatus, VERIFICATION_STATES, 'Verification status');
    const reviewStatus = oneOf(input.reviewStatus === undefined ? 'not_reviewed' : input.reviewStatus, REVIEW_STATES, 'Review status');
    const reviewerId = optionalText(input.reviewerId, 'Reviewer identifier');
    const reviewerRole = optionalText(input.reviewerRole, 'Reviewer role');
    const reviewedAt = input.reviewedAt === undefined || input.reviewedAt === null || input.reviewedAt === '' ? null : validTimestamp(input.reviewedAt, 'Review timestamp');
    const sourceReference = optionalText(input.sourceReference);
    if (verificationStatus === 'independently_verified') {
      if (!sourceReference) throw new TypeError('Independently verified information requires a source reference.');
      if (!reviewerId || !reviewedAt) throw new TypeError('Independently verified information requires reviewer identity and timestamp.');
      if (!['credit_risk_reviewer','independent_verifier'].includes(reviewerRole)) throw new TypeError('Independently verified information requires an authorised reviewer role.');
      if (reviewStatus === 'not_reviewed') throw new TypeError('Independently verified information must have a recorded human review status.');
    }
    if (reviewStatus !== 'not_reviewed' && (!reviewerId || !reviewedAt)) {
      throw new TypeError('A reviewed observation requires reviewer identifier and timestamp.');
    }
    const guidance = METRIC_GUIDANCE[metric] || {
      meaning: 'No metric-specific interpretation guidance is registered; confirm the definition, calculation basis and business relevance.',
      prompts: ['Confirm the metric definition, unit, calculation and source.', 'Check period, currency, accounting basis and business-model relevance.', 'Document limitations and obtain human review before relying on the observation.']
    };
    const flags = [];
    if (value === null) flags.push('value_unavailable_missing');
    if (value === 0) flags.push('zero_value_requires_context');
    if (value !== null && value < 0) flags.push('negative_value_requires_context');
    if (verificationStatus !== 'independently_verified') flags.push('source_not_independently_verified');
    if (sourceType === 'extracted_unverified') flags.push('extracted_value_requires_source_check');
    if (sourceType === 'ai_generated_observation') flags.push('ai_observation_requires_human_review');
    if (sourceType === 'forecast_or_projection') flags.push('forecast_not_historical_actual');
    if (sourceType === 'analyst_adjustment' || sourceType === 'analyst_estimate') flags.push('analyst_method_and_rationale_required');
    if (sourceType === 'audited_financial_statements') flags.push('audit_opinion_and_scope_not_inferred');
    if (sourceType === 'bank_verified_transaction') flags.push('transaction_verification_not_whole_business_verification');
    if (reviewStatus === 'not_reviewed') flags.push('human_review_pending');
    if (input.accountingBasis === undefined || input.accountingBasis === null || input.accountingBasis === '') flags.push('accounting_basis_not_recorded');
    const comparison = comparisonAssessment({ currency, periodStart, periodEnd, accountingBasis: optionalText(input.accountingBasis) }, input.comparison || null);
    comparison.flags.forEach(flag => flags.push(flag));
    const uniqueFlags = [...new Set(flags)];
    return Object.freeze({
      interpretationVersion: VERSION,
      metric,
      value,
      currency,
      unit: optionalText(input.unit, 'Unit'),
      period: Object.freeze({ start: periodStart, end: periodEnd, days: periodDays(periodStart, periodEnd) }),
      source: Object.freeze({
        type: sourceType,
        description: sourceDescription(sourceType),
        reference: sourceReference,
        verificationStatus,
        reviewStatus,
        reviewerId,
        reviewerRole,
        reviewedAt,
        accountingBasis: optionalText(input.accountingBasis, 'Accounting basis'),
        limitations: optionalText(input.limitations, 'Limitations')
      }),
      status: value === null ? 'unavailable_pending_evidence' : 'descriptive_review_required',
      metricMeaning: guidance.meaning,
      reviewPrompts: Object.freeze([...guidance.prompts]),
      comparison: Object.freeze(comparison),
      flags: Object.freeze(uniqueFlags),
      guardrails: Object.freeze([
        'This output is an analyst aid, not a credit decision, score, approval, rejection or lending recommendation.',
        'No universal lending threshold, risk appetite or pass/fail rule is applied.',
        'Missing information is unavailable and must never be interpreted as zero or low risk.',
        'Source classification does not itself verify the underlying information.',
        'Human review and the applicable approved methodology are required before operational reliance.'
      ])
    });
  }

  return Object.freeze({
    VERSION, SOURCE_TYPES, VERIFICATION_STATES, REVIEW_STATES,
    METRIC_GUIDANCE, interpretFinancialObservation
  });
});
