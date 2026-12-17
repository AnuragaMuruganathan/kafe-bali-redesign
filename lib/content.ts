export const LINKS = {
  order: "https://order.kafe-bali.com/",
  gofood: "https://gofood.co.id/bali/restaurant/kafe-ubud-hanoman-d5fdf5d6-9d06-4a99-b7ec-0b2787c593d6",
  grab: "https://food.grab.com/id/en/restaurant/kafe-ubud-hanoman-delivery/6-C2AATEUZNY4CTE",
  maps: "https://www.google.co.id/maps/place/KAFE/@-8.5140138,115.2600789,16z/data=!4m5!3m4!1s0x0:0x9f81e5b6c6de53e6!8m2!3d-8.5140987!4d115.2641559",
  waBook: "https://api.whatsapp.com/send?phone=6281907118242",
  waDelivery: "https://api.whatsapp.com/send?phone=6282145813300",
  instagram: "https://www.instagram.com/kafe_ubud/",
  facebook: "https://www.facebook.com/kafeubud/",
  tripadvisor: "https://www.tripadvisor.com/Restaurant_Review-g297701-d1182717-Reviews-KAFE_Ubud-Ubud_Gianyar_Regency_Bali.html",
  garden: "https://yogisgardenbali.com/",
  roadtrip: "https://kafe-bali.com/roadtrip-kafe-uluwatu/",
  pavo: "https://pavobali.com/",
};

export const NAV = [
  { id: "story", label: "Our story" },
  { id: "menu", label: "Menu" },
  { id: "juices", label: "Juices" },
  { id: "farm", label: "Farm" },
  { id: "reviews", label: "Reviews" },
  { id: "evenings", label: "Evenings" },
  { id: "delivery", label: "Delivery" },
];

/** Shown in the Evenings section until the end of `lastDay`, Bali time. Update both for the next season. */
export const HOLIDAY = {
  title: "Holiday specials, 25 and 26 December",
  text: "Roasted turkey with a small plate, two sides, pan gravy and dessert. 450K, or 325K vegetarian. Dine in or delivered.",
  lastDay: "2026-12-26",
};

const pdf = (p: string) => `https://kafe-bali.com/wp-content/uploads/2025/03/${p}.pdf`;

export type Dish = { name: string; note: string; price: string; tag?: string };
export type Category = { id: string; label: string; time?: string; image: string; pos?: string; alt: string; pdf: string; dishes: Dish[] };

/** Names, descriptions, prices (thousand rupiah) and dietary tags come from kafe-bali.com/kafe-menu */
export const MENU: Category[] = [
  {
    id: "breakfast", label: "Breakfast", time: "7 am to 11 am", image: "breakfast", pos: "50% 58%", alt: "Smoothie bowl with papaya, granola, coconut and strawberries", pdf: pdf("KAFE-Menu-BREAKFAST-A4-240710"),
    dishes: [
      { name: "Smashed Avocado Toast", note: "Salsa, sprouts and a poached egg", price: "75" },
      { name: "Rucola Pesto Scramble", note: "Baby rucola and parmesan on sourdough", price: "70" },
      { name: "Mexican Breakfast Wrap", note: "Eggs, cheddar, guacamole, black beans", price: "75" },
      { name: "Buckwheat Pancakes", note: "Berry compote and sour cream", price: "85", tag: "Gluten free" },
      { name: "Bubur Injin", note: "Black rice pudding, homemade coconut milk", price: "50", tag: "Vegan" },
      { name: "Immunity Booster", note: "Orange, banana, papaya, pineapple, maca", price: "60", tag: "Vegan" },
    ],
  },
  {
    id: "bowls", label: "Salads & bowls", image: "bowls", pos: "50% 60%", alt: "Bowl of soba noodles, avocado, tofu, greens and lemon", pdf: pdf("KAFE-Menu-MAINS-A3-250318"),
    dishes: [
      { name: "Meg’s Big Salad Bowl", note: "Tofu-tempe crunch and toasted seeds", price: "105", tag: "Vegan" },
      { name: "Kale Detox Salad", note: "Avocado, poached beets, moringa, nuts", price: "95", tag: "Vegan" },
      { name: "Rainbow Buddha", note: "Brown rice, beet, tofu, tahini lemon", price: "85", tag: "Vegan" },
      { name: "Sesame Crusted Ahi Tuna", note: "Wakame, edamame, spicy mayo, furikake", price: "150" },
      { name: "Mezze Plate", note: "Hummus, babaganoush, tabouli, feta, pita", price: "100" },
      { name: "Kitcheree", note: "Lentils and brown rice, ginger, turmeric", price: "75", tag: "Vegan" },
    ],
  },
  {
    id: "indonesian", label: "Indonesian & Asian", image: "indonesian", pos: "62% 50%", alt: "Red rice nasi goreng with prawn crackers, held in two hands", pdf: pdf("KAFE-Menu-MAINS-A3-250318"),
    dishes: [
      { name: "Kafe Red Rice Nasi Goreng", note: "Our signature, with roasted cashews", price: "65" },
      { name: "Kafe Mie Goreng", note: "Noodles and fried egg in sesame soy", price: "70" },
      { name: "Soto Ayam", note: "Chicken noodle soup, sambal, red rice", price: "90" },
      { name: "Tempe Cashew Nut Curry", note: "Balinese curry, served with red rice", price: "85", tag: "Vegan" },
      { name: "Pad Thai", note: "Tofu, sprouts, cilantro, cashews", price: "85" },
      { name: "Crunchy Tempe & Tofu Chips", note: "A duo of spicy Balinese sambals", price: "50", tag: "Vegan" },
    ],
  },
  {
    id: "burgers", label: "Burgers & wraps", image: "burger", pos: "45% 50%", alt: "Burger in a black sesame bun with potato wedges", pdf: pdf("KAFE-Menu-MAINS-A3-250318"),
    dishes: [
      { name: "Vegan Burger", note: "Mushroom, cashew and chickpea patty", price: "95", tag: "Vegan" },
      { name: "Kafe Burger", note: "Grilled beef wagyu and all the fixins", price: "135" },
      { name: "Buttermilk Chicken Burger", note: "Cayenne mayo and cabbage coleslaw", price: "135" },
      { name: "Tandoori Chicken Wrap", note: "Eggplant bharta, raita, mint chutney", price: "95" },
      { name: "California Burrito", note: "Black beans, brown rice, guacamole", price: "95" },
      { name: "Falafel Wrap", note: "Tahini, babaganoush, salad greens", price: "95" },
    ],
  },
  {
    id: "desserts", label: "Desserts", image: "dessert", pos: "50% 55%", alt: "Round chocolate cake with dried orange and mint on a glass plate", pdf: pdf("KAFE-Menu-MAINS-A3-250318"),
    dishes: [
      { name: "Lime Meringue Pie", note: "Toasted meringue top", price: "50" },
      { name: "Vegan Key Lime Tart", note: "Cashew, pistachio, dates, almond crust", price: "55", tag: "Vegan, gluten free" },
      { name: "Almond Chocolate Cake", note: "With orange peel and dates", price: "50" },
      { name: "Raw Cheesecake", note: "Chocolate or mixed berry", price: "65", tag: "Vegan" },
      { name: "Organic Mulberry Pie", note: "Topped with whipped cream", price: "50" },
      { name: "Homemade Gelato", note: "Chocolate, vanilla or salted caramel", price: "30" },
    ],
  },
  {
    id: "kids", label: "Kids", image: "kids", pos: "46% 50%", alt: "Crispy chicken strips and fries with a pot of dipping sauce", pdf: pdf("KAFE-Menu-KIDS-A4-240710"),
    dishes: [
      { name: "Baby Fish or Chicken & Chips", note: "Crispy, with honey mustard BBQ sauce", price: "85" },
      { name: "Kid Sized Nasi Goreng", note: "Red rice with chicken or tofu", price: "75" },
      { name: "Mini Grilled Chicken Plate", note: "With broccoli or green beans", price: "75" },
      { name: "Baby Pizza Margherita", note: "Small, or large for 100", price: "60" },
      { name: "Mini Spaghetti", note: "Tomato sauce, or butter and cheese", price: "65" },
      { name: "Mini Nachos", note: "With cheese only, salsa on request", price: "75" },
    ],
  },
  {
    id: "coffee", label: "Coffee", image: "coffee", pos: "68% 50%", alt: "Cappuccino with latte art in a blue cup", pdf: pdf("KAFE-Menu-DRINKS-A4-250318"),
    dishes: [
      { name: "Flat White", note: "Hot or iced", price: "37" },
      { name: "Kopi Tubruk", note: "Traditional Balinese coffee", price: "20" },
      { name: "Cardamon Kopi", note: "Kopi tubruk with the spice of India", price: "27" },
      { name: "Cocoa Nut Latte", note: "Espresso, milk, cocoa and hazelnut", price: "55" },
      { name: "Java Golden Latte", note: "Spices with your choice of milk", price: "47" },
      { name: "Balinese Jamu", note: "Tamarind, turmeric, coconut water", price: "38" },
    ],
  },
];

export const JUICES = [
  { name: "Green Healer", mix: "Kale, parsley, spinach, apple and cucumber", bg: "#d3dfc3", deep: "#2c5a13", bright: "#6f9c2a" },
  { name: "Oasis Antioxidant", mix: "Jicama, watermelon, pear, Bali’s grape and basil", bg: "#f0cdc9", deep: "#a3152f", bright: "#dd4455" },
  { name: "Sunset", mix: "Strawberry, pear and Bali oranges", bg: "#f5d3b5", deep: "#cc3d10", bright: "#f27a2c" },
  { name: "Golden Glow", mix: "Turmeric, pineapple, ginger and lime", bg: "#f3dd9f", deep: "#cf7d00", bright: "#f7b313" },
];

export const REVIEWS = [
  { title: "I felt at home here!", text: "Loved this place so much we went every day. We had two picky kids and they ate more food here than anywhere else, even ordered seconds.", by: "cazzbazz7, Sydney" },
  { title: "KAFE is an Ubud institution!", text: "Everyone there knows each other and you’re bound to run into familiar faces. Don’t be surprised if you soon become a regular.", by: "Irrinaldi, New York" },
  { title: "A must!", text: "Oh Kafe, I dream about your mezze plate. I stayed in Ubud for a month and Kafe quickly became one of my staples for all meals.", by: "pmaclennan, San Francisco" },
];
