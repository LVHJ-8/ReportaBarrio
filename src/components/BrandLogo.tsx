interface BrandLogoProps {
  size?: "sm" | "md";
  surfaceBg?: "container" | "white";
}

export function BrandLogo({ size = "md", surfaceBg = "container" }: BrandLogoProps) {
  const boxSize = size === "sm" ? "w-9 h-9" : "w-10 h-10";
  const iconSize = size === "sm" ? 20 : 24;
  const bgClass = surfaceBg === "white" ? "bg-surface shadow-sm" : "bg-primary-container";

  return (
    <div className={`${boxSize} rounded-md ${bgClass} flex items-center justify-center shrink-0`}>
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2C7.86 2 4.5 5.36 4.5 9.5C4.5 14.88 12 22 12 22C12 22 19.5 14.88 19.5 9.5C19.5 5.36 16.14 2 12 2Z"
          stroke="#1E5AA8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="9.5" r="2.75" fill="#F28C28" />
      </svg>
    </div>
  );
}
