import { Bell, UserCircle } from 'lucide-react'

export function Header() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">

      <div>
        <h1 className="text-xl font-semibold text-slate-800">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">

        <button className="relative text-slate-600 hover:text-slate-900">
          <Bell size={22} />

          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={32} className="text-slate-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-800">
              Guilherme
            </p>

            <p className="text-xs text-slate-500">
              Administrador
            </p>
          </div>
        </div>

      </div>

    </header>
  )
}