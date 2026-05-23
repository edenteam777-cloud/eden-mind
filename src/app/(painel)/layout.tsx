import { Suspense } from "react";
import Sidebar from "@/components/Sidebar";
import Toaster from "@/components/Toaster";
import MobileBottomNav from "@/components/MobileBottomNav";
import ConsultorioSetupGuard from "@/components/ConsultorioSetupGuard";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex" style={{ minHeight: "100vh", backgroundColor: "var(--bg)" }}>
      <ConsultorioSetupGuard />
      <Sidebar />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          overflowX: "hidden",
          paddingBottom: "4rem",
        }}
        className="lg:pb-0"
      >
        {children}
      </div>
      <MobileBottomNav />
      <Suspense>
        <Toaster />
      </Suspense>
    </div>
  );
}
