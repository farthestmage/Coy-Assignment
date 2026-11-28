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

export function ChatsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M20.5 11.5a8 8 0 0 1-11.6 7.2L3.5 20l1.4-4.6A8 8 0 1 1 20.5 11.5z" />
    </svg>
  );
}

export function ProfileIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  );
}
