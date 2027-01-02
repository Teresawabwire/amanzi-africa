const test = require('node:test');
const assert = require('node:assert/strict');
const { createRiskRecord, CATEGORIES, SCALE, IMPACT } = require('../risk-taxonomy.js');

function risk(overrides = {}) {
  return {
    id:'R-001', category:'financial_liquidity', description:'Receivables concentration may delay cash collection.',
    rootCause:'A small number of buyers account for a material share of receivables.',
    evidence:[{reference:'SYNTHETIC-AR-01',description:'Synthetic receivables ageing schedule',verificationStatus:'management_declared'}],
    inherent:{likelihood:4,impact:4}, controls:[{description:'Weekly receivables review',owner:'Finance manager',effectiveness:'partially_effective'}],
    proposedMitigations:[{action:'Introduce buyer-level collection tracking',owner:'Finance manager'}],
    residual:{likelihood:3,impact:3},riskOwner:'Finance manager',
    monitoringIndicator:'Overdue receivables by buyer',escalationTrigger:'Material deterioration against agreed monitoring baseline',
    origin:'analyst_observation',methodologyVersion:'1.0.0',...overrides
  };
}

test('publishes approved risk categories and descriptive five-level scales without calibrating thresholds',()=>{
  assert.equal(CATEGORIES.length,12);
  assert.equal(SCALE[1],'Rare'); assert.equal(SCALE[5],'Almost certain');
  assert.equal(IMPACT[1],'Insignificant'); assert.equal(IMPACT[5],'Severe');
});

test('creates separate inherent and residual risk assessments and preserves uncalibrated status',()=>{
  const r=createRiskRecord(risk());
  assert.equal(r.inherent.likelihood,4);
  assert.equal(r.residual.likelihood,3);
  assert.equal(r.ratingCalibrationStatus,'not_calibrated_no_automatic_rating');
});

test('requires evidence and does not infer low risk from missing information',()=>{
  assert.throws(()=>createRiskRecord(risk({evidence:[]})),/cannot imply low risk/);
});

test('validates five-level likelihood and impact inputs',()=>{
  assert.throws(()=>createRiskRecord(risk({inherent:{likelihood:0,impact:3}})),/integer from 1 to 5/);
  assert.throws(()=>createRiskRecord(risk({residual:{likelihood:6,impact:3}})),/integer from 1 to 5/);
});

test('requires accountable ownership, monitoring and escalation',()=>{
  assert.throws(()=>createRiskRecord(risk({riskOwner:''})),/Risk owner is required/);
  assert.throws(()=>createRiskRecord(risk({monitoringIndicator:''})),/Monitoring indicator is required/);
  assert.throws(()=>createRiskRecord(risk({escalationTrigger:''})),/Escalation trigger is required/);
});

test('AI observations remain explicitly reviewable and are not accepted automatically',()=>{
  const r=createRiskRecord(risk({origin:'ai_generated_observation'}));
  assert.equal(r.humanReviewStatus,'not_reviewed');
  assert.equal(r.reviewerId,null);
});

test('rejects unsupported categories and control-effectiveness labels',()=>{
  assert.throws(()=>createRiskRecord(risk({category:'credit_score'})),/Risk category/);
  assert.throws(()=>createRiskRecord(risk({controls:[{description:'Control',owner:'Owner',effectiveness:'guaranteed'}]})),/Control effectiveness/);
});


test('rejects malformed risk objects, nested records and non-numeric levels',()=>{
 assert.throws(()=>createRiskRecord([]),/Risk record must be an object/);
 assert.throws(()=>createRiskRecord(risk({inherent:[]})),/Inherent risk must be an object/);
 assert.throws(()=>createRiskRecord(risk({evidence:[null]})),/Evidence 1 must be an object/);
 assert.throws(()=>createRiskRecord(risk({controls:[[]]})),/Control 1 must be an object/);
 assert.throws(()=>createRiskRecord(risk({proposedMitigations:[null]})),/Mitigation 1 must be an object/);
 assert.throws(()=>createRiskRecord(risk({inherent:{likelihood:true,impact:3}})),/numeric level/);
 assert.throws(()=>createRiskRecord(risk({inherent:{likelihood:[4],impact:3}})),/numeric level/);
 assert.throws(()=>createRiskRecord(risk({humanReviewStatus:false})),/Human review status/);
 assert.throws(()=>createRiskRecord(risk({escalationLevel:false})),/Escalation level/);
 assert.throws(()=>createRiskRecord(risk({proposedMitigations:[{action:'Act',owner:'Owner',status:false}]})),/Mitigation status/);
});


test('risk control evidence references must resolve and reviewed risks require a timestamped reviewer',()=>{
 const base=risk();
 assert.throws(()=>createRiskRecord({...base,controls:[{description:'Control',owner:'Owner',effectiveness:'effective',evidenceReference:'UNKNOWN'}]}),/must match a supplied risk evidence reference/);
 assert.throws(()=>createRiskRecord({...base,humanReviewStatus:'reviewed'}),/requires authorised reviewer identity, role and timestamp/);
 assert.throws(()=>createRiskRecord({...base,humanReviewStatus:'reviewed',reviewerId:'reviewer-1',reviewerRole:'credit_risk_reviewer',reviewedAt:'2026-02-31T10:00:00Z'}),/valid calendar date/);
 const reviewed=createRiskRecord({...base,humanReviewStatus:'reviewed',reviewerId:'reviewer-1',reviewerRole:'credit_risk_reviewer',reviewedAt:'2026-12-29T10:00:00Z'});
 assert.equal(reviewed.humanReviewStatus,'reviewed');
});

test('independently verified risk evidence requires reviewer identity, role and timestamp',()=>{
 const item={reference:'SYN-EVIDENCE-02',description:'Synthetic verified bank evidence',verificationStatus:'independently_verified'};
 assert.throws(()=>createRiskRecord(risk({evidence:[item]})),/requires an authorised reviewer/);
 const verified=createRiskRecord(risk({evidence:[{...item,reviewerId:'reviewer-01',reviewerRole:'independent_verifier',reviewedAt:'2026-12-29T10:00:00Z'}]}));
 assert.equal(verified.evidence[0].reviewerRole,'independent_verifier');
 assert.throws(()=>createRiskRecord(risk({evidence:[{...item,reviewerId:'reviewer-01',reviewerRole:'sales_user',reviewedAt:'2026-12-29T10:00:00Z'}]})),/requires an authorised reviewer/);
});
