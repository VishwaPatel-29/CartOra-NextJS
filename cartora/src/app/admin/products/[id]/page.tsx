import { redirect } from "next/navigation";

export default async function AdminProductIdRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/products/${id}/edit`);
}
