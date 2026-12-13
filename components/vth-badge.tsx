import type { VthBadge } from "@/lib/vth";

/** Badge VTH : cercle coloré, icône SVG en stroke, nom au survol. */
export function Badge({ badge }: { badge: VthBadge }) {
  return (
    <span
      title={badge.label}
      aria-label={badge.label}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-1 ring-black/10"
      style={{ backgroundColor: badge.color }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={badge.iconColor || "#FFFFFF"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        {(badge.icon ?? []).map((path, index) => (
          <path key={index} d={path} />
        ))}
      </svg>
    </span>
  );
}
