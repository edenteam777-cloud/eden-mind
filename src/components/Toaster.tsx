"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function Toaster() {
  const searchParams = useSearchParams();
  const msg = searchParams.get("toast");
  const type = searchParams.get("type") ?? "success";
  const [visible, setVisible] = useState(!!msg);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  if (!visible || !msg) return null;

  const bg = type === "error" ? "var(--danger-bg)" : "var(--success-bg)";
  const color = type === "error" ? "var(--danger)" : "var(--success)";
  const border = type === "error" ? "#F5C2C7" : "#B5D5BA";

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 9999,
        background: bg,
        color,
        border: `1px solid ${border}`,
        borderRadius: "var(--radius)",
        padding: "0.75rem 1.25rem",
        fontSize: "0.875rem",
        fontWeight: 500,
        boxShadow: "var(--shadow-lg)",
        maxWidth: 360,
      }}
    >
      {msg}
    </div>
  );
}
