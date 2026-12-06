"use client";

import DashDrawer from "@/components/dashboard/DashDrawer";
import RouteGuard from "@/components/dashboard/permissions/RouteGuard";
import Loader from "@/components/ui/Loader";
import { useAuth } from "@/context/AuthProvider";
import { DashThemeProvider } from "@/context/DashThemeProvider";
import SocketProvider from "@/context/SocketProvider";
import { WhatsAppCallProvider } from "@/context/WhatsAppCallContext";
import WhatsAppCallModal from "@/components/dashboard/inbox/WhatsAppCallModal";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardShell({ children }) {
  const { currentUser, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!currentUser?.success) {
      router.push("/login");
    } else if (!currentUser?.user?.emailVerified) {
      router.push("/verify-email");
    }
  }, [currentUser, isLoading, router]);

  if (isLoading || !currentUser?.success) {
    return <Loader />;
  }

  return (
    <SocketProvider>
      <DashThemeProvider>
        <WhatsAppCallProvider>
          <DashDrawer>
            <RouteGuard>{children}</RouteGuard>
          </DashDrawer>
          <WhatsAppCallModal />
        </WhatsAppCallProvider>
      </DashThemeProvider>
    </SocketProvider>
  );
}
