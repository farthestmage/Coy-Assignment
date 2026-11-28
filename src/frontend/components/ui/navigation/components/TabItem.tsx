"use client";

import Link from "next/link";
import type { TabItemProps } from "../types/tab.types";

export function TabItem({ href, label, icon, isActive, badge }: TabItemProps) {
  return (
    <Link
      href={href}
      className={`
        flex flex-1 flex-col items-center gap-[3px] min-w-0
        rounded-[14px] pt-1 px-[2px] pb-[2px]
        font-bold text-[0.75rem] leading-[1.1] no-underline
        ${isActive ? "text-text" : "text-muted"}
      `}
      {...(isActive ? { "aria-current": "page" as const } : {})}
    >
      <span
        className={`
          grid place-items-center w-14 h-[34px] rounded-full
          border-2 transition-colors duration-150 relative
          ${
            isActive
              ? "bg-pink border-text shadow-pop"
              : "border-transparent hover:bg-soft"
          }
        `}
      >
        {icon}
        {badge != null && badge > 0 && (
          <span
            className={`
              absolute -top-[7px] right-0
              min-w-[20px] h-5 px-[5px]
              rounded-full border-[1.5px] border-text
              font-extrabold text-[0.6875rem] leading-[17px] text-center text-text
              ${isActive ? "bg-bg" : "bg-pink-soft"}
            `}
          >
            {badge}
          </span>
        )}
      </span>
      {label}
    </Link>
  );
}
