(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFacilityScenarios = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.2.0';
  function number(value, field, allowNegative) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required.');
    }
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n) || (!allowNegative && n < 0)) throw new TypeError(field + ' must be a finite ' + (allowNegative ? 'number' : 'non-negative number') + '.');
    return n;
  }
  function requiredText(value, field) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(field + ' is required.');
    return value.trim();
  }
  function assertFiniteDerivedValues(value, path) {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new RangeError(path + ' is outside the supported numeric range.');
    }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        assertFiniteDerivedValues(child, path ? path + '.' + key : key);
      }
    }
  }
  function monthlyPayment(principal, annualRatePercent, months) {
    const monthlyRate = annualRatePercent / 100 / 12;
    if (monthlyRate === 0) return principal / months;
    const factor = Math.pow(1 + monthlyRate, months);
    return principal * monthlyRate * factor / (factor - 1);
  }

  function validPeriodDate(value, field) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new TypeError(field + ' must be a valid ISO date (YYYY-MM-DD).');
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(0);
    date.setUTCHours(0,0,0,0);
    date.setUTCFullYear(year,month-1,day);
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month-1 || date.getUTCDate() !== day) throw new TypeError(field + ' must be a valid calendar date.');
    return value;
  }
  function calculateSeasonalRepaymentScenario(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Seasonal repayment scenario inputs are required.');
    const principal = number(input.principal, 'Proposed facility principal');
    const annualRate = number(input.annualInterestRatePercent, 'Annual interest rate');
    if (principal <= 0) throw new RangeError('Proposed facility principal must be greater than zero.');
    const dayCountBasis = input.dayCountBasis;
    if (!['actual_365','actual_360'].includes(dayCountBasis)) throw new TypeError('An explicit actual/365 or actual/360 day-count basis is required.');
    if (!Array.isArray(input.periods) || input.periods.length === 0 || input.periods.length > 24) {
      throw new TypeError('Provide between 1 and 24 explicit repayment periods.');
    }
    const denominator = dayCountBasis === 'actual_365' ? 365 : 360;
    let openingBalance = principal;
    let previousEnd = null;
    const schedule = input.periods.map((period,index) => {
      if (!period || typeof period !== 'object' || Array.isArray(period)) throw new TypeError('Repayment period ' + (index+1) + ' must be an object.');
      const periodStart = validPeriodDate(period.periodStart, 'Repayment period ' + (index+1) + ' start');
      const periodEnd = validPeriodDate(period.periodEnd, 'Repayment period ' + (index+1) + ' end');
      if (periodStart > periodEnd) throw new TypeError('Repayment period ' + (index+1) + ' must be ordered.');
      if (previousEnd !== null) {
        const next = new Date(previousEnd + 'T00:00:00Z');
        next.setUTCDate(next.getUTCDate()+1);
        if (next.toISOString().slice(0,10) !== periodStart) throw new TypeError('Seasonal repayment periods must be contiguous without gaps or overlap.');
      }
      previousEnd = periodEnd;
      const start = new Date(periodStart+'T00:00:00Z');
      const end = new Date(periodEnd+'T00:00:00Z');
      const periodDays = Math.round((end-start)/86400000)+1;
      const cashAvailable = number(period.cashAvailableForDebtService,'Period ' +(index+1)+' CFADS',true);
      const proposedPayment = number(period.proposedPayment,'Period ' +(index+1)+' proposed payment');
      const existingDebtService = number(period.existingDebtService,'Period ' +(index+1)+' existing debt service');
      const interestAccrued = openingBalance * (annualRate/100) * (periodDays/denominator);
      if (proposedPayment + 0.000001 < interestAccrued) throw new RangeError('Period ' +(index+1)+' proposed payment is below accrued interest and would cause negative amortisation.');
      if (proposedPayment - interestAccrued > openingBalance + 0.000001) throw new RangeError('Period ' +(index+1)+' proposed payment exceeds the outstanding balance and accrued interest.');
      const principalRepaid = Math.min(openingBalance, Math.max(0,proposedPayment-interestAccrued));
      const closingBalance = Math.max(0,openingBalance-principalRepaid);
      const totalDebtService = proposedPayment+existingDebtService;
      const dscr = totalDebtService === 0 ? null : cashAvailable/totalDebtService;
      const cashSurplus = cashAvailable-totalDebtService;
      const result = Object.freeze({
        periodStart,periodEnd,periodDays,openingBalance,interestAccrued,
        proposedPayment,principalRepaid,existingDebtService,totalDebtService,
        cashAvailableForDebtService:cashAvailable,dscr,cashSurplus,closingBalance
      });
      openingBalance = closingBalance;
      return result;
    });
    const output = Object.freeze({
      methodologyVersion:VERSION,
      resultScope:'seasonal_repayment_scenario_only_not_facility_sizing',
      facilitySizingPerformed:false,
      principal,annualInterestRatePercent:annualRate,dayCountBasis,
      schedule:Object.freeze(schedule),
      outstandingPrincipalAtEnd:openingBalance,
      assumptions:Object.freeze([
        'Each period payment is supplied by the user; no repayment amount is recommended or sized.',
        'Interest accrues on opening principal using the declared actual/365 or actual/360 basis.',
        'Periods must be contiguous and are calculated using inclusive calendar days.',
        'No fees, insurance premiums, taxes, balloon payment, grace period or lender-specific interest conventions are included.',
        'The result is a repayment scenario only and is not a facility sizing or credit decision.'
      ])
    });
    assertFiniteDerivedValues(output,'Seasonal repayment scenario output');
    return output;
  }

  function calculateIndicativeCashFlowCeiling(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Cash-flow ceiling inputs are required.');
    const currency = requiredText(input.currency, 'Currency');
    if (!/^[A-Z]{3}$/.test(currency)) throw new TypeError('Currency must be a three-letter uppercase code.');
    const annualRate = number(input.annualInterestRatePercent, 'Annual interest rate');
    const targetDscr = number(input.minimumDscr, 'User-supplied target DSCR');
    if (targetDscr <= 0) throw new RangeError('User-supplied target DSCR must be greater than zero.');
    const targetDscrReference = requiredText(input.targetDscrReference, 'Target DSCR source reference');
    const targetDscrOwner = requiredText(input.targetDscrOwner, 'Target DSCR owner');
    const cfadsDefinitionReference = requiredText(input.cfadsDefinitionReference, 'CFADS definition reference');
    const cfadsDefinitionOwner = requiredText(input.cfadsDefinitionOwner, 'CFADS definition owner');
    const dayCountBasis = input.dayCountBasis;
    if (!['actual_365','actual_360'].includes(dayCountBasis)) throw new TypeError('An explicit actual/365 or actual/360 day-count basis is required.');
    if (!Array.isArray(input.periods) || input.periods.length === 0 || input.periods.length > 24) {
      throw new TypeError('Provide between 1 and 24 cash-flow periods.');
    }
    const denominator = dayCountBasis === 'actual_365' ? 365 : 360;
    let previousEnd = null, openingBalancePerUnit = 1, weightTotal = 0;
    const perUnitSchedule = input.periods.map((period,index) => {
      if (!period || typeof period !== 'object' || Array.isArray(period)) throw new TypeError('Cash-flow period ' + (index+1) + ' must be an object.');
      const periodStart = validPeriodDate(period.periodStart, 'Cash-flow period ' + (index+1) + ' start');
      const periodEnd = validPeriodDate(period.periodEnd, 'Cash-flow period ' + (index+1) + ' end');
      if (periodStart > periodEnd) throw new TypeError('Cash-flow period ' + (index+1) + ' must be ordered.');
      if (previousEnd !== null) {
        const next = new Date(previousEnd + 'T00:00:00Z');
        next.setUTCDate(next.getUTCDate()+1);
        if (next.toISOString().slice(0,10) !== periodStart) throw new TypeError('Cash-flow periods must be contiguous without gaps or overlap.');
      }
      previousEnd = periodEnd;
      const start = new Date(periodStart+'T00:00:00Z'), end = new Date(periodEnd+'T00:00:00Z');
      const periodDays = Math.round((end-start)/86400000)+1;
      const cfads = number(period.cashAvailableForDebtService,'Period ' +(index+1)+' CFADS',true);
      const existingDebtService = number(period.existingDebtService,'Period ' +(index+1)+' existing debt service');
      const principalWeight = number(period.principalRepaymentWeight,'Period ' +(index+1)+' principal repayment weight');
      if (principalWeight > 1) throw new RangeError('Principal repayment weight cannot exceed 1.');
      weightTotal += principalWeight;
      const interestPerUnit = openingBalancePerUnit * (annualRate/100) * (periodDays/denominator);
      const paymentPerUnit = interestPerUnit + principalWeight;
      const availablePaymentCapacity = cfads/targetDscr-existingDebtService;
      const closingBalancePerUnit = openingBalancePerUnit-principalWeight;
      if (closingBalancePerUnit < -0.000000001) throw new RangeError('Principal repayment weights exceed the outstanding principal.');
      const result = Object.freeze({
        periodStart,periodEnd,periodDays,cfads,existingDebtService,principalRepaymentWeight:principalWeight,
        openingBalancePerUnit,interestPerUnit,paymentPerUnit,availablePaymentCapacity,
        closingBalancePerUnit:Math.max(0,closingBalancePerUnit)
      });
      openingBalancePerUnit = Math.max(0,closingBalancePerUnit);
      return result;
    });
    if (Math.abs(weightTotal-1) > 0.000000001) throw new TypeError('Principal repayment weights must sum to exactly 1 across the supplied periods.');
    let maximumPrincipal = Infinity, bindingPeriodIndex = -1;
    for (let i=0;i<perUnitSchedule.length;i++) {
      const period=perUnitSchedule[i];
      if (period.availablePaymentCapacity < 0) {
        maximumPrincipal=0;bindingPeriodIndex=i;break;
      }
      const ceiling=period.paymentPerUnit===0?Infinity:period.availablePaymentCapacity/period.paymentPerUnit;
      if (ceiling<maximumPrincipal) { maximumPrincipal=ceiling;bindingPeriodIndex=i; }
    }
    if (!Number.isFinite(maximumPrincipal)) throw new RangeError('No finite cash-flow ceiling could be calculated from the supplied schedule.');
    const schedule = perUnitSchedule.map((period,index) => {
      const principalRepayment = maximumPrincipal*period.principalRepaymentWeight;
      const interestPayment = maximumPrincipal*period.interestPerUnit;
      const proposedPayment = principalRepayment+interestPayment;
      const totalDebtService = proposedPayment+period.existingDebtService;
      const dscr = totalDebtService===0?null:period.cfads/totalDebtService;
      return Object.freeze({
        periodStart:period.periodStart,periodEnd:period.periodEnd,periodDays:period.periodDays,
        cashAvailableForDebtService:period.cfads,existingDebtService:period.existingDebtService,
        openingPrincipal:maximumPrincipal*period.openingBalancePerUnit,
        principalRepayment,interestPayment,proposedPayment,totalDebtService,dscr,
        cashSurplus:period.cfads-totalDebtService,
        closingPrincipal:maximumPrincipal*period.closingBalancePerUnit,
        paymentCapacityAtTargetDscr:period.availablePaymentCapacity
      });
    });
    const result = Object.freeze({
      methodologyVersion:VERSION,
      resultScope:'indicative_cash_flow_ceiling_not_financing_recommendation',
      facilitySizingPerformed:true,
      automatedDecision:false,
      recommendation:null,
      maximumPrincipalUnderSuppliedAssumptions:maximumPrincipal,
      annualInterestRatePercent:annualRate,minimumDscr:targetDscr,
      currency,targetDscrReference,targetDscrOwner,cfadsDefinitionReference,cfadsDefinitionOwner,
      dayCountBasis,bindingPeriodIndex,
      sizingStatus:maximumPrincipal===0?'no_positive_principal_supported_by_supplied_inputs':'indicative_ceiling_calculated_subject_to_validation',
      schedule:Object.freeze(schedule),
      limitations:Object.freeze([
        'The output is a mathematical ceiling under user-supplied CFADS, existing debt service, target DSCR, interest rate and principal repayment weights; it is not a financing recommendation or approved facility amount.',
        'The target DSCR is user-supplied and is not calibrated, endorsed or inferred by Amanzi.',
        'The schedule assumes interest is paid each period and principal is repaid according to the supplied weights; no fees, insurance, taxes, grace periods, balloon structures or lender-specific interest conventions are included.',
        'Source evidence, seasonality, working-capital peaks, liquidity buffers, covenants, collateral and lender policy require independent review.'
      ])
    });
    assertFiniteDerivedValues(result,'Indicative cash-flow ceiling output');
    return result;
  }
  function calculateFacilityScenarios(input) {
    if (!input || typeof input !== 'object') throw new TypeError('Facility scenario inputs are required.');
    const principal = number(input.principal, 'Proposed facility principal');
    const annualRate = number(input.annualInterestRatePercent, 'Annual interest rate');
    const months = number(input.tenorMonths, 'Tenor in months');
    const cfads = number(input.monthlyCashAvailableForDebtService, 'Monthly cash available for debt service', true);
    const existingService = number(input.existingMonthlyDebtService, 'Existing monthly debt service');
    if (principal <= 0) throw new RangeError('Proposed facility principal must be greater than zero.');
    if (months <= 0 || !Number.isInteger(months)) throw new RangeError('Tenor must be a positive whole number of months.');
    if (!Array.isArray(input.stressScenarios)) throw new TypeError('Provide an explicit stressScenarios array; no stress assumptions are silently applied.');
    const proposedPayment = monthlyPayment(principal, annualRate, months);
    const totalMonthlyDebtService = proposedPayment + existingService;
    const baseDscr = totalMonthlyDebtService === 0 ? null : cfads / totalMonthlyDebtService;
    const stressResults = input.stressScenarios.map((scenario, index) => {
      const name = String(scenario && scenario.name || '').trim();
      if (!name) throw new TypeError('Stress scenario ' + (index + 1) + ' requires a name.');
      const cfadsReduction = number(scenario.cfadsReductionPercent, name + ' CFADS reduction');
      const rateIncrease = number(scenario.annualRateIncreasePercentagePoints, name + ' annual rate increase');
      if (cfadsReduction > 100) throw new RangeError(name + ' CFADS reduction cannot exceed 100%.');
      const stressedCfads = cfads * (1 - cfadsReduction / 100);
      const stressedRate = annualRate + rateIncrease;
      const stressedPayment = monthlyPayment(principal, stressedRate, months);
      const stressedTotalService = stressedPayment + existingService;
      return Object.freeze({
        name, stressedAnnualInterestRatePercent: stressedRate,
        stressedMonthlyCashAvailableForDebtService: stressedCfads,
        proposedMonthlyPayment: stressedPayment,
        existingMonthlyDebtService: existingService,
        totalMonthlyDebtService: stressedTotalService,
        dscr: stressedTotalService === 0 ? null : stressedCfads / stressedTotalService
      });
    });
    const result = Object.freeze({
      methodologyVersion: VERSION,
      resultScope: 'repayment_scenario_only_not_facility_sizing',
      facilitySizingPerformed: false,
      assumptions: Object.freeze([
        'Equal monthly amortising repayments.',
        'Nominal annual interest rate divided by 12 to derive a monthly rate.',
        'No arrangement fees, insurance premiums, taxes, balloon payments, grace periods or irregular repayment dates are included.',
        'Existing debt service is held constant in each scenario.',
        'CFADS and existing debt service must be supplied on the same monthly basis.',
        'This calculator illustrates repayments for a user-supplied principal; it does not calculate, recommend or approve a facility size.'
      ]),
      base: Object.freeze({
        principal, annualInterestRatePercent: annualRate, tenorMonths: months,
        monthlyCashAvailableForDebtService: cfads,
        proposedMonthlyPayment: proposedPayment,
        totalProposedRepayments: proposedPayment * months,
        totalInterestOverTenor: proposedPayment * months - principal,
        existingMonthlyDebtService: existingService,
        totalMonthlyDebtService,
        dscr: baseDscr
      }),
      stressScenarios: Object.freeze(stressResults)
    });
    assertFiniteDerivedValues(result, 'Facility scenario output');
    return result;
  }
  return Object.freeze({ calculateFacilityScenarios, calculateSeasonalRepaymentScenario, calculateIndicativeCashFlowCeiling, methodologyVersion: VERSION });
});
