import { getSupabaseAdmin } from "../src/lib/supabase.js";

const SAMPLE_PRODUCTS = [
  {
    name: "Studio Wireless ANC Headphones",
    brand: "SoundCraft",
    category: "Electronics",
    sub_category: "Audio",
    price: 4999,
    stock: 18,
    is_featured: true,
    variants: [{ name: "Color", options: ["Forest Matte", "Warm Sand"] }],
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80",
    ],
    description:
      "Active noise-cancelling over-ear wireless headphones with 35-hour battery life, soft memory foam ear cushions, and USB-C fast charging.",
  },
  {
    name: "Mechanical Tactile Keyboard 75%",
    brand: "KeyForge",
    category: "Electronics",
    sub_category: "Peripherals",
    price: 3499,
    stock: 14,
    is_featured: false,
    variants: [{ name: "Switch", options: ["Tactile Brown", "Linear Red"] }],
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900&q=80",
    ],
    description:
      "Compact 75% mechanical keyboard with hot-swappable switches, PBT keycaps, and multi-device Bluetooth/wired connectivity.",
  },
  {
    name: "Smart Ambient Desk Lamp",
    brand: "Lumina",
    category: "Electronics",
    sub_category: "Smart Home",
    price: 2199,
    stock: 22,
    is_featured: true,
    variants: [],
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&q=80",
    ],
    description:
      "Dimmable architectural desk lamp with warm-to-cool color temperature presets and flicker-free LED illumination for reading and work.",
  },
  {
    name: "Organic Linen Relaxed Overshirt",
    brand: "Everloom",
    category: "Fashion",
    sub_category: "Outerwear",
    price: 2499,
    stock: 25,
    is_featured: true,
    variants: [{ name: "Size", options: ["S", "M", "L", "XL"] }],
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=80",
    ],
    description:
      "Breathable 100% organic linen overshirt tailored with natural corozo buttons and relaxed everyday drape.",
  },
  {
    name: "Tailored Merino Crewneck Knit",
    brand: "Everloom",
    category: "Fashion",
    sub_category: "Knitwear",
    price: 2899,
    stock: 12,
    is_featured: false,
    variants: [{ name: "Size", options: ["S", "M", "L"] }],
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80",
    ],
    description:
      "Fine-gauge merino wool crewneck sweater designed for lightweight warmth across seasons.",
  },
  {
    name: "Classic Suede Court Sneakers",
    brand: "Stride",
    category: "Fashion",
    sub_category: "Footwear",
    price: 3799,
    stock: 9,
    is_featured: false,
    variants: [{ name: "UK Size", options: ["7", "8", "9", "10"] }],
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&q=80",
    ],
    description:
      "Minimal low-top court sneakers crafted with brushed suede uppers and cushioned natural rubber cupsoles.",
  },
  {
    name: "Handcrafted Stoneware Pour-Over Set",
    brand: "Clay & Kiln",
    category: "Home & Living",
    sub_category: "Kitchen",
    price: 1599,
    stock: 20,
    is_featured: true,
    variants: [],
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=80",
    ],
    description:
      "Wheel-thrown matte stoneware coffee dripper and matching carafe for clean, balanced morning brews.",
  },
  {
    name: "Woven Cotton Waffle Throw Blanket",
    brand: "Hearth",
    category: "Home & Living",
    sub_category: "Textiles",
    price: 1899,
    stock: 16,
    is_featured: false,
    variants: [{ name: "Color", options: ["Ivory", "Sage"] }],
    images: [
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=900&q=80",
    ],
    description:
      "Soft pre-washed cotton waffle throw blanket sized generously for sofas, reading corners, and beds.",
  },
  {
    name: "Minimalist Field Chrono Watch",
    brand: "Horology Co.",
    category: "Accessories",
    sub_category: "Watches",
    price: 5499,
    stock: 4,
    is_featured: false,
    variants: [{ name: "Strap", options: ["Tan Leather", "Olive Nylon"] }],
    images: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=900&q=80",
    ],
    description:
      "Brushed 40mm stainless steel field watch featuring sapphire crystal glass, luminous markers, and 5 ATM water resistance.",
  },
  {
    name: "Full-Grain Everyday Tote Bag",
    brand: "Carrywell",
    category: "Accessories",
    sub_category: "Bags",
    price: 3299,
    stock: 11,
    is_featured: false,
    variants: [],
    images: [
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900&q=80",
    ],
    description:
      "Structured everyday tote with padded 15-inch laptop sleeve, brass hardware, and reinforced shoulder straps.",
  },
  {
    name: "Botanical Cedar & Vetiver Serum",
    brand: "Verda",
    category: "Beauty",
    sub_category: "Skincare",
    price: 1299,
    stock: 30,
    is_featured: false,
    variants: [],
    images: [
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&q=80",
    ],
    description:
      "Lightweight plant-derived hydrating facial serum with squalane, niacinamide, and soothing botanical extracts.",
  },
  {
    name: "Artisan Shea & Bergamot Hand Cream",
    brand: "Verda",
    category: "Beauty",
    sub_category: "Body Care",
    price: 749,
    stock: 35,
    is_featured: false,
    variants: [],
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&q=80",
    ],
    description:
      "Fast-absorbing nourishing hand balm enriched with unrefined shea butter and cold-pressed bergamot oil.",
  },
];

async function seedProducts() {
  try {
    const supabase = getSupabaseAdmin();
    let inserted = 0;
    let skipped = 0;

    for (const item of SAMPLE_PRODUCTS) {
      const { data: existing, error: checkError } = await supabase
        .from("products")
        .select("id")
        .eq("name", item.name)
        .maybeSingle();

      if (checkError) throw new Error(checkError.message);

      if (existing) {
        skipped++;
        continue;
      }

      const { error: insertError } = await supabase
        .from("products")
        .insert({ ...item, is_active: true });

      if (insertError) throw new Error(insertError.message);
      inserted++;
    }

    console.log(
      `Seed complete: ${inserted} products inserted, ${skipped} existing products preserved.`
    );
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  }
}

seedProducts();
