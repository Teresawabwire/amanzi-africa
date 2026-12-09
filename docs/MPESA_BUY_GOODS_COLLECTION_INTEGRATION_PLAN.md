# M-PESA Buy Goods Till — Customer Collection Integration Plan

**Status:** Technical planning note; no live payment integration or credentials have been configured.  
**Purpose:** Enable Amanzi Africa clients to pay for services through Amanzi's existing M-PESA Buy Goods Till, with payment confirmation and reconciliation in the Amanzi client/admin workflows.

## 1. API product decision

Amanzi needs **customer-to-business collections**: a client pays Amanzi for a service.

Safaricom's Buy Goods merchant guide describes the Till as a customer collection service and says API integration can automate customer payment processing and reconciliation. Daraja lists **Customer-to-Business (C2B)** and **Business Buy Goods** as separate API products. Safaricom's M-PESA Business Payment guide classifies **Buy Goods under B2B** as sending funds from one business shortcode to another Buy Goods store number.

**Implementation rule:** Do not select the Business Buy Goods API for customer checkout. The documented B2B Buy Goods flow is an outbound business-to-business payment, not a customer paying Amanzi. Amanzi needs a customer-to-business collection product.

The likely integration paths to confirm with Safaricom are:

1. **C2B collection and confirmation** for clients who pay the Till from their M-PESA menu. Confirm whether the existing Till can be registered for the required C2B validation/confirmation callbacks.
2. **M-PESA Express / STK Push** for a website checkout prompt. Ask Safaricom to confirm whether the current Till is eligible for a customer-initiated Buy Goods STK Push and the exact supported transaction type and shortcode values. Do not hard-code a transaction type until Safaricom confirms it for this Till.

Safaricom must confirm the exact Daraja product, shortcode arrangement and production eligibility before implementation. If the Till cannot support the desired STK Push flow, retain a C2B/manual Till payment route with automated confirmation where supported.

## 2. Safaricom onboarding questions

Confirm with Safaricom M-PESA Business/API Support:

- The Till number and, if applicable, its Store Number and Head Office shortcode.
- Whether this Till is enabled for Daraja integration and customer collection callbacks.
- Whether C2B v2 registration is supported for this Till.
- Whether STK Push / M-PESA Express supports this Buy Goods Till, including the required transaction type and shortcode values.
- Whether the Till requires a separate Business Till or merchant integration activation.
- Required company KYC, application forms, API roles, callback registration and production approval.
- Applicable merchant charges and settlement/reporting arrangements.

Official starting points:
- [Safaricom Daraja 3.0](https://developer.safaricom.co.ke/)
- [Daraja Customer-to-Business API](https://developer.safaricom.co.ke/apis/customer-to-business)
- [Daraja Business Buy Goods API](https://developer.safaricom.co.ke/apis/BusinessBuyGoods)
- [Safaricom M-PESA Buy Goods merchant guide](https://www.safaricom.co.ke/images/Downloads/Buy-goods-guides.pdf)
- [Safaricom M-PESA Business Payment guide — B2B Buy Goods payments](https://www.safaricom.co.ke/images/Downloads/M-PESA-bulk-payment-b2c.pdf)

## 3. Amanzi payment flow

1. Client selects an approved service and receives a server-created payment reference.
2. Amanzi creates a **pending** payment record linked to the client, service, invoice/engagement and expected KES amount.
3. The client pays through the Safaricom-approved C2B or STK Push flow.
4. Safaricom sends the server callback to an HTTPS endpoint.
5. The server validates the shortcode/Till, amount, transaction identifiers and relevant payment reference; it does not trust a browser success message or customer screenshot as proof of payment.
6. A verified transaction updates the payment record and the correct client/service record. The client and authorised administrator can then see the confirmed payment status.
7. Transactions that cannot be matched safely go to an exception/reconciliation queue for authorised review.

## 4. Payment record and callback controls

Each payment record should include:

- Internal payment ID and unique Amanzi reference.
- Client ID, service ID and invoice/engagement reference.
- Expected amount and currency (KES).
- Payment channel and Till/shortcode.
- Safaricom request/checkout identifier where applicable.
- M-PESA receipt/transaction ID, transaction time and callback payload reference.
- Status: pending, paid, failed, cancelled, reversed/refunded or exception.
- Created, updated and reconciled timestamps.

Controls:

- Keep API keys, secrets and passkeys in server-side environment secrets only; never commit them to Git or expose them to browser code.
- Never request, collect or store a client's M-PESA PIN.
- Make callback processing idempotent: a repeated callback must not create a second payment or duplicate receipt.
- Match the exact shortcode/Till and amount. Use a unique payment reference where the approved flow supports one.
- A Buy Goods menu payment may not carry a unique invoice reference. Do not match on amount alone; use available transaction identifiers and payer/time context, with manual exception handling where confidence is insufficient.
- Do not mark an engagement paid from the browser redirect alone.
- Keep an auditable record of reversals and refunds; do not silently overwrite a paid transaction.
- Reconcile callback records against Safaricom statements/transaction queries and Amanzi's payment register.

## 5. Sandbox test plan

Before any live payment is enabled, test:

- Successful payment and correct client/service allocation.
- Client cancellation and failed/expired request.
- Callback delay, callback retry and duplicate callback.
- Incorrect amount, shortcode or reference.
- Duplicate payment attempt and replayed transaction ID.
- Payment arriving after the checkout session expires.
- Unmatched payment and authorised manual reconciliation.
- Reversal/refund handling and audit trail.
- Callback endpoint unavailable, then Safaricom retry/reconciliation.
- Receipt generation only after verified funds are recorded.

## 6. Release gates

- [ ] Safaricom confirms the correct collection API product for Amanzi's specific Till.
- [ ] Company/Till/API onboarding and production approval are complete.
- [ ] Sandbox integration and test cases pass.
- [ ] Secrets are stored server-side and callback endpoint uses HTTPS.
- [ ] Payment matching, duplicate prevention, exceptions and reconciliation pass QA.
- [ ] Finance/admin process for reversals, refunds and receipts is agreed.
- [ ] Live activation is separately authorised by Amanzi.

**No live credentials, Till transactions or production payment changes are part of this planning note.**
