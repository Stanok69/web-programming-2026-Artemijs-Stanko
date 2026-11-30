import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Footer from "./Footer";
import Header from "./Header";

function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.title = pathname === "/privacy" ? "Your data · CampusFlow" : "CampusFlow Dashboard";
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header userName="Alex Student" userInitials="AZ" course="Web Programming" />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer note="Week 10 — Privacy by design" />
    </div>
  );
}

export default Layout;
