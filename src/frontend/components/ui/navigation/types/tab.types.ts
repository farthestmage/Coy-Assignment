import type { ReactNode } from "react";

export interface TabConfig {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

export interface TabItemProps extends TabConfig {
  isActive: boolean;
}
