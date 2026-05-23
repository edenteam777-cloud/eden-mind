import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ConsultorioSetupGuard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: consultorio } = await supabase
    .from("consultorios")
    .select("id")
    .eq("owner_user_id", user.id)
    .maybeSingle();

  if (!consultorio) {
    redirect("/setup-consultorio");
  }

  return null;
}
