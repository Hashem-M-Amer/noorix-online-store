import { connectMongoDB } from "./lib/mongoose.js";
import { logger } from "./lib/logger.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

const products = [
  {
    name: { ar: "قميص كلاسيكي أبيض", en: "Classic White Shirt" },
    description: { 
      ar: "قميص قطني عالي الجودة بقصة كلاسيكية مريحة، مناسب للمناسبات الرسمية وغير الرسمية", 
      en: "High-quality cotton shirt with a comfortable classic fit, suitable for formal and casual occasions" 
    },
    price: 149,
    stock: 50,
    category: "Clothing",
    images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"],
    specifications: { ar: { المقاس: "M, L, XL, XXL", المادة: "100% قطن", اللون: "أبيض" }, en: { Size: "M, L, XL, XXL", Material: "100% Cotton", Color: "White" } },
  },
  {
    name: { ar: "جاكيت جينز كاجوال", en: "Casual Denim Jacket" },
    description: { 
      ar: "جاكيت جينز عصري بتصميم أنيق، مثالي للإطلالات اليومية", 
      en: "Modern denim jacket with an elegant design, perfect for daily looks" 
    },
    price: 299,
    stock: 30,
    category: "Clothing",
    images: ["https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=500"],
    specifications: { ar: { المقاس: "S, M, L, XL", المادة: "دنيم", اللون: "أزرق فاتح" }, en: { Size: "S, M, L, XL", Material: "Denim", Color: "Light Blue" } },
  },
  {
    name: { ar: "سماعات لاسلكية Pro", en: "Wireless Headphones Pro" },
    description: { 
      ar: "سماعات بلوتوث عالية الجودة مع خاصية إلغاء الضوضاء النشطة وبطارية تدوم 30 ساعة", 
      en: "High-quality Bluetooth headphones with active noise cancellation and a 30-hour battery life" 
    },
    price: 899,
    stock: 20,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
    specifications: { ar: { البلوتوث: "5.0", عمر_البطارية: "30 ساعة", الوزن: "250 جرام" }, en: { Bluetooth: "5.0", Battery_Life: "30 hours", Weight: "250g" } },
  },
  {
    name: { ar: "ساعة ذكية Sport", en: "Smart Watch Sport" },
    description: { 
      ar: "ساعة ذكية متعددة الوظائف لتتبع اللياقة البدنية مع شاشة AMOLED", 
      en: "Multi-functional smart watch for fitness tracking with an AMOLED screen" 
    },
    price: 1299,
    stock: 15,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"],
    specifications: { ar: { الشاشة: "AMOLED 1.4 بوصة", GPS: "مدمج", البطارية: "7 أيام" }, en: { Screen: "AMOLED 1.4 inch", GPS: "Built-in", Battery: "7 days" } },
  },
  {
    name: { ar: "ايفون 15 Pro", en: "iPhone 15 Pro" },
    description: { 
      ar: "هاتف آبل الرائد مع شريحة A17 Pro وكاميرا احترافية بدقة 48 ميجابيكسل", 
      en: "Apple's flagship phone with A17 Pro chip and a professional 48MP camera" 
    },
    price: 4999,
    stock: 10,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=500"],
    specifications: { ar: { المعالج: "A17 Pro", الذاكرة: "256GB", الكاميرا: "48MP" }, en: { Processor: "A17 Pro", Memory: "256GB", Camera: "48MP" } },
  },
  {
    name: { ar: "كريم مرطب للوجه", en: "Moisturizing Face Cream" },
    description: { 
      ar: "كريم مرطب فاخر بمستخلصات طبيعية يمنح بشرتك نعومة وإشراقة طوال اليوم", 
      en: "Luxurious moisturizing cream with natural extracts that gives your skin softness and radiance all day" 
    },
    price: 189,
    stock: 60,
    category: "Beauty",
    images: ["https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500"],
    specifications: { ar: { الحجم: "50 مل", نوع_البشرة: "جميع أنواع البشرة" }, en: { Volume: "50ml", Skin_Type: "All skin types" } },
  },
];

async function seed() {
  await connectMongoDB();

  await Product.deleteMany({});
  await Product.insertMany(products);
  logger.info(`Seeded ${products.length} products`);

  const adminExists = await User.findOne({ email: "admin@store.com" });
  if (!adminExists) {
    await User.create({
      name: "مدير المتجر",
      email: "admin@store.com",
      password: "admin123",
      role: "admin",
    });
    logger.info("Admin user created: admin@store.com / admin123");
  }

  const customerExists = await User.findOne({ email: "customer@store.com" });
  if (!customerExists) {
    await User.create({
      name: "أحمد العميل",
      email: "customer@store.com",
      password: "customer123",
      role: "customer",
    });
    logger.info("Customer user created: customer@store.com / customer123");
  }

  logger.info("Seed complete");
  process.exit(0);
}

seed().catch((err) => {
  logger.error({ err }, "Seed failed");
  process.exit(1);
});
