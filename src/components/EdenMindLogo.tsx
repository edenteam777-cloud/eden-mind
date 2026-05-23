export default function EdenMindLogo({ size = 32, color = "var(--brand-700)" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="18" stroke={color} strokeWidth="1.5" fill="none" />
      <path d="M14 22 Q20 12 26 22 Q20 28 14 22 Z" fill={color} opacity="0.85" />
      <circle cx="20" cy="22" r="1.5" fill={color} />
    </svg>
  );
}
