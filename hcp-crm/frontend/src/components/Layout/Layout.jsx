import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  MdDashboard,
  MdPeople,
  MdEventNote,
  MdAddBox,
  MdMedicalServices,
} from 'react-icons/md'
import styles from './Layout.module.css'

const NAV_ITEMS = [
  { to: '/dashboard',       label: 'Dashboard',       icon: <MdDashboard /> },
  { to: '/hcps',            label: 'HCPs',            icon: <MdPeople /> },
  { to: '/interactions',    label: 'Interactions',    icon: <MdEventNote /> },
  { to: '/log-interaction', label: 'Log Interaction', icon: <MdAddBox /> },
]

export default function Layout({ children }) {
  return (
    <div className={styles.shell}>
      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <MdMedicalServices className={styles.brandIcon} />
          <span className={styles.brandText}>HCP<strong>CRM</strong></span>
        </div>

        <nav className={styles.nav}>
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
            >
              <span className={styles.navIcon}>{icon}</span>
              <span className={styles.navLabel}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.version}>v1.0 · AI-First CRM</span>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  )
}
