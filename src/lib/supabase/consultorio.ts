import { createClient } from "./server";

export async function getConsultorio() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("consultorios")
    .select("*")
    .eq("owner_user_id", user.id)
    .single();
  return data ?? null;
}

export async function getConsultorioId(): Promise<string | null> {
  const c = await getConsultorio();
  if (!c?.id) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from("profiles")
      .upsert({ id: user.id, consultorio_id: c.id }, { onConflict: "id" });
  }
  return c.id;
}

export async function getConsultorioBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("consultorios")
    .select("*")
    .eq("slug", slug)
    .single();
  return data ?? null;
}

export function generateSlug(nome: string): string {
  return nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 50);
}
