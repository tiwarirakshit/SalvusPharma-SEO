---
{
  "slug": "ptr-pts-meaning-margin-calculation",
  "title": "PTR and PTS Meaning: Formula and Margin Calculation",
  "metaTitle": "PTR and PTS in Pharma: Meaning and Formula",
  "metaDescription": "PTR is price to retailer and PTS is price to stockist. See the GST-inclusive MRP formula, worked examples, DPCO 16% method and scheme effect.",
  "excerpt": "How to move from a GST-inclusive MRP to PTR and PTS, with every step shown.",
  "keyword": "PTR and PTS calculation",
  "type": "ARTICLE",
  "topic": "pricing-tax",
  "lang": "en",
  "answerSummary": "PTR is the price at which a retailer buys; PTS is the price at which a stockist buys. Remove GST from MRP first: net price = MRP ÷ 1.05 at 5% GST. With assumed margins of 20% retailer and 10% stockist, PTR = net × 0.80 and PTS = PTR × 0.90, both before GST.",
  "faq": [
    {
      "q": "What is the PTR formula?",
      "a": "PTR = [MRP ÷ (1 + GST rate)] × (1 − retailer margin). For an MRP of ₹105 at 5% GST with a 20% retailer margin, the price before GST is ₹100 and the PTR is ₹80 before GST, or ₹84 with GST."
    },
    {
      "q": "What is the PTS formula?",
      "a": "PTS = PTR × (1 − stockist margin). With a PTR of ₹80 and a 10% stockist margin, PTS is ₹72 before GST, or ₹75.60 with 5% GST."
    },
    {
      "q": "Are 20% and 10% margins fixed by law?",
      "a": "No. They are a common trade assumption for brands outside price control. DPCO 2013 uses 16% of PTR as retailer margin when fixing ceiling prices. Your supplier's agreement decides the actual figures, so get them in writing."
    },
    {
      "q": "Is margin calculated on MRP including GST?",
      "a": "It should be calculated on the price before GST, because tax is passed to the government. Some traders quote margin on MRP including GST, which gives a different PTR. Ask which basis a price list uses."
    },
    {
      "q": "How does a 10+1 scheme change the price?",
      "a": "You pay for 10 units and receive 11, so the effective rate is the unit price × 10 ÷ 11. At a PTR of ₹80 the effective cost is ₹72.73 per unit before GST."
    }
  ],
  "sources": [
    {
      "title": "Department of Pharmaceuticals: Drugs (Prices Control) Order, 2013, consolidated up to 25.05.2023",
      "url": "https://www.pharma-dept.gov.in/sites/default/files/2.DPCO%20inclusive%20of%20all%20ammendments%20Pg%201-76.pdf"
    },
    {
      "title": "CBIC GST ready reckoner: CGST rates on goods as on 22.09.2025 (copy of Notifications 9/2025 and 10/2025-Central Tax (Rate))",
      "url": "https://a2ztaxcorp.net/wp-content/uploads/2025/09/CBIC-GST-Ready-Reckoner-indicating-updated-Central-Goods-and-Services-Tax-CGST-rates-on-goods.pdf"
    },
    {
      "title": "GST Council: FAQ on the 56th meeting decisions",
      "url": "https://gstcouncil.gov.in/sites/default/files/2025-09/faq.pdf"
    }
  ]
}
---
## What do PTR, PTS and MRP mean?

MRP is the maximum retail price printed on the pack, inclusive of all taxes. PTR is the price to retailer, the rate at which a chemist buys. PTS is the price to stockist, the rate at which a stockist or distributor buys from the company or its carrying and forwarding agent.

The goods move from company to stockist at PTS, from stockist to retailer at PTR, and from retailer to patient at not more than MRP.

## What assumptions does this calculation use?

| Item | Value assumed here |
|---|---|
| GST rate | 5% |
| Retailer margin | 20% of the price before GST |
| Stockist margin | 10% of PTR |
| Basis | All trade prices stated before GST |

The margins are assumptions for brands outside price control, not legal rates. Change them to match your agreement.

## How do you calculate PTR and PTS step by step?

1. Remove GST from MRP: net price = MRP ÷ 1.05.
2. PTR = net price × (1 − 0.20).
3. PTS = PTR × (1 − 0.10).
4. Add 5% GST to get the invoice value at each stage.

Do not subtract 5% from the MRP. On ₹105, 5% of MRP is ₹5.25, but the tax inside the price is ₹5.00.

### Example 1: MRP ₹105

- Net price: 105 ÷ 1.05 = ₹100.00
- PTR: 100.00 × 0.80 = ₹80.00 (with GST ₹84.00)
- PTS: 80.00 × 0.90 = ₹72.00 (with GST ₹75.60)

### Example 2: MRP ₹150

- Net price: 150 ÷ 1.05 = ₹142.86
- PTR: 142.86 × 0.80 = ₹114.29 (with GST ₹120.00)
- PTS: 114.29 × 0.90 = ₹102.86 (with GST ₹108.00)

| MRP | Net of GST | PTR | PTS | Retailer gross margin | Stockist gross margin |
|---|---|---|---|---|---|
| ₹60.00 | ₹57.14 | ₹45.71 | ₹41.14 | ₹11.43 | ₹4.57 |
| ₹105.00 | ₹100.00 | ₹80.00 | ₹72.00 | ₹20.00 | ₹8.00 |
| ₹150.00 | ₹142.86 | ₹114.29 | ₹102.86 | ₹28.57 | ₹11.43 |
| ₹472.50 | ₹450.00 | ₹360.00 | ₹324.00 | ₹90.00 | ₹36.00 |

Values are rounded to two decimals. Billing software may round per line, so totals can differ by a few paise.

## Where does GST go in the chain?

Take Example 1. The stockist pays ₹3.60 GST to the company. It charges ₹4.00 to the retailer and, after input tax credit, deposits the ₹0.40 difference. The retailer's sale at ₹105 contains ₹5.00 of tax, so it deposits ₹1.00 after credit. This assumes regular registered taxpayers eligible for credit. Composition taxpayers are treated differently.

## How is price controlled stock different?

For scheduled formulations, DPCO 2013 adds 16% on the price to retailer. That is a markup, so reverse it by dividing:

Highest PTR at MRP = net price ÷ 1.16

At MRP ₹150, this gives 142.86 ÷ 1.16 = ₹123.15, compared with ₹114.29 under the 20% assumption above. Actual PTR can be set lower by the company. See [DPCO and NPPA price control](/blog/dpco-nppa-price-control).

## Is margin the same as markup?

No. Margin is profit as a share of the selling price. Markup is profit as a share of the purchase price. Using Example 1 before GST:

| Stage | Buys at | Sells at | Profit | Margin | Markup |
|---|---|---|---|---|---|
| Stockist | ₹72.00 | ₹80.00 | ₹8.00 | 10.00% | 11.11% |
| Retailer | ₹80.00 | ₹100.00 | ₹20.00 | 20.00% | 25.00% |

Two people can both say "20%" and mean different rupee amounts. A 20% margin on a net price of ₹100 gives a PTR of ₹80. A 20% markup on PTR gives a PTR of 100 ÷ 1.20 = ₹83.33. State the basis in writing.

## How do you work backwards from a purchase rate?

Sometimes you know the rate offered and want the MRP it implies. With the same assumptions:

1. PTR = PTS ÷ 0.90.
2. Price before GST = PTR ÷ 0.80.
3. MRP = price before GST × 1.05.

So a PTS of ₹36 gives a PTR of ₹40, a net price of ₹50 and an MRP of ₹52.50. Use this to check whether a quoted rate leaves room for the trade margins you expect at the printed MRP.

## How do schemes change your real margin?

A 10+1 scheme means you pay for 10 and receive 11. At a PTR of ₹80, the effective cost is 80 × 10 ÷ 11 = ₹72.73. If you sell each unit at the full net price of ₹100, gross margin rises from 20% to 27.27%. Cash discounts, freight, expiry losses and credit cost pull the other way. Ask how schemes are billed and taxed, since GST treatment depends on how the invoice is drawn.

## What should you confirm with the supplier?

Before you rely on any calculation, ask these questions and keep the answers with your price list:

1. Are PTR and PTS quoted before or after GST?
2. Is retailer margin taken off the net price, added on PTR, or worked on MRP?
3. What stockist margin applies, and is it the same for every product?
4. Are scheme goods shown on the invoice, and at what value?
5. Is the product a scheduled formulation with a ceiling price?

A difference in any one of these changes the rupee figure, even when the headline percentage is the same.

## What does this mean for a franchise partner?

A PCD franchise partner usually buys at a net rate quoted by the company and sells at PTR. Gross margin per unit is PTR minus your landed cost, before promotion, samples, transport and unsold stock. Get the net rate list, tax basis and scheme terms in writing, and compare them against your expected monthly offtake. Read [PCD franchise cost and investment](/blog/pcd-pharma-franchise-cost-investment) alongside these figures.

Try your own numbers in the [PTR and PTS calculator](/tools/ptr-pts-calculator), check the current rate in [GST on medicines](/blog/gst-on-medicines), or [contact us](/contact) to ask for a price list.
