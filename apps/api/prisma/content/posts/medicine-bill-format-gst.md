---
{
  "slug": "medicine-bill-format-gst",
  "title": "Medicine Bill Format with GST: What to Include",
  "metaTitle": "GST Medicine Bill Format: Required Fields",
  "metaDescription": "Fields a medicine bill needs under GST and the Drugs Rules, for retail and wholesale sale, with a sample layout and common billing errors.",
  "excerpt": "A medicine bill has to satisfy two laws at once: GST invoice rules and drug licence record rules.",
  "keyword": "medicine bill format with GST",
  "type": "REGULATORY_FAQ",
  "topic": "pricing-tax",
  "lang": "en",
  "answerSummary": "A GST medicine bill needs supplier name, address and GSTIN, serial number and date, buyer details where required, HSN code, description, quantity, taxable value, tax rate and amount, and signature. The Drugs Rules add the sale licence number, and batch, manufacturer and expiry for many sales. Wholesale bills must show the buyer's drug licence number.",
  "faq": [
    {
      "q": "Is batch number compulsory on a medical bill?",
      "a": "For wholesale sale, Rule 65(5) requires the batch number. For retail prescription supply of Schedule C, H and H1 drugs, the recorded particulars include manufacturer, batch and expiry. Printing batch and expiry on every line is the safest practice."
    },
    {
      "q": "Is the patient's name needed on a pharmacy bill?",
      "a": "For supply on prescription, the Drugs Rules require the patient's name and address and the prescriber's name and address in the register or numbered memo book. For an ordinary over the counter sale, GST rules ask for buyer details only in specified cases."
    },
    {
      "q": "How many HSN digits go on the invoice?",
      "a": "At least four digits for aggregate turnover up to ₹5 crore in the previous financial year and six above it, under Notification 78/2020-Central Tax. Some relaxation applies to business to consumer invoices of smaller taxpayers."
    },
    {
      "q": "What does a composition dealer issue?",
      "a": "A composition taxpayer issues a bill of supply, not a tax invoice, cannot collect GST from the customer and states that it is a composition taxable person not eligible to collect tax on supplies."
    },
    {
      "q": "Do I need e-invoicing for retail medicine bills?",
      "a": "E-invoicing is for notified taxpayers above the turnover threshold, mainly for business to business supplies and exports. Retail sales to consumers are not reported as e-invoices. Check the current notification for your turnover."
    }
  ],
  "sources": [
    { "title": "CBIC: CGST Rules, 2017, including Rule 46 and Rule 48", "url": "https://cbic-gst.gov.in/pdf/01062021-CGST-Rules-2017-Part-A-Rules.pdf" },
    { "title": "CDSCO: Drugs Rules, 1945, Rule 65", "url": "https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2022/drug_rules/Drugs%20Rules,%201945.pdf" },
    { "title": "GSTN advisory on HSN reporting (hosted by Maharashtra GST Department)", "url": "https://www.mahagst.gov.in/public/uploads/gstnadvisory/1760596735_345%20Reporting%20of%20HSN%20codes%20in%20Table%2012%20and%20list%20of%20documents%20in%20table%2013%20of%20GSTR%201%201A.pdf" }
  ]
}
---
## Which fields does GST require?

Rule 46 of the CGST Rules lists the particulars of a tax invoice:

1. Supplier's name, address and GSTIN.
2. A consecutive serial number of up to sixteen characters, unique for the financial year.
3. Date of issue.
4. Recipient's name, address and GSTIN if registered.
5. For an unregistered buyer, name and address when the value is ₹50,000 or more, or when the buyer asks.
6. HSN code and description.
7. Quantity and unit.
8. Total value and taxable value after discount.
9. Rate and amount of CGST, SGST or IGST.
10. Place of supply for inter-State sales, and delivery address if different.
11. Whether tax is payable on reverse charge.
12. Signature or digital signature.

E-invoices also carry a QR code with the invoice reference number.

## What do the Drugs Rules add?

| Sale type | Added particulars |
|---|---|
| Any retail sale | Dealer's name, address, sale licence number; memo serial number; drug name and quantity |
| Retail on prescription | Date, prescriber, patient, pharmacist's signature; manufacturer, batch, expiry for Schedule C, H and H1 |
| Wholesale | Seller's licence number; buyer's name, address and licence number; batch; manufacturer; competent person's signature |

Schedule H1 sales also go into a separate register kept for three years. See the [H1 register guide](/blog/schedule-h1-drugs-register).

## What does a sample layout look like?

Figures and names are illustrative.

| Item | HSN | Batch | Expiry | Qty | Taxable value | CGST 2.5% | SGST 2.5% | Total |
|---|---|---|---|---|---|---|---|---|
| Product A tablets, 10s | 3004 | A123 | 08/28 | 10 | ₹800.00 | ₹20.00 | ₹20.00 | ₹840.00 |
| Product B syrup, 100 ml | 3004 | B456 | 03/28 | 5 | ₹300.00 | ₹7.50 | ₹7.50 | ₹315.00 |

Header: trade name, address, GSTIN, drug licence numbers, invoice number and date, buyer block. Footer: total in figures, payment terms, signature.

Most medicines are taxed at 5% and a notified list is nil. Confirm each line against [GST on medicines](/blog/gst-on-medicines).

## Which errors are common?

- Showing only an MRP total on a registered buyer's bill, with no taxable value.
- Restarting or duplicating invoice numbers.
- Omitting the buyer's licence number on a wholesale bill.
- Using one HSN code for everything.
- Charging above MRP after adding tax.
- Editing a filed invoice instead of raising a [credit or debit note](/blog/credit-note-debit-note-pharma-returns).

## How is tax worked out from an inclusive price?

Retail prices include tax. At 5%, taxable value = price × 100 ÷ 105, and the balance is tax split equally into CGST and SGST for a sale within the State.

| Price charged | Taxable value | CGST | SGST |
|---|---|---|---|
| ₹105.00 | ₹100.00 | ₹2.50 | ₹2.50 |
| ₹63.00 | ₹60.00 | ₹1.50 | ₹1.50 |
| ₹525.00 | ₹500.00 | ₹12.50 | ₹12.50 |

If you give a discount at the time of sale, show it on the bill and calculate tax on the reduced amount.

## How should mixed and nil-rated items appear?

A pharmacy bill may carry 5% medicines, a nil-rated drug and a cosmetic at another rate. Give each line its own HSN and rate, and total tax rate-wise. Where taxable and exempt goods go to an unregistered buyer, Rule 46A allows a single invoice-cum-bill of supply.

## What should a counter check before handing over the bill?

1. Medicine dispensed matches the prescription in name and strength.
2. Batch and expiry on the bill match the pack.
3. Price does not exceed the MRP or current price list.
4. Prescription particulars are recorded where required.
5. Pharmacist's supervision and signature where required.

## How should a wrong or cancelled bill be handled?

Do not tear out or overwrite a numbered memo. Mark it cancelled, keep all copies and issue a new number. If the goods have left or the bill has been reported in a return, correct it with a credit or debit note instead. In software, give cancellation rights to a few users and review the cancellation list often, since unexplained cancellations attract questions from tax and drug officials alike. Note the reason on each.

Train every counter and billing user on these points, and sample a few bills each week against the prescription file and the stock records.

## How many copies and for how long?

For goods, Rule 48 provides for an original for the recipient, a duplicate for the transporter and a triplicate for the supplier. Wholesale memos are preserved for three years under the Drugs Rules, while GST records are generally kept longer. Keep whichever period is longest.

Good software enforces most of this; see the [software checklist](/blog/pharma-distribution-software-accounting). To check trade values on a line, use the [PTR and PTS calculator](/tools/ptr-pts-calculator).
