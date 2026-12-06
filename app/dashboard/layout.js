import DashboardShell from "@/components/dashboard/DashboardShell";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard | Nexoro Solution",
  },
  robots: NOINDEX_ROBOTS,
};

export default function Layout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}
