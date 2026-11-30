const iconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  "aria-hidden": true as const,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function HomeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3.5 11L12 4l8.5 7" />
      <path d="M5.5 9.5v10h13v-10" />
    </svg>
  );
}

export function DiscoverIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
    </svg>
  );
}

export function MatchesIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 20.25s-7.25-4.35-7.25-10.25a4.25 4.25 0 0 1 7.25-3 4.25 4.25 0 0 1 7.25 3c0 5.9-7.25 10.25-7.25 10.25z" />
    </svg>
  );
}
