'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'hasibu-lite.js'), 'utf8');

test('Hasibu Lite print stylesheet preserves the layout hardening safeguards', () => {
  assert.match(source, /table-layout:fixed/);
  assert.match(source, /overflow-wrap:anywhere/);
  assert.match(source, /break-inside:avoid/);
  assert.match(source, /page-break-inside:avoid/);
  assert.match(source, /break-before:page/);
  assert.match(source, /page-break-before:always/);
  assert.match(source, /button\{display:none!important\}/);
  assert.match(source, /print-color-adjust:exact/);
});


test('Hasibu Lite uses the exact official logo master at the top right', () => {
  assert.match(source, /assets\/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER\.webp/);
  assert.match(source, /\.first-page-logo\{float:right;width:30mm;height:auto/);
  assert.match(source, /max-height:16mm;object-fit:contain/);
});

test('Hasibu Lite formal report typography is Garamond 12pt', () => {
  assert.match(source, /body\{font:12pt Garamond/);
  assert.match(source, /header b\{align-self:flex-end;font:12pt Garamond/);
});


test('Hasibu Lite displays signed net operating working capital without clamping negative values', () => {
  assert.ok(source.includes('<strong>${fmt(net)}</strong>'));
  assert.doesNotMatch(source, /fmt\(Math\.max\(0,net\)\)/);
});



test('Hasibu Lite passes the declared reporting period into the calculation engine', () => {
  assert.match(source, /calculateWorkingCapitalCycle\(\{\.\.\.v,periodStart:f\.elements\.periodStart\.value,periodEnd:f\.elements\.periodEnd\.value\}\)/);
  assert.match(source, /Reporting period: \$\{esc\(metrics\.periodStart\)\} to \$\{esc\(metrics\.periodEnd\)\}/);
  assert.match(source, /\$\{metrics\.periodDays\} days/);
});

test('Hasibu Lite reports five-day throughput equivalents without implying cash release', () => {
  assert.match(source, /metrics\.fiveDayReceivablesThroughputEquivalent/);
  assert.match(source, /metrics\.fiveDayInventoryThroughputEquivalent/);
  assert.match(source, /metrics\.fiveDayPayablesThroughputEquivalent/);
  assert.match(source, /Illustrative five-day throughput equivalents/);
  assert.doesNotMatch(source, /v\.(?:sales|cogs|purchases)\/365\*5/);
  assert.doesNotMatch(source, /could release about/);
});

test('Hasibu Lite runtime passes period dates to the engine and renders engine-derived throughput values', () => {
  const vm = require('node:vm');
  let clickHandler;
  let engineInput;
  let rendered = '';
  const form = { elements: {
    periodStart:{value:'2023-07-01'}, periodEnd:{value:'2024-06-30'},
    cogs:{value:'24000000'}, sales:{value:'36000000'}, purchases:{value:'20000000'},
    inventory:{value:'3500000'}, receivables:{value:'4000000'}, payables:{value:'2000000'},
    businessName:{value:'Synthetic Test Ltd'}, businessType:{value:'Agribusiness'},
    fundingPurpose:{value:'Stock and inventory'}
  }};
  const status = {textContent:'YOUR REPORT IS READY'};
  const results = {querySelector:()=>({textContent:status.textContent})};
  const document = {getElementById:(id)=>id==='ccc-form'?form:id==='hasibu-download'?{addEventListener:(name,fn)=>{clickHandler=fn;}}:id==='ccc-results'?results:null};
  const win = {document:{open(){},write(value){rendered=value;},close(){} }};
  const window = {
    location:{origin:'https://example.test'},
    open:()=>win,
    AmanziFinancialEngine:{calculateWorkingCapitalCycle:(input)=>{
      engineInput=input;
      return {periodStart:input.periodStart,periodEnd:input.periodEnd,periodDays:366,inventoryDays:53.4,receivableDays:40.6,payableDays:36.5,cashConversionCycle:57.5,netOperatingWorkingCapital:5500000,fiveDayReceivablesThroughputEquivalent:491803.28,fiveDayInventoryThroughputEquivalent:327868.85,fiveDayPayablesThroughputEquivalent:273224.04};
    }},
    AmanziHasibuGuidance:{buildGuidance:()=>({facility:'Illustrative only',tenor:'Subject to cash flow',practices:['Maintain records'],interpretation:'Synthetic interpretation'})}
  };
  vm.runInNewContext(source,{document,window,Intl,Date,Number,String});
  assert.equal(typeof clickHandler,'function');
  clickHandler();
  assert.equal(engineInput.periodStart,'2023-07-01');
  assert.equal(engineInput.periodEnd,'2024-06-30');
  assert.match(rendered,/Reporting period: 2023-07-01 to 2024-06-30 \(366 days\)/);
  assert.match(rendered,/Five-day receivables throughput equivalent: Ksh\s*491,803/);
  assert.doesNotMatch(rendered,/could release about/);
});


test('Hasibu Lite uses approved first-page and continuation A4 stationery with sequential print page numbers', () => {
  assert.match(source, /@page\\{size:A4;margin:36mm 22mm 32mm 22mm/);
  assert.match(source, /assets\\/letterhead\\/amanzi-letterhead-continuation\\.png/);
  assert.match(source, /@page:first\\{background-image:url\\('assets\\/letterhead\\/amanzi-letterhead-first-page\\.png'\\)/);
  assert.match(source, /@bottom-right\\{content:counter\\(page\\)/);
  assert.match(source, /@page:first\\{[^}]*@bottom-right\\{content:""\\}/);
  assert.match(source, /<img class="first-page-logo" src="assets\\/AMANZI_AFRICA_OFFICIAL_LOGO_MASTER\\.webp"/);
  assert.doesNotMatch(source, /<header>/);
  assert.doesNotMatch(source, /<footer>/);
});
