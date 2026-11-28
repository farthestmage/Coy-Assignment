import { Header } from "./Header";
import { TabBar } from "../navigation/TabBar";
import type { AppShellProps } from "./types/layout.types";

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="max-w-[480px] mx-auto px-4 min-h-dvh">
      <Header />
      <main
        className="flex-1"
        style={{
          paddingBottom: "calc(112px + env(safe-area-inset-bottom))",
        }}
      >
        {children}
      </main>
      <TabBar />
    </div>
  );
}
