"use client";
import { ReactNode } from "react";

export default function FormCard({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="card p-6" style={{ padding: "1.5rem" }}>
      {title && <h2 style={{ marginBottom: "0.25rem" }}>{title}</h2>}
      {description && (
        <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
