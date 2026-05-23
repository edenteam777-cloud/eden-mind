export default function SkeletonPage() {
  return (
    <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div
        style={{
          height: 32,
          width: 200,
          borderRadius: "var(--radius)",
          background: "var(--bg-subtle)",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="stat-card"
            style={{ height: 100, background: "var(--bg-subtle)", animation: "pulse 1.5s ease-in-out infinite" }}
          />
        ))}
      </div>
      <div
        className="card"
        style={{ height: 300, background: "var(--bg-subtle)", animation: "pulse 1.5s ease-in-out infinite" }}
      />
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
