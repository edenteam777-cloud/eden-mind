export default function EdenMindLogo({ size = 32, color = "var(--brand-700)" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path d="M20 6 Q 30 12, 30 22 Q 30 30, 20 34 Q 10 30, 10 22 Q 10 12, 20 6 Z" stroke={color} strokeWidth="1.5" fill="none" />
      <path d="M20 8 L 20 34" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M14 20 Q 17 17, 20 20 T 26 20" stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
