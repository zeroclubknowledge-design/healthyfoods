/** Real food photos (Unsplash, free to use) shown on the home page until the admin uploads meal photos. */
const u = (id: string, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`

export const STOCK_FOOD = [
  { name: "Garden power bowl", photo: u("1512621776951-a57141f2eefd") },
  { name: "Rainbow salad", photo: u("1546069901-ba9599a7e63c") },
  { name: "Avocado grain bowl", photo: u("1490645935967-10de6ba17061") },
  { name: "Fresh greens plate", photo: u("1540189549336-e6e99c3679fe") },
  { name: "Hearty vegetable soup", photo: u("1547592180-85f173990554") },
  { name: "Grilled chicken plate", photo: u("1504674900247-0877df9cc836") },
]
