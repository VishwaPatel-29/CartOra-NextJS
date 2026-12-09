import { notFound } from "next/navigation";
import AdminProductForm from "@/components/AdminProductForm";
import { isValidUuid } from "@/lib/supabase";
import { getProductById } from "@/lib/services/productService";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    notFound();
  }

  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  return <AdminProductForm initialProduct={product} />;
}
