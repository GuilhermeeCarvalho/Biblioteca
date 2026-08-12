import { BookOpenText, Users, ClipboardPaste, ClipboardClock } from 'lucide-react'

export function Dashboard() {
  return (
    <div className="space-y-6">

      {/* Título */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">
          Visão geral
        </h2>

        <p className="mt-1 text-slate-500">
          Aqui está um resumo da sua biblioteca.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Total de livros
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-800">
                245
              </p>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <BookOpenText size={24} />
            </div>

          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Usuários
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-800">
                58
              </p>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Users size={24} />
            </div>

          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Empréstimos
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-800">
                18
              </p>
            </div>

            <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
              <ClipboardPaste size={24} />
            </div>

          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Em atraso
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-800">
                3
              </p>
            </div>

            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <ClipboardClock size={24} />
            </div>

          </div>
        </div>

      </div>

    </div>
  )
}