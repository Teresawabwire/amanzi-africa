(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AmanziFacilityScenarios = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.1.0';
  function number(value, field, allowNegative) {
    if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || typeof value === 'boolean') {
      throw new TypeError(field + ' is required.');
    }
    if (typeof value !== 'number' && typeof value !== 'string') throw new TypeError(field + ' must be a number or numeric text.');
    const n = Number(value);
    if (!Number.isFinite(n) || (!allowNegative && n < 0)) throw new TypeError(field + ' must be a finite ' + (allowNegative ? 'number' : 'non-negative number') + '.');
    return n;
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
      methodologyVersion: VERSION,\n      resultScope: 'repayment_scenario_only_not_facility_sizing',\n      facilitySizingPerformed: false,
      assumptions: Object.freeze([
        'Equal monthly amortising repayments.',
        'Nominal annual interest rate divided by 12 to derive a monthly rate.',
        'No arrangement fees, insurance premiums, taxes, balloon payments, grace periods or irregular repayment dates are included.',
        'Existing debt service is held constant in each scenario.',
        'CFADS and existing debt service must be supplied on the same monthly basis.',\n        'This calculator illustrates repayments for a user-supplied principal; it does not calculate, recommend or approve a facility size.'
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
  return Object.freeze({ calculateFacilityScenarios, methodologyVersion: VERSION });
});
