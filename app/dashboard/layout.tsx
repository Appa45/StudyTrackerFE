
import type { ReactNode } from "react";

import Sidebar from "../../components/layout/Sidebar";
import Header from "../../components/layout/Header";
import Footer from "../../components/layout/Footer";

import { AuthProvider } from "../../app/contexts/AuthContext";
import { OverviewProvider } from "./OverviewProvider";
import RoleGuard from "../../components/auth/RoleGuard";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>
      <OverviewProvider>
        <RoleGuard>
          <div className="h-dvh overflow-hidden bg-[#fafbff]">
            <div className="flex h-full">

              {/* Role-based Sidebar */}
              <Sidebar />

              {/* Main Dashboard */}
              <div className="relative flex min-w-0 flex-1 flex-col">

                {/* Header */}
                <Header />

                {/* Scrollable Dashboard Content */}
                <main className="min-h-0 flex-1 overflow-y-auto pb-24 sm:pb-20">
                  <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
                    <div className="mx-auto w-full max-w-7xl">
                      {children}
                    </div>
                  </div>
                </main>

                {/* Fixed Footer */}
                <div className="absolute bottom-0 left-0 right-0 z-40">
                  <Footer />
                </div>

              </div>
            </div>
          </div>
        </RoleGuard>
      </OverviewProvider>
    </AuthProvider>
  );
}
