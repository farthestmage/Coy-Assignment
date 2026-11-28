import { AppShell } from "@frontend/components/ui/layout/AppShell";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
