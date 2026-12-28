---
{
  "slug": "ptr-pts-kya-hota-hai",
  "title": "PTR और PTS क्या होता है? Margin निकालने का आसान तरीका",
  "metaTitle": "PTR और PTS क्या है? Margin Calculation हिंदी",
  "metaDescription": "PTR और PTS का मतलब, MRP से GST हटाकर margin निकालने का formula, दो worked examples और DPCO वाली scheduled दवाइयों का फ़र्क आसान हिंदी में।",
  "excerpt": "PTR retailer का और PTS stockist का खरीद भाव है। GST सहित MRP से दोनों कैसे निकलते हैं, उदाहरण के साथ समझें।",
  "keyword": "PTR PTS kya hota hai",
  "type": "ARTICLE",
  "topic": "pricing-tax",
  "lang": "hi",
  "translationOf": "ptr-pts-meaning-margin-calculation",
  "answerSummary": "PTR यानी Price to Retailer वह भाव है जिस पर chemist माल खरीदता है। PTS यानी Price to Stockist वह भाव है जिस पर stockist खरीदता है। दोनों आम तौर पर GST के बिना लिखे जाते हैं। MRP में GST शामिल होता है, इसलिए पहले GST अलग करें, फिर तय retailer और stockist margin लगाएँ।",
  "faq": [
    {
      "q": "PTR का full form क्या है?",
      "a": "PTR का full form Price to Retailer है। यह वह rate है जिस पर retailer या chemist को दवा बेची जाती है। GST आम तौर पर इसके ऊपर invoice में अलग जुड़ता है।"
    },
    {
      "q": "PTS और PTR में क्या फ़र्क है?",
      "a": "PTS वह rate है जिस पर stockist को माल मिलता है, और PTR वह rate है जिस पर stockist आगे retailer को बेचता है। दोनों के बीच का अंतर stockist का gross margin है।"
    },
    {
      "q": "क्या retailer margin हमेशा 20% होता है?",
      "a": "नहीं। 20% और 10% trade में इस्तेमाल होने वाली commercial धारणाएँ हैं, कानून नहीं। DPCO की scheduled दवाइयों में ceiling price तय करते समय PTR पर 16% retailer margin लिया जाता है।"
    },
    {
      "q": "MRP से PTR कैसे निकालें?",
      "a": "5% GST वाली दवा में MRP को 1.05 से भाग देकर GST के बिना value निकालें। अगर retailer margin उस value पर 20% तय है, तो उसे 0.80 से गुणा करें। यही PTR होगा।"
    },
    {
      "q": "Scheme मिलने पर असली rate कैसे निकालें?",
      "a": "10 पर 1 free जैसी scheme में कुल दिया पैसा कुल मिली units से भाग दें। इससे प्रति unit effective cost निकलती है। GST और credit note की शर्तें invoice पर मिलाएँ।"
    }
  ],
  "sources": [
    {
      "title": "NPPA: Drugs (Prices Control) Order, 2013 with amendments",
      "url": "https://nppa.gov.in/storage/uploads/pdf/DPCO-inclusive-of-all-ammendmentscompressedpdf-6f9edc1bf7c000eb02b7eee6c180b527.pdf"
    },
    {
      "title": "GST Council: FAQ on the 56th GST Council rate changes",
      "url": "https://gstcouncil.gov.in/sites/default/files/2025-09/faq.pdf"
    }
  ]
}
---
## MRP, PTR और PTS में क्या फ़र्क है?

दवा company से मरीज़ तक कई हाथों से गुज़रती है और हर स्तर पर rate अलग होता है।

| Term | पूरा नाम | कौन किससे |
|---|---|---|
| MRP | Maximum Retail Price | मरीज़ से ली जाने वाली अधिकतम कीमत, सभी taxes सहित |
| PTR | Price to Retailer | retailer का खरीद भाव |
| PTS | Price to Stockist | stockist का खरीद भाव |

सबसे आम गलती यह है कि लोग GST सहित MRP पर सीधे percentage लगा देते हैं। पहले GST अलग करें। September 2025 के बाद ज़्यादातर दवाइयों पर GST 5% है और कुछ तय life-saving दवाइयों पर nil। अपने product का rate HSN से मिलाएँ।

## MRP से PTR और PTS कैसे निकालें?

नीचे की धारणाएँ सिर्फ़ उदाहरण के लिए हैं: GST 5%, retailer margin 20% और stockist margin 10%। Retailer का 20% GST-रहित MRP value पर और stockist का 10% PTR पर लिया गया है। आपकी company का तरीका अलग हो सकता है।

MRP ₹105 (GST सहित) लें:

1. GST के बिना value = 105 ÷ 1.05 = ₹100.00
2. PTR = 100 × (1 - 0.20) = ₹80.00
3. PTS = 80 × (1 - 0.10) = ₹72.00

| स्तर | GST के बिना rate | 5% GST सहित | Gross margin |
|---|---|---|---|
| Stockist की खरीद (PTS) | ₹72.00 | ₹75.60 | |
| Retailer की खरीद (PTR) | ₹80.00 | ₹84.00 | stockist: ₹8.00 |
| मरीज़ (MRP) | ₹100.00 | ₹105.00 | retailer: ₹20.00 |

अपने आँकड़े [PTR PTS calculator](/tools/ptr-pts-calculator) में डालकर मिलाएँ।

## Margin on selling price और markup on cost में क्या अंतर है?

₹80 में खरीदकर ₹100 में बेचने पर ₹20 बचता है। बिक्री value के हिसाब से यह 20% margin है। खरीद cost के हिसाब से यही 25% markup है। Supplier "20% margin" कहे तो पूछें कि किस value पर। यह एक सवाल आपका हिसाब सही रखता है।

## DPCO वाली scheduled दवाइयों में क्या होता है?

Drugs (Prices Control) Order, 2013 में retailer margin को price to retailer के percentage के रूप में परिभाषित किया गया है, और scheduled formulations की ceiling price तय करते समय 16% लिया जाता है। यानी यहाँ 16% PTR के ऊपर है, MRP में से घटाव नहीं। GST ceiling price के ऊपर लागू होता है।

उदाहरण के लिए मान लें MRP ₹100 (5% GST सहित), retailer के लिए PTR पर 16%, और wholesaler के लिए PTS पर 8%। Wholesaler वाला 8% सिर्फ़ इस उदाहरण की धारणा है।

1. GST के बिना value = 100 ÷ 1.05 = ₹95.24
2. PTR = 95.24 ÷ 1.16 = ₹82.10
3. PTS = 82.10 ÷ 1.08 = ₹76.02

Scheduled दवा का MRP notified ceiling price और लागू GST से ऊपर नहीं हो सकता। Current ceiling price NPPA की notification से देखें। Price control का पूरा विषय [DPCO और NPPA वाले लेख](/blog/dpco-nppa-price-control) में है।

## Margin उल्टी दिशा से कैसे जाँचें?

कभी invoice पर PTR लिखा होता है और आपको देखना होता है कि margin कितना बन रहा है। तरीका आसान है:

1. MRP से GST अलग करें।
2. उसमें से GST-रहित PTR घटाएँ। यह rupee में gross margin है।
3. इस रकम को GST-रहित MRP value से भाग दें, तो selling value पर margin मिलेगा।
4. इसी रकम को PTR से भाग दें, तो cost पर markup मिलेगा।

ऊपर के पहले उदाहरण में ₹20 को ₹100 से भाग देने पर 20% और ₹80 से भाग देने पर 25% आता है। दो companies की price list तुलना करते समय दोनों में एक ही तरीका लगाएँ। एक का rate GST सहित और दूसरे का GST के बिना हो, तो सीधी तुलना गलत नतीजा देगी।

Nil rate वाली दवा में GST अलग करने का step नहीं लगता। वहाँ MRP से सीधे हिसाब करें, पर पहले invoice और notification से पक्का करें कि वह product सच में nil rate में है।

## Scheme और discount से effective rate कैसे बदलता है?

मान लें PTR ₹80 है और "10 पर 1 free" scheme है। आप ₹800 देकर 11 units पाते हैं, तो प्रति unit effective cost ₹72.73 हुई (GST अलग)। Scheme वाला माल समय पर न बिके तो यह फ़ायदा expiry में चला जाता है। Scheme के लिए ज़रूरत से ज़्यादा stock न भरें।

## Invoice पर क्या मिलाएँ?

- MRP, PTR या PTS, और GST rate
- Batch number, expiry और quantity
- Free quantity और cash discount अलग-अलग दिख रहे हैं या नहीं
- HSN code, देखें [HSN codes वाला लेख](/blog/hsn-codes-for-medicines)
- Expiry और breakage पर credit note की शर्त

GST की गणना पर शक हो तो CA से पूछें, और [GST on medicines](/blog/gst-on-medicines) पढ़ें। [Product list](/products) के किसी item का rate लिखित में [contact page](/contact) से माँगें।

## Gross margin से net कमाई अलग क्यों है?

ऊपर के ₹20 या ₹8 gross margin हैं। इनमें से किराया, वेतन, delivery, उधार का ब्याज, expiry और टूट-फूट निकलती है। Order देने से पहले पूछें कि यह product महीने में कितनी बार घूमेगा। कम margin वाला तेज़ product कई बार ज़्यादा margin वाले रुके हुए product से बेहतर रहता है।
