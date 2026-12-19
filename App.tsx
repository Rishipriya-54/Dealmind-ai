import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Database,
  Home,
  Inbox,
  MessageSquarePlus,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ToastProvider } from "./contexts/ToastContext";
import { IconRailLayout, type RailNavItem } from "./components/IconRailLayout";
import { api } from "./services/api";
import { LoginPage } from "./pages/LoginPage";
import { CustomerHomePage } from "./pages/CustomerHomePage";
import { CustomerSubmitPage } from "./pages/CustomerSubmitPage";
import { CustomerTrackPage } from "./pages/CustomerTrackPage";
import { CustomerNotificationsPage } from "./pages/CustomerNotificationsPage";
import { CustomerMemoryPage } from "./pages/CustomerMemoryPage";
import { SupportQueuePage } from "./pages/SupportQueuePage";
import { AdminAnalyticsPage } from "./pages/AdminAnalyticsPage";
import { AdminMemoriesPage } from "./pages/AdminMemoriesPage";
import { SettingsPage } from "./pages/SettingsPage";
import type { UserRole } from "./types/dealmind";

function homePathForRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "support") return "/support";
  return "/customer";
}

function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen obsidian-glow-bg flex items-center justify-center text-sm text-slate-400">
        Loading workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={homePathForRole(user.role)} replace />;
  return <>{children}</>;
}

function CustomerShell({
  fullBleedCenter = false,
  children,
}: {
  fullBleedCenter?: boolean;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user || user.role !== "customer") return;
    let active = true;
    const loadUnread = async () => {
      try {
        const res = await api.getNotifications();
        if (active) setUnreadCount(res.notifications.filter((n) => !n.read).length);
      } catch {
        // Non-blocking badge refresh
      }
    };
    void loadUnread();
    const timer = window.setInterval(() => void loadUnread(), 25000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

  const navItems: RailNavItem[] = [
    { to: "/customer", label: "AI Assistant", icon: <Home className="w-4 h-4" />, end: true },
    { to: "/customer/submit", label: "Submit Feedback", icon: <MessageSquarePlus className="w-4 h-4" /> },
    { to: "/customer/track", label: "Track Tickets", icon: <Search className="w-4 h-4" /> },
    {
      to: "/customer/notifications",
      label: "Notifications",
      icon: <Bell className="w-4 h-4" />,
      badgeCount: unreadCount,
    },
    { to: "/customer/memory", label: "Privacy & Memory", icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  return (
    <IconRailLayout navItems={navItems} fullBleedCenter={fullBleedCenter}>
      {children}
    </IconRailLayout>
  );
}

function SupportShell({ children }: { children: ReactNode }) {
  const navItems: RailNavItem[] = [
    { to: "/support", label: "Ticket Queue", icon: <Inbox className="w-4 h-4" />, end: true },
    { to: "/support/memories", label: "Memory Bank", icon: <Database className="w-4 h-4" /> },
  ];
  return <IconRailLayout navItems={navItems}>{children}</IconRailLayout>;
}

function AdminShell({ children }: { children: ReactNode }) {
  const navItems: RailNavItem[] = [
    { to: "/admin", label: "Analytics & Insights", icon: <BarChart3 className="w-4 h-4" />, end: true },
    { to: "/admin/tickets", label: "Ticket Queue", icon: <Inbox className="w-4 h-4" /> },
    { to: "/admin/memories", label: "Memory Bank", icon: <Database className="w-4 h-4" /> },
    { to: "/admin/settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];
  return <IconRailLayout navItems={navItems}>{children}</IconRailLayout>;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen obsidian-glow-bg flex items-center justify-center text-sm text-slate-400">
        Loading DealMind...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={homePathForRole(user.role)} replace /> : <LoginPage />}
      />

      {/* Customer Routes */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell fullBleedCenter>
              <CustomerHomePage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/submit"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell>
              <CustomerSubmitPage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/track"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell>
              <CustomerTrackPage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/notifications"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell>
              <CustomerNotificationsPage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/memory"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell>
              <CustomerMemoryPage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/settings"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerShell>
              <SettingsPage />
            </CustomerShell>
          </ProtectedRoute>
        }
      />

      {/* Support Routes */}
      <Route
        path="/support"
        element={
          <ProtectedRoute allowedRoles={["support", "admin"]}>
            <SupportShell>
              <SupportQueuePage />
            </SupportShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support/memories"
        element={
          <ProtectedRoute allowedRoles={["support", "admin"]}>
            <SupportShell>
              <AdminMemoriesPage />
            </SupportShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/support/settings"
        element={
          <ProtectedRoute allowedRoles={["support", "admin"]}>
            <SupportShell>
              <SettingsPage />
            </SupportShell>
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminShell>
              <AdminAnalyticsPage />
            </AdminShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tickets"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminShell>
              <SupportQueuePage />
            </AdminShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/memories"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminShell>
              <AdminMemoriesPage />
            </AdminShell>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminShell>
              <SettingsPage />
            </AdminShell>
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to={user ? homePathForRole(user.role) : "/login"} replace />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
