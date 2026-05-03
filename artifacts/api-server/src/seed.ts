import { connectMongoDB } from "./lib/mongoose.js";
import { logger } from "./lib/logger.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

const products = [
  {
    name: "قميص كلاسيكي أبيض",
    description: "قميص قطني عالي الجودة بقصة كلاسيكية مريحة، مناسب للمناسبات الرسمية وغير الرسمية",
    price: 149,
    stock: 50,
    category: "Clothing",
    images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"],
    specifications: { المقاس: "M, L, XL, XXL", المادة: "100% قطن", اللون: "أبيض" },
  },
  {
    name: "جاكيت جينز كاجوال",
    description: "جاكيت جينز عصري بتصميم أنيق، مثالي للإطلالات اليومية",
    price: 299,
    stock: 30,
    category: "Clothing",
    images: ["https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=500"],
    specifications: { المقاس: "S, M, L, XL", المادة: "دنيم", اللون: "أزرق فاتح" },
  },
  {
    name: "سماعات لاسلكية Pro",
    description: "سماعات بلوتوث عالية الجودة مع خاصية إلغاء الضوضاء النشطة وبطارية تدوم 30 ساعة",
    price: 899,
    stock: 20,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
    specifications: { البلوتوث: "5.0", عمر_البطارية: "30 ساعة", مقاومة_الماء: "IPX4", الوزن: "250 جرام" },
  },
  {
    name: "ساعة ذكية Sport",
    description: "ساعة ذكية متعددة الوظائف لتتبع اللياقة البدنية مع شاشة AMOLED",
    price: 1299,
    stock: 15,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500"],
    specifications: { الشاشة: "AMOLED 1.4 بوصة", مقاومة_الماء: "5ATM", GPS: "مدمج", البطارية: "7 أيام" },
  },
  {
    name: "ايفون 15 Pro",
    description: "هاتف آبل الرائد مع شريحة A17 Pro وكاميرا احترافية بدقة 48 ميجابيكسل",
    price: 4999,
    stock: 10,
    category: "Electronics",
    images: ["https://images.unsplash.com/photo-1695048133142-1a20484bce71?w=500"],
    specifications: { المعالج: "A17 Pro", الذاكرة: "256GB", الكاميرا: "48MP", الشاشة: "6.1 بوصة Super Retina XDR" },
  },
  {
    name: "كريم مرطب للوجه",
    description: "كريم مرطب فاخر بمستخلصات طبيعية يمنح بشرتك نعومة وإشراقة طوال اليوم",
    price: 189,
    stock: 60,
    category: "Beauty",
    images: ["https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500"],
    specifications: { الحجم: "50 مل", نوع_البشرة: "جميع أنواع البشرة", مكونات_رئيسية: "حمض الهيالورونيك، فيتامين E" },
  },
  {
    name: "أحمر شفاه ماكياج فاخر",
    description: "أحمر شفاه بتركيبة مرطبة وألوان مشبعة تدوم طوال اليوم",
    price: 129,
    stock: 45,
    category: "Beauty",
    images: ["https://images.unsplash.com/photo-1586495777744-4e6232bf2178?w=500"],
    specifications: { الثبات: "12 ساعة", التركيبة: "مرطبة وخفيفة", الألوان_المتاحة: "12 لون" },
  },
  {
    name: "مكنسة كهربائية ذكية",
    description: "مكنسة كهربائية لاسلكية بقوة شفط عالية ومؤشر ذكي للبطارية",
    price: 799,
    stock: 12,
    category: "Home",
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500"],
    specifications: { القوة: "25000 Pa", البطارية: "60 دقيقة", الوزن: "1.5 كجم", الفلتر: "HEPA" },
  },
  {
    name: "مجموعة أواني طهي",
    description: "طقم أواني طهي من الستانلس ستيل عالي الجودة مكون من 10 قطع",
    price: 599,
    stock: 8,
    category: "Home",
    images: ["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500"],
    specifications: { المادة: "ستانلس ستيل 18/10", عدد_القطع: "10", متوافق_مع: "جميع أنواع الطباخات" },
  },
  {
    name: "مصباح LED ذكي",
    description: "مصباح LED قابل للتحكم بالألوان عبر التطبيق أو الصوت",
    price: 89,
    stock: 100,
    category: "Home",
    images: ["https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=500"],
    specifications: { القدرة: "9 واط", الألوان: "16 مليون لون", التوافق: "Alexa, Google Home", العمر_الافتراضي: "25000 ساعة" },
  },
];

async function seed() {
  await connectMongoDB();

  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    await Product.insertMany(products);
    logger.info(`Seeded ${products.length} products`);
  } else {
    logger.info("Products already seeded, skipping");
  }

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
