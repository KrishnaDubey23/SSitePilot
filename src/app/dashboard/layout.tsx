import { AppSidebar } from "@/components/dashboard/app-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f7f8fb]">
      <AppSidebar />
      <main className="print-area lg:pl-72">
        <div className="mx-auto w-full max-w-7xl px-5 py-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
