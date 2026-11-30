import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from "../components/layout/header/header"
import Sidebar from "../components/layout/sidebar/sidebar"

// quem confere se está logado é o routes/protectedroute.jsx (no app.jsx)
const MainLayout = () => {
  // no celular o menu fica escondido e abre pelo botão ☰ do header
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="flex w-full h-dvh overflow-hidden bg-app text-slate-800 dark:text-slate-100 uppercase">
      <Sidebar aberto={menuAberto} onFechar={() => setMenuAberto(false)} />
      <div className="flex flex-col flex-1 min-w-0">
        <Header onAbrirMenu={() => setMenuAberto(true)} />
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout
