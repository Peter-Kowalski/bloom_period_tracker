import { BottomNav } from "@/components/bottom-nav";

export const dynamic = "force-dynamic";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="gradient-bg min-h-dvh pb-24">
      <div className="mx-auto max-w-lg px-4 pt-6">{children}</div>
      <BottomNav />
    </div>
  );
}
