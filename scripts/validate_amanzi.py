#!/usr/bin/env python3
"""Dependency-free static checks for the Amanzi Africa public site and admin workflows."""
from html import unescape
from pathlib import Path
from urllib.parse import quote, urlsplit
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
results = []

def read(path):
    file_path = ROOT / path
    if not file_path.is_file():
        raise FileNotFoundError(f"Missing required file: {path}")
    return file_path.read_text(encoding="utf-8")

def check(name, passed):
    results.append((name, bool(passed)))
    print(f"{'PASS' if passed else 'FAIL'}  {name}")

index = read("index.html")
apply_html = read("apply.html")
apply_js = read("apply.js")
client_portal = read("client-portal.html")
admin_portal = read("portal.html")
admin_js = read("portal.js")
internal_html = read("internal-reports.html")
internal_js = read("internal-reports.js")
readiness = read("readiness-assessment.html")
sql = read("supabase/sql/internal_assessment_reports.sql")

cards = re.findall(r'<details class="service-card[^"]*">(.*?)</details>', index, re.S)
titles = []
for card in cards:
    match = re.search(r'class="service-title">([^<]+)', card)
    titles.append(unescape(match.group(1).strip()) if match else "")

options = {
    unescape(value).strip()
    for value in re.findall(r'<option(?:\s+value="[^"]*")?>(.*?)</option>', apply_html, re.S)
}
check("Seven product cards are expandable", len(cards) == 7 and all("<summary>" in card for card in cards))
check(
    "Each product links to its matching preselected enquiry",
    len(titles) == 7 and all(
        title and f"apply.html?service={quote(title, safe='')}" in cards[i] and title in options
        for i, title in enumerate(titles)
    )
)
check(
    "Fundraising includes grants, concessional loans and investment",
    len(cards) == 7 and all(term in cards[6].lower() for term in ("grants", "concessional", "investment"))
)
check("Client login remains separate from administrator login",
      'data-portal-mode="client"' in client_portal and 'data-portal-mode="admin"' in admin_portal)
check("Existing administrator workspace and data loading are retained",
      "function workspaceShell" in admin_js and "async function loadWorkspaceData" in admin_js)
check("Private document and Drive import functions remain present",
      "uploadClientDocument" in admin_js and "client-documents" in admin_js and "attachGoogleDriveImport" in admin_js
      and 'src="drive-import.js"' in admin_portal)
check("Administrator dashboard links to internal reports",
      'href="internal-reports.html"' in admin_js and ".aa-nav .aa-nav-link" in admin_js)
check("Internal reports page loads its dedicated assets",
      'href="internal-reports.css"' in internal_html and 'src="internal-reports.js"' in internal_html)
check("Internal report page verifies administrator role",
      'data.role !== "admin"' in internal_js and "client.auth.signOut()" in internal_js)
check("Readiness assessment continues to the enquiry form",
      "apply.html?service=" in readiness and "requestedService" in apply_js)
check("Readiness assessment has 15 questions", len(re.findall(r'\["', readiness)) == 15)

weights = [int(value) for value in re.findall(r'\["[^"]+",(\d+)\]', internal_js)]
check("Both report scoring models total 100",
      len(weights) == 11 and sum(weights[:5]) == 100 and sum(weights[5:]) == 100)
check("Unassessed report domains can remain blank", "select.required = false;" in internal_js)
check("Internal report register loads client labels before report records",
      internal_js.index("await loadAssessmentClients();") < internal_js.index("await loadSavedAssessments();"))
check("Internal report content is rendered as text rather than untrusted HTML",
      "node.textContent = value" in internal_js and "li.textContent = domain.name" in internal_js
      and "li.textContent = typeof entry" in internal_js)
check("Report status changes recover from connection failures",
      "catch (error) {\n    button.disabled = false;" in internal_js)
check("Public enquiry form requires consent and excludes document uploads",
      'id="consent" required' in apply_html and 'type="file"' not in apply_html
      and "consent: true" in apply_js)
check("Internal report tables have no direct anon/authenticated access",
      "revoke all on amanzi_internal.internal_assessments from public,anon,authenticated" in sql
      and "revoke all on amanzi_internal.internal_assessment_audit_log from public,anon,authenticated" in sql)
check("Privileged report RPCs include explicit administrator checks",
      len(re.findall(r"auth\.uid\(\) is null or not exists", sql, re.I)) >= 5)

# Catch missing local page, script, stylesheet and image references before release.
pages = ["index.html", "apply.html", "client-portal.html", "portal.html",
         "internal-reports.html", "readiness-assessment.html"]
missing = []
for page in pages:
    source = read(page)
    for reference in re.findall(r'(?:href|src)="([^"]+)"', source):
        parsed = urlsplit(reference)
        path = unescape(parsed.path)
        if not path or path.startswith("#") or parsed.scheme or path.startswith("//"):
            continue
        if not (ROOT / path).is_file():
            missing.append(f"{page} -> {path}")
check("All local page, script, stylesheet and asset references resolve", not missing)
if missing:
    for item in missing:
        print("  MISSING", item)

# Browser-facing code must never contain server-side Supabase secrets.
frontend = ["portal.js", "internal-reports.js", "apply.js", "drive-import.js"]
secret_pattern = re.compile(r"SUPABASE_SERVICE_ROLE_KEY|sb_secret_|service_role[\"']", re.I)
private_key_pattern = re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")
secret_findings = []
for path in frontend:
    source = read(path)
    if secret_pattern.search(source) or private_key_pattern.search(source):
        secret_findings.append(path)
check("No service-role keys or private-key material in browser scripts", not secret_findings)
if secret_findings:
    print("  REVIEW", ", ".join(secret_findings))

# Use the runner's Node.js parser; no npm packages or external services are needed.
js_files = ["script.js", "apply.js", "portal.js", "internal-reports.js", "drive-import.js"]
syntax_failures = []
for path in js_files:
    result = subprocess.run(["node", "--check", str(ROOT / path)], capture_output=True, text=True)
    if result.returncode:
        syntax_failures.append((path, result.stderr.strip()))
check("All browser JavaScript files pass Node syntax checks", not syntax_failures)
for path, error in syntax_failures:
    print(f"  SYNTAX {path}: {error}")

failed = [name for name, passed in results if not passed]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed.")
if failed:
    print("Failed checks:", "; ".join(failed))
    sys.exit(1)
