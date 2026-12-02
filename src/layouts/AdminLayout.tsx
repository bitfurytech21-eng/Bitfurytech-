import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminSidebar, { ADMIN_NAV_ITEMS } from "../components/admin/AdminSidebar";
import Topbar, { BreadcrumbSegment } from "../components/dashboard/Topbar";
import { UnauthorizedState } from "../components/RouteStates";
import { useDashboardTheme } from "../context/DashboardThemeContext";
import { useAuth } from "../hooks/useAuth";
import { NotificationMessage, sessionApiRequest } from "../services/dashboardApi";

export interface AdminLayoutProps {
  title?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbSegment[];
  actions?: React.ReactNode;
  children: React.ReactNode;
}

function resolveAdminMeta(pathname: string): {
  title: string;
  breadcrumbs: BreadcrumbSegment[];
} {
  const matched = ADMIN_NAV_ITEMS.find((item) =>
    item.matchExact
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`)
  );
  const label = matched?.label || "Overview";
  return {
    title: label === "Overview" ? "Administrator Overview" : label,
    breadcrumbs: [
      { label: "BitfuryTech", to: "/admin" },
      { label: "Admin Console", to: "/admin" },
      ...(label === "Overview" ? [] : [{ label }]),
    ],
  };
}

export default function AdminLayout({
  title,
  subtitle,
  breadcrumbs,
  actions,
  children,
}: AdminLayoutProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin, signOutUser } = useAuth();
  const { isNavyTheme } = useDashboardTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const loadNotifications = useCallback(() => {
    if (!user) return;
    void sessionApiRequest<{ notifications: NotificationMessage[] }>("/api/notifications")
      .then((res) => setNotifications(res.notifications || []))
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleSignOut = async () => {
    await signOutUser();
    navigate("/login", { replace: true });
  };

  if (!isAdmin) {
    return <UnauthorizedState />;
  }

  const meta = resolveAdminMeta(pathname);
  const resolvedTitle = title || meta.title;
  const resolvedBreadcrumbs = breadcrumbs || meta.breadcrumbs;

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-clip flex transition-colors duration-200 ${
        isNavyTheme
          ? "bf-dashboard-navy bg-[#0B1D2E] text-[#F3F7FB]"
          : "bg-[#F6F8FA] text-[#102030]"
      }`}
    >
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onSignOut={() => void handleSignOut()}
      />

      <div className="flex-1 min-w-0 w-full flex flex-col">
        <Topbar
          title={resolvedTitle}
          breadcrumbs={resolvedBreadcrumbs}
          userEmail={user?.email || ""}
          displayName={
            profile?.displayName ||
            user?.displayName ||
            user?.email?.split("@")[0] ||
            "Administrator"
          }
          photoUrl={profile?.photoUrl ?? user?.photoUrl ?? null}
          userId={user?.uid}
          isAdmin={isAdmin}
          notifications={notifications}
          onMarkNotificationRead={(id) =>
            setNotifications((prev) =>
              prev.map((item) => (item.id === id ? { ...item, read: true } : item))
            )
          }
          onOpenMobileMenu={() => setMobileOpen(true)}
          onSignOut={() => void handleSignOut()}
        />

        <main
          className={`flex-1 min-w-0 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6 transition-colors duration-200 ${
            isNavyTheme ? "bg-[#0B1D2E]" : "bg-[#F6F8FA]"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#DCE4EC] pb-4 min-w-0">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-tight text-[#102030] break-words">
                {resolvedTitle}
              </h1>
              {subtitle && <p className="text-sm text-[#4A5B6C] mt-1">{subtitle}</p>}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0 max-w-full">{actions}</div>
            )}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
