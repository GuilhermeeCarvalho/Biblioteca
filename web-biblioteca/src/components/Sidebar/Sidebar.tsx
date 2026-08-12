import {
  BookOpenText,
  ClipboardPaste,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from 'lucide-react'

export function Sidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col bg-slate-900 text-white">
      
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-700 px-6">
        <BookOpenText size={28} />

        <span className="text-xl font-bold">
          Biblioteca
        </span>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4">

        <ul className="space-y-2">

          <li>
            <button className="flex w-full items-center gap-3 rounded-lg bg-slate-800 px-4 py-3 text-left">
              <LayoutDashboard size={20} />
              Dashboard
            </button>
          </li>

          <li>
            <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-slate-800">
              <BookOpen size={20} />
              Livros
            </button>
          </li>

          <li>
            <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-slate-800">
              <Users size={20} />
              Usuários
            </button>
          </li>

          <li>
            <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-slate-800">
              <ClipboardPaste size={20} />
              Empréstimos
            </button>
          </li>

        </ul>

      </nav>

      {/* Parte inferior */}
      <div className="border-t border-slate-700 p-4">

        <button className="mb-2 flex w-full items-center gap-3 rounded-lg px-4 py-3 hover:bg-slate-800">
          <Settings size={20} />
          Configurações
        </button>

        <button className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-400 hover:bg-slate-800">
          <LogOut size={20} />
          Sair
        </button>

      </div>

    </aside>
  )
}