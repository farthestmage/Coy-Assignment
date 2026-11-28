"use client";

import { usePathname } from "next/navigation";
import { HomeIcon, DiscoverIcon, ProfileIcon } from "../icons/TabIcons";
import { TabItem } from "./components/TabItem";
import { isTabActive } from "./functions/isTabActive";
import type { TabConfig } from "./types/tab.types";

const tabs: TabConfig[] = [
  { href: "/", label: "Home", icon: <HomeIcon /> },
  { href: "/discover", label: "Discover", icon: <DiscoverIcon /> },
  { href: "/profile", label: "Profile", icon: <ProfileIcon /> },
];

export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-20 bg-bg border-t-2 border-text"
      style={{
        padding: `6px max(8px, env(safe-area-inset-right)) calc(6px + env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left))`,
      }}
      aria-label="Main"
    >
      <div className="flex gap-[2px] max-w-[480px] mx-auto">
        {tabs.map((tab) => (
          <TabItem
            key={tab.href}
            {...tab}
            isActive={isTabActive(pathname, tab.href)}
          />
        ))}
      </div>
    </nav>
  );
}
