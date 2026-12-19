// Everything the owner might change lives here.
window.TRIVIA_CONFIG = {
  // Fourthwall product links (hidden until play.delvald.com is live; the non -2 history/cape/philly products are superseded).
  mugUrl: {
    history: "https://delval-dry-goods-shop.fourthwall.com/products/the-daily-mug-today-in-history-2",
    cape: "https://delval-dry-goods-shop.fourthwall.com/products/cape-cod-daily-trivia-mug-2",
    philly: "https://delval-dry-goods-shop.fourthwall.com/products/philadelphia-est-1682-trivia-mug-2",
    "19067": "https://delval-dry-goods-shop.fourthwall.com/products/19067-daily-trivia-mug-morrisville-yardley",
    basketball: "https://delval-dry-goods-shop.fourthwall.com/products/philadelphia-basketball-daily-trivia-mug",
  },
  // SHA-256 (hex) of the lower-case secret word printed near each mug's handle.
  secretHash: {
    history: "c8dee78f8c7b466c881847accc196998bad00e2b96c5ef913dfbe454d3807c96",
    cape: "641d2598337e92ca9aff4893b10889a7201f7979dc06984a7051a1177859113e",
    "19067": "b3a051683a6f986451d03b8784e459ac99b9b64d438e16de9c7bbf67906adf00",
    philly: "11200346abd5cfcac51590112eec3ddacb3f0b4c87e7747ae75e3954f8e3d0c4",
    basketball: "1fd6202c9bb335c65040575f892b4b9269651729adf08036bf11bc4694d9421d",
  },
  // Cloudflare Web Analytics token (Cloudflare dashboard > Analytics & Logs > Web Analytics).
  // Leave empty to load no analytics at all.
  cfBeaconToken: "",
  editions: {
    history: { title: "The Daily Mug", sub: "Today in History", mug: "Get The Daily Mug" },
    cape: { title: "Cape Cod Daily", sub: "One Cape question a day", mug: "Get the Cape Cod mug" },
    "19067": { title: "19067 Daily", sub: "Morrisville · Yardley · one question a day", mug: "Get the 19067 mug" },
    philly: { title: "Philadelphia Daily", sub: "Est. 1682 · one question a day", mug: "Get the Est. 1682 mug" },
    basketball: { title: "Philadelphia Basketball", sub: "One hoops question a day", mug: "Get the Philadelphia Basketball mug" },
  },
};
