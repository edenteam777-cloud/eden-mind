import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Toaster from "@/components/Toaster";
import ConsultorioSetupGuard from "@/components/ConsultorioSetupGuard";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", backgroundColor: "var(--bg)" }}>
      <ConsultorioSetupGuard />
      <Sidebar />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflowY: "auto",
        }}
      >
        {children}
      </div>
      <Suspense>
        <Toaster />
      </Suspense>
    </div>
  );
}
