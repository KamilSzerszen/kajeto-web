import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Button, Sheet, Toast, ui } from './kit'

const Ico = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export function Layout() {
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()
  const link = ({ isActive }: { isActive: boolean }) => `${ui.navLink} ${isActive ? ui.navActive : ''}`
  const soon = ['Paragon', 'Zdjęcie', 'Notatka głosowa', 'Godziny']
  return (
    <div className="shell">
      <Outlet />
      <nav className={ui.nav} aria-label="Menu główne">
        <NavLink to="/" end className={link}>
          <Ico d="M4 6h16M4 12h16M4 18h10" />
          Zlecenia
        </NavLink>
        <button className={ui.plus} aria-label="Dodaj" onClick={() => setMenu(true)}>
          <Ico d="M12 5v14M5 12h14" />
        </button>
        <NavLink to="/zakupy" className={link}>
          <Ico d="M6 6h15l-2 9H8L6 6zm0 0L5 3H2M9 20a1 1 0 100-2 1 1 0 000 2zm9 0a1 1 0 100-2 1 1 0 000 2z" />
          Zakupy
        </NavLink>
      </nav>
      {menu && (
        <Sheet title="Dodaj" onClose={() => setMenu(false)}>
          <Button variant="primary" block onClick={() => (setMenu(false), nav('/nowe'))}>
            Nowe zlecenie
          </Button>
          <Button block onClick={() => (setMenu(false), nav('/zakupy'))}>
            Zakup na listę
          </Button>
          <div className={ui.grid2}>
            {soon.map((s) => (
              <Button key={s} block disabled className={ui.soon}>
                {s} · wkrótce
              </Button>
            ))}
          </div>
        </Sheet>
      )}
      <Toast />
    </div>
  )
}
