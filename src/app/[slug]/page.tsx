import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getConsultorioBySlug } from "@/lib/supabase/consultorio";
import EdenMindLogo from "@/components/EdenMindLogo";
import { getInitials } from "@/lib/format";

export default async function SlugLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const consultorio = await getConsultorioBySlug(slug);
  if (!consultorio) notFound();

  const initials = getInitials(consultorio.nome_consultorio);

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
    }}>
      <div style={{ width: "100%", maxWidth: 520, textAlign: "center" }}>
        <div style={{ marginBottom: "2rem" }}>
          {consultorio.logo_url ? (
            <Image
              src={consultorio.logo_url}
              alt={consultorio.nome_consultorio}
              width={80}
              height={80}
              style={{ borderRadius: "50%", objectFit: "cover", margin: "0 auto 1rem", display: "block" }}
            />
          ) : (
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "var(--brand-200)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1rem",
              fontSize: "1.5rem", fontWeight: 700, color: "var(--brand-800)",
            }}>
              {initials}
            </div>
          )}
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{consultorio.nome_consultorio}</h1>
          {consultorio.especialidade && (
            <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginBottom: "0.25rem" }}>{consultorio.especialidade}</p>
          )}
          {consultorio.abordagem && (
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>{consultorio.abordagem}</p>
          )}
        </div>

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          {consultorio.atende_presencial && <span className="badge badge-brand">🏥 Presencial</span>}
          {consultorio.atende_online && <span className="badge badge-brand">💻 Online</span>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem", maxWidth: 320, margin: "0 auto" }}>
          <Link href={`/${slug}/agendar`} className="btn btn-primary" style={{ fontSize: "1rem", padding: "0.875rem 1.5rem" }}>
            Agendar consulta
          </Link>
          <Link href={`/${slug}/minha-conta`} className="btn btn-secondary" style={{ fontSize: "0.9375rem" }}>
            Minha conta
          </Link>
        </div>

        <div style={{ marginTop: "3rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", color: "var(--text-muted)", fontSize: "0.75rem" }}>
          <EdenMindLogo size={16} color="var(--text-muted)" />
          Powered by Eden Mind
        </div>
      </div>
    </div>
  );
}
