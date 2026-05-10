import { PrismaClient, Category, Unit } from '@prisma/client'

const prisma = new PrismaClient()

const items: { name: string; category: Category; unit: Unit }[] = [
  // PRODUCE
  { name: 'Banana', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Zucchini Green', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Pepper Green Bell', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Pepper Red Bell', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Bell Peppers Rainbow 3ct', category: 'PRODUCE', unit: 'PACK' },
  { name: 'Strawberries', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Avocado Pack of 5', category: 'PRODUCE', unit: 'PACK' },
  { name: 'Avocado', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Grapes Red Seedless', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Grapes Green Seedless', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Kiwi', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Lime', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Lemon', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Green Onion', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Mushrooms Cremini', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Mushrooms Whole White', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Carrots Organic Whole 2lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Potatoes Yellow 5lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Potatoes Mini Yellow', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Apple Royal Gala 3lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Cucumber English', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Broccoli Florets', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Beets', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Butternut Squash', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Jalapeño Hot Peppers', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Fresh Dill', category: 'PRODUCE', unit: 'EACH' },

  // DAIRY & EGGS
  { name: 'Eggs Large White 12ct', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Eggs Large White 30ct', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Butter Salted', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Butter Unsalted', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Sour Cream', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Whipping Cream 33%', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Cream Cheese', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cream Cheese Herb & Garlic', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Extra Mature Cheddar', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Medium Cheddar Block', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Medium Cheddar Armstrong', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Havarti Slices', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Cheese Shredded Pizza Mozzarella', category: 'DAIRY_AND_EGGS', unit: 'BAG' },
  { name: 'Cheese Parmesan', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Parmesan Shredded', category: 'DAIRY_AND_EGGS', unit: 'BAG' },
  { name: 'Cheese Feta Greek Style', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Goat Original', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Ricotta', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Halloumi', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Boursin Garlic & Fine Herbs', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Probiotic Vanilla Activia', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Drinkable Strawberry', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Drinkable Vanilla', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Silk Oat Coffee Creamer Vanilla', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Silk Almond Coffee Creamer Vanilla', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Silk Oat Milk Original', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },

  // MEAT & DELI
  { name: 'Pork Tenderloin Fresh', category: 'MEAT_AND_DELI', unit: 'EACH' },
  { name: 'Pork Shoulder Roast Boneless', category: 'MEAT_AND_DELI', unit: 'EACH' },
  { name: 'Pork Meatballs Italian Style', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Ground Pork Lean', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Bacon Naturally Smoked', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Wieners Gluten Free', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Pepperoni Toppings', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Pepperoni Turkey', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Salami Hungarian', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Prosciutto', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Prosciutto Sliced', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Mortadella Gluten Free Sliced', category: 'MEAT_AND_DELI', unit: 'PACK' },

  // BAKERY & BREAD
  { name: 'White Bread', category: 'BAKERY_AND_BREAD', unit: 'LOAF' },
  { name: 'Hamburger Buns Extra Soft', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Hamburger Buns', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Brioche Milk Rolls', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Bagels Original', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Bagels Cheese', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'English Muffins Plain', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Naan Garlic Stone Baked', category: 'BAKERY_AND_BREAD', unit: 'PACK' },

  // PANTRY / DRY GOODS
  { name: 'Flour Whole Wheat All-Purpose', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Rice Thai Jasmine', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Rice Jasmine 1.81kg', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Pasta Spaghetti', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Macaroni & Cheese Original Kraft', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Macaroni & Cheese Shells White Cheddar Annies', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Couscous Pearls', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Peanut Butter Smooth Natural', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Jam Strawberry Traditional', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Walnuts Chopped', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Walnuts California Halves', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Cashews Roasted Salted', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Nutritional Yeast', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Chive Rings Dehydrated', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Mandarin Orange Segments', category: 'PANTRY_DRY_GOODS', unit: 'CAN' },
  { name: 'Milk Chocolate Raisins', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Sushi Nori Roasted Seaweed Sheets', category: 'PANTRY_DRY_GOODS', unit: 'PACK' },

  // CONDIMENTS & SAUCES
  { name: 'Mayonnaise Real', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Miracle Whip Olive Oil', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Hellmanns Egg-Free Plant-Based', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Ranch Dressing', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Plum Sauce', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: "Ketchup French's", category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Pickles Garlic Dill', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Pickles Baby Dill', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Sweet Green Relish', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Olives Manzanilla Sliced Green', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Olives Sliced Black', category: 'CONDIMENTS_AND_SAUCES', unit: 'CAN' },
  { name: 'Roasted Red Peppers', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Roasted Red Pepper Dip', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Hummus Original', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Hummus Roasted Red Pepper', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Hummus Dill Pickle', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Pizza Sauce Traditional', category: 'CONDIMENTS_AND_SAUCES', unit: 'CAN' },
  { name: 'Pesto Sauce Green', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Soy Sauce Kikkoman', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Soy Sauce Gluten Free VH', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Lemon Juice ReaLemon', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Sauce Mix Green Peppercorn', category: 'CONDIMENTS_AND_SAUCES', unit: 'PACK' },
  { name: 'Thai Red Curry Kit', category: 'CONDIMENTS_AND_SAUCES', unit: 'PACK' },

  // SNACKS & CRACKERS
  { name: 'Crackers Toppables', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Crackers Triscuit Rosemary Olive Oil', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Crackers Vinta Roasted Red Pepper', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Pretzel Sticks', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Tortilla Chips Bite-Size Round', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chips All Dressed Rippled', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chips Sweet Chili Sour Cream Kettle', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Veggie Straws Sea Salt', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Snack Mix Original', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Popcorn Microwave Butter Lovers', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Bear Paws Chocolate Chip Cookies', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Yogurt Covered Pretzels', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chocolatey Covered Pretzels', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'GoGo Squeeze Apple No Sugar Added', category: 'SNACKS_AND_CRACKERS', unit: 'PACK' },
  { name: 'Corn Puffs Buttery', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Granola Cereal Harvest Crunch', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },

  // FROZEN FOODS
  { name: 'Blueberries Cultivated IQF 1.75kg', category: 'FROZEN_FOODS', unit: 'BAG' },
  { name: 'French Fries Bistro Straight Cut', category: 'FROZEN_FOODS', unit: 'BAG' },
  { name: 'Mini Pizza Pepperoni Bacon', category: 'FROZEN_FOODS', unit: 'BOX' },
  { name: 'Beef Burgers Frozen', category: 'FROZEN_FOODS', unit: 'PACK' },
  { name: 'Cauliflower Pizza Crust Gluten Free', category: 'FROZEN_FOODS', unit: 'PACK' },

  // BEVERAGES
  { name: 'Ginger Ale Canada Dry 12-pack', category: 'BEVERAGES', unit: 'PACK' },
  { name: 'Sparkling Water Grapefruit Bubly 12-pack', category: 'BEVERAGES', unit: 'PACK' },
  { name: 'Orange Juice 100% 1L', category: 'BEVERAGES', unit: 'CARTON' },

  // CLEANING & HOUSEHOLD
  { name: 'Toilet Paper Royale 30 Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Toilet Paper Great Value 30 Family Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Paper Towels ECO Jumbo Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Napkins ECO 500ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Compostable Dinner Plates 40ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Dishwashing Pacs 60ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'BOX' },
  { name: 'Plastic Wrap Refill Roll', category: 'CLEANING_AND_HOUSEHOLD', unit: 'ROLL' },
  { name: 'Plastic Storage Bin 14L', category: 'CLEANING_AND_HOUSEHOLD', unit: 'EACH' },
  { name: 'Food Storage Containers Sistema 3-pack', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },

  // PERSONAL CARE
  { name: 'Mouthwash Sensitive Mint Colgate', category: 'PERSONAL_CARE', unit: 'BOTTLE' },
  { name: 'Toothbrush Value Pack 6ct', category: 'PERSONAL_CARE', unit: 'PACK' },
  { name: 'Toothbrushes Kids 4-pack', category: 'PERSONAL_CARE', unit: 'PACK' },
  { name: 'Nail Polish Remover Strengthening', category: 'PERSONAL_CARE', unit: 'BOTTLE' },
  { name: 'Epsom Salts 4kg', category: 'PERSONAL_CARE', unit: 'BAG' },
]

async function main() {
  console.log(`Seeding ${items.length} items...`)

  for (const item of items) {
    await prisma.item.upsert({
      where: { name: item.name },
      update: {},
      create: {
        name: item.name,
        category: item.category,
        unit: item.unit,
      },
    })
  }

  console.log('Seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
