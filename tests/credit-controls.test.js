const test=require('node:test');
const assert=require('node:assert/strict');
const {createCovenant,createPreDrawdownCondition,createMonitoringEvent,createMitigationAction,createControlTransition}=require('../credit-controls.js');

test('covenant requires rationale, measurement, evidence, frequency, breach and remedy',()=>{
 const c=createCovenant({id:'C-01',category:'reporting_information',rationale:'Timely information supports monitoring',measurement:'Monthly management accounts received',evidenceRequired:'Management accounts',testingFrequency:'Monthly',responsibleParty:'Borrower finance lead',breachTrigger:'Reporting deadline missed',remedialProcess:'Refer to lender monitoring officer',createdAt:'2026-12-29T12:00:00Z',createdBy:'synthetic'});
 assert.equal(c.status,'proposed_not_approved');
 assert.equal(c.authority,'subject_to_lender_policy_and_contractual_approval');
});
test('financial covenant cannot invent or omit a threshold',()=>{
 const base={id:'C-02',category:'financial_maintenance',rationale:'Test',measurement:'DSCR',evidenceRequired:'Cash flow statement',testingFrequency:'Quarterly',responsibleParty:'Borrower',breachTrigger:'As agreed by lender',remedialProcess:'Escalate',createdAt:'2026-12-29T12:00:00Z',createdBy:'synthetic'};
 assert.throws(()=>createCovenant(base),/no default is inferred/);
 assert.equal(createCovenant({...base,threshold:'[LENDER-APPROVED THRESHOLD]'}).status,'proposed_not_approved');
});
test('pre-drawdown evidence receipt does not automatically verify condition',()=>{
 const c=createPreDrawdownCondition({id:'P-01',facilityReference:'SYN-FAC-01',description:'Verify executed buyer contract',rationale:'Confirm repayment source',evidenceRequired:'Executed buyer contract',verificationProcedure:'Independent counterparty confirmation',verificationOwner:'Credit analyst'});
 assert.equal(c.status,'unverified');
 assert.equal(c.waiverAuthority,'authorised_lender_only');
});
test('pre-drawdown condition accepts explicit state and audit fields',()=>{
 const c=createPreDrawdownCondition({id:'P-02',facilityReference:'SYN-FAC-02',description:'Confirm insurance',rationale:'Protect asset',evidenceRequired:'Policy schedule',verificationProcedure:'Verify insurer and cover',verificationOwner:'Operations',dueDate:'2027-01-10',status:'evidence_received_pending_review',evidenceReference:'SYN-DOC-01'});
 assert.equal(c.status,'evidence_received_pending_review');
});
test('monitoring events require value, source, verification and accountable escalation',()=>{
 const e=createMonitoringEvent({id:'M-01',caseReference:'SYN-CASE-01',indicator:'Overdue receivables',observedValue:12,unit:'days',observationDate:'2026-12-29',sourceReference:'SYN-AR-01',verificationStatus:'management_declared',linkedRiskIds:['R-01'],escalationOwner:'Credit analyst',actionRequired:'Review overdue buyer balances'});
 assert.equal(e.alertState,'open');
 assert.equal(e.observedValue,12);
});
test('monitoring does not silently turn missing values into zero',()=>{
 assert.throws(()=>createMonitoringEvent({id:'M-02',caseReference:'CASE',indicator:'DSCR',observationDate:'2026-12-29',sourceReference:'SRC',verificationStatus:'unverified',escalationOwner:'Owner',actionRequired:'Review'}),/missing is not zero/);
});
test('mitigation cannot be closed as verified without explicit evidence and reviewer fields are retained',()=>{
 const m=createMitigationAction({id:'A-01',linkedRiskId:'R-01',action:'Introduce weekly debtor review',owner:'Finance lead',dueDate:'2027-01-15'});
 assert.equal(m.status,'open');
 const verified=createMitigationAction({id:'A-02',linkedRiskId:'R-01',action:'Obtain buyer confirmations',owner:'Finance lead',dueDate:'2027-01-15',status:'verified_closed',completionEvidence:'SYN-CONFIRM-01',verifiedBy:'reviewer-01',verifiedAt:'2026-12-29T12:00:00Z'});
 assert.equal(verified.verifiedBy,'reviewer-01');
});
test('rejects invalid status labels and malformed dates',()=>{
 assert.throws(()=>createPreDrawdownCondition({id:'P',facilityReference:'F',description:'D',rationale:'R',evidenceRequired:'E',verificationProcedure:'V',verificationOwner:'O',status:'auto_approved'}),/Condition status/);
 assert.throws(()=>createMitigationAction({id:'A',linkedRiskId:'R',action:'A',owner:'O',dueDate:'not-a-date'}),/YYYY-MM-DD/);
});


test('rejects malformed control records, non-text optional values and impossible dates',()=>{
 const covenant={id:'C-03',category:'reporting_information',rationale:'Test',measurement:'Monthly',evidenceRequired:'Accounts',testingFrequency:'Monthly',responsibleParty:'Borrower',breachTrigger:'Late',remedialProcess:'Escalate',createdAt:'2026-12-29T12:00:00Z',createdBy:'synthetic'};
 assert.throws(()=>createCovenant([]),/Covenant must be an object/);
 assert.throws(()=>createCovenant({...covenant,threshold:{value:3}}),/Optional value must be text/);
 assert.throws(()=>createPreDrawdownCondition({id:'P',facilityReference:'F',description:'D',rationale:'R',evidenceRequired:'E',verificationProcedure:'V',verificationOwner:'O',dueDate:'2026-02-31'}),/valid calendar date/);
 assert.throws(()=>createPreDrawdownCondition({id:'P',facilityReference:'F',description:'D',rationale:'R',evidenceRequired:'E',verificationProcedure:'V',verificationOwner:'O',status:false}),/Condition status/);
 const event={id:'M',caseReference:'CASE',indicator:'DSCR',observedValue:1,observationDate:'2026-12-29',sourceReference:'SRC',verificationStatus:'unverified',escalationOwner:'Owner',actionRequired:'Review'};
 assert.throws(()=>createMonitoringEvent({...event,observedValue:{value:1}}),/finite number or text/);
 assert.throws(()=>createMonitoringEvent({...event,linkedRiskIds:'R-01'}),/must be an array/);
 assert.throws(()=>createMonitoringEvent({...event,unit:{name:'days'}}),/must be text/);
 assert.throws(()=>createMitigationAction({id:'A',linkedRiskId:'R',action:'Act',owner:'Owner',dueDate:'2026-02-31'}),/valid calendar date/);
 assert.throws(()=>createMitigationAction({id:'A',linkedRiskId:'R',action:'Act',owner:'Owner',dueDate:'2027-01-01',status:false}),/Mitigation status/);
});


test('verified pre-drawdown conditions require evidence, reviewer and valid timestamp',()=>{
 const base={id:'P-VER',facilityReference:'F',description:'Verify contract',rationale:'Repayment source',evidenceRequired:'Executed contract',verificationProcedure:'Independent confirmation',verificationOwner:'Credit reviewer',status:'verified'};
 assert.throws(()=>createPreDrawdownCondition(base),/authorised reviewer role/);
 assert.throws(()=>createPreDrawdownCondition({...base,evidenceReference:'DOC-1',verifiedBy:'reviewer',verifiedAt:'2026-02-31T10:00:00Z'}),/valid calendar date/);
 const ok=createPreDrawdownCondition({...base,evidenceReference:'DOC-1',verifiedBy:'reviewer',verifiedByRole:'credit_risk_reviewer',verifiedAt:'2026-12-29T10:00:00Z'});
 assert.equal(ok.status,'verified');
 assert.equal(ok.verifiedByRole,'credit_risk_reviewer');
});

test('verified mitigation closure requires evidence, reviewer and valid timestamp',()=>{
 const base={id:'A-VER',linkedRiskId:'R-01',action:'Complete mitigation',owner:'Owner',dueDate:'2027-01-15',status:'verified_closed'};
 assert.throws(()=>createMitigationAction(base),/requires completion evidence, reviewer and timestamp/);
 assert.throws(()=>createMitigationAction({...base,completionEvidence:'DOC-1',verifiedBy:'reviewer',verifiedAt:'bad'}),/ISO 8601 timestamp/);
 assert.equal(createMitigationAction({...base,completionEvidence:'DOC-1',verifiedBy:'reviewer',verifiedAt:'2026-12-29T10:00:00Z'}).status,'verified_closed');
});

test('monitoring risk links are unique and reviewer timestamps require reviewer identity',()=>{
 const base={id:'M-UNIQ',caseReference:'CASE',indicator:'DSCR',observedValue:1,observationDate:'2026-12-29',sourceReference:'SRC',verificationStatus:'unverified',escalationOwner:'Owner',actionRequired:'Review'};
 assert.throws(()=>createMonitoringEvent({...base,linkedRiskIds:['R-1','R-1']}),/must be unique/);
 assert.throws(()=>createMonitoringEvent({...base,reviewedAt:'2026-12-29T10:00:00Z'}),/requires a reviewer identifier/);
});


test('lender waiver of a pre-drawdown condition requires a complete audit trail',()=>{
 const base={id:'P-WAIVE',facilityReference:'F',description:'Verify contract',rationale:'Repayment evidence',evidenceRequired:'Executed contract',verificationProcedure:'Confirm with counterparty',verificationOwner:'Credit reviewer',status:'waived_by_authorised_lender'};
 assert.throws(()=>createPreDrawdownCondition(base),/authorised lender representative/);
 const waived=createPreDrawdownCondition({...base,evidenceReference:'LENDER-WAIVER-01',verifiedBy:'authorised-lender-reviewer',verifiedByRole:'authorised_lender_representative',verifiedAt:'2026-12-29T12:00:00Z',auditNote:'Waiver recorded under lender authority.'});
 assert.equal(waived.status,'waived_by_authorised_lender');
 assert.equal(waived.verifiedByRole,'authorised_lender_representative');
});

test('resolved and closed monitoring alerts require reviewer, timestamp and resolution note',()=>{
 const base={id:'M-CLOSE',caseReference:'CASE',indicator:'Receivables ageing',observedValue:30,observationDate:'2026-12-29',sourceReference:'SRC',verificationStatus:'management_declared',escalationOwner:'Owner',actionRequired:'Review',alertState:'resolved'};
 assert.throws(()=>createMonitoringEvent(base),/requires reviewer, timestamp and resolution note/);
 assert.throws(()=>createMonitoringEvent({...base,reviewedBy:'reviewer',reviewedAt:'2026-12-29T12:00:00Z'}),/requires reviewer, timestamp and resolution note/);
 const resolved=createMonitoringEvent({...base,reviewedBy:'reviewer',reviewedAt:'2026-12-29T12:00:00Z',resolutionNote:'Evidence reviewed; variance resolved.'});
 assert.equal(resolved.alertState,'resolved');
});

test('pre-drawdown verification and waiver reject unauthorised reviewer roles',()=>{
 const base={id:'P-AUTH',facilityReference:'F',description:'Verify contract',rationale:'Repayment source',evidenceRequired:'Executed contract',verificationProcedure:'Independent confirmation',verificationOwner:'Credit reviewer',status:'verified',evidenceReference:'DOC-1',verifiedBy:'reviewer',verifiedAt:'2026-12-29T10:00:00Z'};
 assert.throws(()=>createPreDrawdownCondition(base),/authorised reviewer role/);
 assert.throws(()=>createPreDrawdownCondition({...base,verifiedByRole:'sales_user'}),/authorised reviewer role/);
 const waiver={...base,status:'waived_by_authorised_lender',verifiedByRole:'credit_risk_reviewer',auditNote:'Waiver recorded.'};
 assert.throws(()=>createPreDrawdownCondition(waiver),/authorised lender representative/);
 assert.equal(createPreDrawdownCondition({...waiver,verifiedByRole:'authorised_lender_representative'}).status,'waived_by_authorised_lender');
});

test('covenant, mitigation and monitoring lifecycle transitions require evidence and authorised human roles',()=>{
 const base={actor:'reviewer-01',evidenceReference:'SYN-EVIDENCE-01',reason:'Synthetic evidence supports the recorded transition.',transitionedAt:'2026-12-30T10:00:00Z'};
 const approved=createControlTransition({...base,controlType:'covenant',fromStatus:'proposed_not_approved',toStatus:'approved_pending_execution',actorRole:'authorised_lender_representative'});
 assert.equal(approved.automatedDecision,false);
 assert.throws(()=>createControlTransition({...base,controlType:'covenant',fromStatus:'proposed_not_approved',toStatus:'approved_pending_execution',actorRole:'credit_risk_reviewer'}),/authorised lender representative/);
 const closed=createControlTransition({...base,controlType:'mitigation',fromStatus:'implemented_pending_verification',toStatus:'verified_closed',actorRole:'credit_risk_reviewer'});
 assert.equal(closed.toStatus,'verified_closed');
 assert.throws(()=>createControlTransition({...base,controlType:'mitigation',fromStatus:'implemented_pending_verification',toStatus:'verified_closed',actorRole:'management_owner'}),/authorised reviewer/);
 const alert=createControlTransition({...base,controlType:'alert',fromStatus:'under_review',toStatus:'escalated',actorRole:'credit_risk_reviewer'});
 assert.equal(alert.toStatus,'escalated');
 assert.throws(()=>createControlTransition({...base,controlType:'alert',fromStatus:'resolved',toStatus:'closed_no_action',actorRole:'management_owner'}),/authorised lender representative/);
 assert.throws(()=>createControlTransition({...base,controlType:'covenant',fromStatus:'proposed_not_approved',toStatus:'active_monitoring',actorRole:'authorised_lender_representative'}),/not permitted/);
});
