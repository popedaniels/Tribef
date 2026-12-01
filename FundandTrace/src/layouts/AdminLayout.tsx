import axios from "axios";
import Link from "next/link";
import router from "next/router";
import React from "react";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import styled from "styled-components";
import { useAppDispatch } from "../../store/hooks";
import {
  adminLogout,
  selectAdminAuthStateState,
} from "../../store/slices/adminAuthStateSlice";
import { useAdminRehydrated } from "../hooks/useRequireAuth";

// Grouped by the job an admin is doing. `title` must match the `active`
// prop each admin page passes.
const navGroups: { label: string; links: { link: string; title: string }[] }[] = [
  {
    label: "",
    links: [
      { link: "/", title: "Overview" },
      { link: "/metrics", title: "Metrics" },
    ],
  },
  {
    label: "Money",
    links: [
      { link: "/fundingRequests", title: "Funding Requests" },
      { link: "/refunds", title: "Refunds" },
      { link: "/reconciliation", title: "Reconciliation" },
      { link: "/giving", title: "Giving" },
    ],
  },
  {
    label: "Trust & safety",
    links: [
      { link: "/identity", title: "Identity checks" },
      { link: "/disputes", title: "Disputes" },
      { link: "/vendors", title: "Vendors" },
    ],
  },
  {
    label: "People & campaigns",
    links: [
      { link: "/campaigns", title: "Campaigns" },
      { link: "/users", title: "Users" },
      { link: "/helpdesk", title: "Help Desk" },
    ],
  },
];
const navLinks = navGroups.flatMap((g) => g.links);

interface AdminLayoutProps {
  active: string;
  children: React.ReactNode;
}

export default function AdminLayout({ active, children }: AdminLayoutProps) {
  const { adminAuthenticated } = useSelector(selectAdminAuthStateState);
  const adminRehydrated = useAdminRehydrated();
  const dispatch = useAppDispatch();

  useEffect(() => {
    adminRehydrated && !adminAuthenticated && router.push("/admin/auth/signIn");
  }, [adminRehydrated, adminAuthenticated]);

  // A session from before admin 2FA was enforced (or one that has expired)
  // is refused by the API: sign out so the admin goes through 2FA sign-in.
  useEffect(() => {
    const id = axios.interceptors.response.use(
      (r) => r,
      (error) => {
        const st = error?.response?.status;
        const code = error?.response?.data?.code;
        if (code === "ADMIN_2FA_REQUIRED" || (st === 401 && String(error?.config?.url || "").includes("/api/admin/"))) {
          dispatch(adminLogout());
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(id);
  }, [dispatch]);

  return (
    <Wrapper>
      <aside className="adminSide" aria-label="Admin navigation">
        <Link href="/admin" className="adminLogo" aria-label="Admin overview">
          <img src="/images/logo.png" alt="" width={63} height={48} />
          <span>Admin</span>
        </Link>
        <nav>
          {navGroups.map((g) => (
            <div key={g.label || "main"} className="adminGroup">
              {g.label && <p className="adminGroupLabel">{g.label}</p>}
              {g.links.map((l) => (
                <Link
                  key={l.link}
                  href={`/admin${l.link === "/" ? "" : l.link}`}
                  className={`adminLink ${active == l.title ? "isActive" : ""}`}
                  aria-current={active == l.title ? "page" : undefined}
                >
                  {l.title === "Funding Requests" ? "Funding requests" : l.title === "Help Desk" ? "Help desk" : l.title}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="adminFoot">
          <Link href="/admin/settings" className="adminLink">
            Settings
          </Link>
          <button type="button" className="ft-plain adminLink" onClick={() => dispatch(adminLogout())}>
            Log out
          </button>
        </div>
      </aside>

      {/* Phones and tablets: logo bar + a scrollable row of sections. */}
      <header className="adminTop">
        <div className="adminTopBar">
          <Link href="/admin" className="adminLogo" aria-label="Admin overview">
            <img src="/images/logo.png" alt="" width={48} height={36} />
            <span>Admin</span>
          </Link>
          <button type="button" className="ft-plain adminLogout" onClick={() => dispatch(adminLogout())}>
            Log out
          </button>
        </div>
        <nav className="adminTabs" aria-label="Admin sections">
          {navLinks.map((l) => (
            <Link key={l.link} href={`/admin${l.link === "/" ? "" : l.link}`} className={`adminTab ${active == l.title ? "isActive" : ""}`} aria-current={active == l.title ? "page" : undefined}>
              {l.title === "Funding Requests" ? "Funding requests" : l.title === "Help Desk" ? "Help desk" : l.title}
            </Link>
          ))}
        </nav>
      </header>

      <main className="adminMain">{children}</main>
    </Wrapper>
  );
}

const Wrapper = styled.section`
  min-height: 100vh;
  background: var(--color-canvas);
  @media (min-width: 1100px) {
    display: grid;
    grid-template-columns: 232px minmax(0, 1fr);
  }

  .adminLogo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    text-decoration: none !important;
    span {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--color-text-muted);
    }
  }

  .adminSide {
    display: none;
    @media (min-width: 1100px) {
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
      padding: 20px 12px;
      background: var(--color-surface);
      border-right: 1px solid var(--color-border);
    }
    .adminLogo { padding: 0 8px 16px; }
  }
  .adminGroup { margin-bottom: 14px; }
  .adminGroupLabel {
    margin: 0 0 4px;
    padding: 0 10px;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }
  .adminLink {
    display: block;
    width: 100%;
    text-align: left;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 14.5px;
    color: var(--color-text-body);
    text-decoration: none !important;
    &:hover { background: var(--color-border-subtle); color: var(--color-text-heading); }
    &.isActive { background: var(--color-primary-light); color: var(--color-primary); font-weight: 600; }
  }
  .adminFoot {
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid var(--color-border-subtle);
  }

  .adminTop {
    position: sticky;
    top: 0;
    z-index: 20;
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    @media (min-width: 1100px) { display: none; }
  }
  .adminTopBar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px 6px;
  }
  .adminLogout { font-size: 14px; font-weight: 600; color: var(--color-primary); padding: 8px 4px; }
  .adminTabs {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding: 4px 16px 10px;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }
  .adminTab {
    flex: none;
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid var(--color-border);
    font-size: 14px;
    white-space: nowrap;
    color: var(--color-text-body);
    text-decoration: none !important;
    &.isActive { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
  }

  .adminMain {
    min-width: 0;
    padding-bottom: 50px;
  }
`;
