import { z } from "zod";

const variantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required"),
  options: z.array(z.string().trim().min(1)).min(1, "At least one option is required"),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must contain at least 2 characters"),
  description: z.string().trim().min(10, "Description must contain at least 10 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.string().trim().min(1, "Category is required"),
  subCategory: z.string().trim().optional().default(""),
  brand: z.string().trim().optional().default("Cartora"),
  images: z
    .array(
      z.string().trim().refine(
        (val) => val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"),
        "Each image must be a valid URL or path"
      )
    )
    .default([]),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  variants: z.array(variantSchema).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});
