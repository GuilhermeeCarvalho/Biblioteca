import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { api } from "./services/api";
import {
  BookOpenText,
  Users,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Search,
  RotateCcw,
  Plus,
  X,
  AlertCircle,
  CheckCircle2,
  LibraryBig,
  Menu,
  Eye,
  EyeOff,
  BookmarkCheck,
} from "lucide-react";

type Book = {
  id: number;
  titulo: string;
  autor: string;
  genero: string;
  isbn: string;
  anoPublicacao: number;
  quantidadeExemplares: number;
  sinopse?: string;
  editora?: string;
  idioma?: string;
  imagemCapa?: string;
  imagemVerso?: string;
};
type BookFormState = {
  titulo: string;
  autor: string;
  genero: string;
  isbn: string;
  anoPublicacao: string;
  quantidadeExemplares: string;
  sinopse: string;
  editora: string;
  idioma: string;
  imagemCapa: string;
  imagemVerso: string;
};
type User = {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  perfil: string;
};
type Loan = {
  id: number;
  titulolivro: string;
  nomeusuario: string;
  dataEmprestimo: string;
  dataDevoluçãoPrevista: string;
  Status: string;
};
type Reservation = {
  id: number;
  tituloLivro: string;
  nomeUsuario: string;
  dataReserva: string;
  expiraEm: string;
  status: string;
};
type View = "dashboard" | "livros" | "usuarios" | "emprestimos" | "reservas";
const genres = [
  "ROMANCE",
  "FANTASIA",
  "FICCAO_CIENTIFICA",
  "SUSPENSE",
  "TERROR",
];
const genreName: Record<string, string> = {
  ROMANCE: "Romance",
  FANTASIA: "Fantasia",
  FICCAO_CIENTIFICA: "Ficção científica",
  SUSPENSE: "Suspense",
  TERROR: "Terror",
};
const prettyDate = (value: string) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR") : "—";
const errorText = (error: unknown) => {
  if (typeof error === "object" && error && "response" in error) {
    const data = (
      error as { response?: { data?: { mensagem?: string; message?: string } } }
    ).response?.data;
    return (
      data?.mensagem || data?.message || "Não foi possível concluir a operação."
    );
  }
  return "Não foi possível conectar ao servidor. Confira se o backend está disponível.";
};

function App() {
  const [view, setView] = useState<View>("dashboard");
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [modal, setModal] = useState<"book" | "user" | "loan" | null>(null);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [login, setLogin] = useState({ email: "", senha: "" });
  const [authLoading, setAuthLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const [bookData, loanData, reservationData] = await Promise.all([
        api.get<Book[]>("/livros"),
        api.get<Loan[]>(isAdmin ? "/emprestimos" : "/emprestimos/meus"),
        api.get<Reservation[]>(isAdmin ? "/reservas" : "/reservas/minhas"),
      ]);
      setBooks(bookData.data);
      setLoans(loanData.data);
      setReservations(reservationData.data);
      if (isAdmin) {
        const userData = await api.get<User[]>("/user");
        setUsers(userData.data);
      }
    } catch (error) {
      setNotice({ text: errorText(error), kind: "error" });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (localStorage.getItem("@Biblioteca:token")) void refresh();
  }, [isAdmin]);

  const filteredBooks = useMemo(
    () =>
      books.filter((book) =>
        `${book.titulo} ${book.autor} ${book.isbn}`.toLowerCase().includes(query.toLowerCase()) &&
        (!selectedGenre || book.genero === selectedGenre),
      ),
    [books, query, selectedGenre],
  );
  const pageTitle: Record<View, string> = {
    dashboard: "Visão geral",
    livros: "Catálogo de livros",
    usuarios: "Usuários",
    emprestimos: "Empréstimos ativos",
    reservas: isAdmin ? "Reservas para retirada" : "Minhas reservas",
  };
  const signOut = () => {
    localStorage.removeItem("@Biblioteca:token");
    setCurrentUser(null);
    setIsAdmin(false);
    setBooks([]);
    setLoans([]);
    setUsers([]);
  };
  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setAuthLoading(true);
    try {
      const { data } = await api.post<{ token: string; tipo: string }>(
        "/auth/login",
        login,
      );
      localStorage.setItem("@Biblioteca:token", data.token);
      // O backend só permite listar usuários para bibliotecários. O login atual
      // retorna apenas o JWT, então não fazemos uma chamada protegida aqui.
      const payload = data.token
        .split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");
      const perfil = JSON.parse(
        atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "=")),
      ) as { perfil?: string; sub?: string };
      const nome = (perfil.sub || login.email).split("@")[0];
      const bibliotecario = perfil.perfil === "BIBLIOTECARIO";
      setCurrentUser({
        id: 0,
        nome,
        email: perfil.sub || login.email,
        telefone: "",
        perfil: perfil.perfil || "LEITOR",
      });
      setIsAdmin(bibliotecario);
    } catch (error) {
      localStorage.removeItem("@Biblioteca:token");
      setNotice({ text: errorText(error), kind: "error" });
    } finally {
      setAuthLoading(false);
    }
  };

  if (!localStorage.getItem("@Biblioteca:token"))
    return (
      <div className="login-screen">
        <div className="login-card">
          <img className="login-logo" src="/logo-read-books.webp" alt="Read Books Library" />
          <span className="eyebrow">READ BOOKS · BIBLIOTECA</span>
          <h1>Entre na sua biblioteca</h1>
          <p>Acesse o catálogo e acompanhe os empréstimos.</p>
          <form onSubmit={signIn}>
            <label>
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={login.email}
                onChange={(e) => setLogin({ ...login, email: e.target.value })}
              />
            </label>
            <label>
              Senha
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={login.senha}
                  onChange={(e) =>
                    setLogin({ ...login, senha: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  title={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
            <button className="primary" disabled={authLoading}>
              {authLoading ? "Entrando…" : "Entrar"} <span>→</span>
            </button>
          </form>
          <p className="login-hint">
            Ainda não tem acesso? Peça ao bibliotecário para cadastrar seu
            usuário.
          </p>
        </div>
        <Notice notice={notice} clear={() => setNotice(null)} />
      </div>
    );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${isMobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <img className="sidebar-logo" src="/logo-read-books.webp" alt="Read Books Library" />
          <div>
            <strong>Read Books</strong>
            <small>Library</small>
          </div>
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>
        <div className="nav-caption">MENU PRINCIPAL</div>
        <nav>
          {(
            [
              ["dashboard", LayoutDashboard, "Visão geral"],
              ["livros", BookOpenText, "Livros"],
              ["usuarios", Users, "Usuários"],
              ["emprestimos", ClipboardList, "Empréstimos"],
              ["reservas", BookmarkCheck, "Reservas"],
            ] as const
          ).map(([key, Icon, label]) =>
            key === "usuarios" && !isAdmin ? null : (
              <button
                key={key}
                className={`nav-item ${view === key ? "active" : ""}`}
                onClick={() => {
                  setView(key);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>
                  {key === "emprestimos" && !isAdmin
                    ? "Meus empréstimos"
                    : key === "reservas" && !isAdmin
                      ? "Minhas reservas"
                      : label}
                </span>
                {key === "emprestimos" && loans.length > 0 && (
                  <em>{loans.length}</em>
                )}
                {key === "reservas" && reservations.length > 0 && (
                  <em>{reservations.length}</em>
                )}
              </button>
            ),
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">
              <LibraryBig size={17} />
            </span>
            <strong>Feito para boas histórias</strong>
            <span>Cuide bem dos seus livros e aproveite a leitura.</span>
          </div>
          <button className="nav-item logout" onClick={signOut}>
            <LogOut size={18} />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="icon-btn menu-toggle"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            Biblioteca <span>/</span> <strong>{pageTitle[view]}</strong>
          </div>
          <div className="profile">
            <div className="avatar">
              {currentUser?.nome.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{currentUser?.nome}</strong>
              <small>{isAdmin ? "Bibliotecário" : "Leitor"}</small>
            </div>
          </div>
        </header>
        <main className="content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">SUA BIBLIOTECA, EM UM SÓ LUGAR</span>
              <h1>{pageTitle[view]}</h1>
              <p>
                {view === "dashboard"
                  ? "Acompanhe o acervo e os empréstimos da biblioteca."
                  : view === "livros"
                    ? "Veja a disponibilidade e reserve para retirar na biblioteca."
                    : view === "usuarios"
                      ? "Pessoas cadastradas para utilizar a biblioteca."
                      : view === "reservas"
                        ? "Reservas online ficam disponíveis para retirada por 24 horas."
                        : isAdmin
                          ? "Acompanhe as retiradas e registre devoluções."
                          : "Consulte suas datas e renove empréstimos dentro do prazo."}
              </p>
            </div>
            <div className="heading-actions">
              {view === "livros" && isAdmin && (
                <button className="primary" onClick={() => setModal("book")}>
                  <Plus size={17} /> Cadastrar livro
                </button>
              )}
              {view === "usuarios" && isAdmin && (
                <button className="primary" onClick={() => setModal("user")}>
                  <Plus size={17} /> Novo usuário
                </button>
              )}
              {view === "emprestimos" && isAdmin && (
                <button className="primary" onClick={() => setModal("loan")}>
                  <Plus size={17} /> Novo empréstimo
                </button>
              )}
            </div>
          </div>
          {view === "dashboard" && (
            <>
              <div className="stat-grid">
                <Stat
                  label="Títulos no acervo"
                  value={books.length}
                  icon={<BookOpenText />}
                  color="blue"
                />
                <Stat
                  label="Exemplares disponíveis"
                  value={books.reduce(
                    (sum, book) => sum + book.quantidadeExemplares,
                    0,
                  )}
                  icon={<LibraryBig />}
                  color="green"
                />
                <Stat
                  label={
                    isAdmin ? "Empréstimos ativos" : "Meus empréstimos ativos"
                  }
                  value={loans.length}
                  icon={<ClipboardList />}
                  color="amber"
                />
                <Stat
                  label="Usuários cadastrados"
                  value={isAdmin ? users.length : "—"}
                  icon={<Users />}
                  color="violet"
                />
              </div>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>
                      {isAdmin
                        ? "Empréstimos recentes"
                        : "Meus empréstimos ativos"}
                    </h2>
                    <p>
                      {isAdmin
                        ? "Retiradas em andamento na biblioteca"
                        : "Acompanhe suas datas e renove dentro do prazo"}
                    </p>
                  </div>
                  <button
                    className="text-link"
                    onClick={() => setView("emprestimos")}
                  >
                    Ver todos <span>→</span>
                  </button>
                </div>
                <LoanTable
                  loans={loans.slice(0, 5)}
                  loading={loading}
                  onRenew={
                    !isAdmin
                      ? async (loan) => {
                          try {
                            await api.put(`/emprestimos/${loan.id}/renovar`);
                            setNotice({
                              text: `Prazo de “${loan.titulolivro}” prorrogado por 14 dias.`,
                              kind: "success",
                            });
                            await refresh();
                          } catch (error) {
                            setNotice({
                              text: errorText(error),
                              kind: "error",
                            });
                          }
                        }
                      : undefined
                  }
                />
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>Disponíveis para leitura</h2>
                    <p>Livros com exemplares no acervo</p>
                  </div>
                  <button
                    className="text-link"
                    onClick={() => setView("livros")}
                  >
                    Explorar catálogo <span>→</span>
                  </button>
                </div>
                <BookCards
                  books={books
                    .filter((book) => book.quantidadeExemplares > 0)
                    .slice(0, 4)}
                  onSelect={setSelectedBook}
                />
              </section>
            </>
          )}
          {view === "livros" && (
            <section className="panel">
              <div className="toolbar">
                <div>
                  <h2>Explore o acervo</h2>
                  <p>{books.length} títulos para descobrir</p>
                </div>
                <div className="catalog-filters">
                  <label className="genre-filter">
                    <span>Gênero</span>
                    <select value={selectedGenre} onChange={(event) => setSelectedGenre(event.target.value)}>
                      <option value="">Todos os gêneros</option>
                      {genres.map((genre) => <option value={genre} key={genre}>{genreName[genre]}</option>)}
                    </select>
                  </label>
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder="Buscar por título, autor ou ISBN"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <BookGallery
                books={filteredBooks}
                loading={loading}
                onSelect={setSelectedBook}
              />
            </section>
          )}
          {view === "usuarios" && isAdmin && (
            <section className="panel">
              <div className="toolbar">
                <div>
                  <h2>Usuários cadastrados</h2>
                  <p>{users.length} pessoas</p>
                </div>
                <div className="search-box">
                  <Search size={17} />
                  <input
                    placeholder="Buscar usuário"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </div>
              <UserTable
                users={users.filter((user) =>
                  `${user.nome} ${user.email}`
                    .toLowerCase()
                    .includes(query.toLowerCase()),
                )}
                loading={loading}
              />
            </section>
          )}
          {view === "emprestimos" && (
            <section className="panel">
              <div className="toolbar">
                <div>
                  <h2>{isAdmin ? "Em andamento" : "Meus empréstimos"}</h2>
                  <p>{loans.length} empréstimos ativos</p>
                </div>
                <button className="secondary" onClick={() => void refresh()}>
                  <RotateCcw size={15} /> Atualizar
                </button>
              </div>
              <LoanTable
                loans={loans}
                loading={loading}
                onReturn={
                  isAdmin
                    ? async (loan) => {
                        try {
                          await api.put(`/emprestimos/${loan.id}/devolver`);
                          setNotice({
                            text: `Devolução de “${loan.titulolivro}” registrada.`,
                            kind: "success",
                          });
                          await refresh();
                        } catch (error) {
                          setNotice({ text: errorText(error), kind: "error" });
                        }
                      }
                    : undefined
                }
                onRenew={
                  !isAdmin
                    ? async (loan) => {
                        try {
                          await api.put(`/emprestimos/${loan.id}/renovar`);
                          setNotice({
                            text: `Prazo de “${loan.titulolivro}” prorrogado por 14 dias.`,
                            kind: "success",
                          });
                          await refresh();
                        } catch (error) {
                          setNotice({ text: errorText(error), kind: "error" });
                        }
                      }
                    : undefined
                }
              />
            </section>
          )}
          {view === "reservas" && (
            <section className="panel">
              <div className="toolbar">
                <div>
                  <h2>
                    {isAdmin
                      ? "Aguardando retirada presencial"
                      : "Minhas reservas ativas"}
                  </h2>
                  <p>
                    {isAdmin
                      ? `${reservations.length} reservas aguardando atendimento`
                      : "Retire os livros em até 24 horas após reservar"}
                  </p>
                </div>
                <button className="secondary" onClick={() => void refresh()}>
                  <RotateCcw size={15} /> Atualizar
                </button>
              </div>
              <ReservationTable
                reservations={reservations}
                loading={loading}
                admin={isAdmin}
                onPickup={async (reservation) => {
                  try {
                    await api.put(`/reservas/${reservation.id}/retirada`);
                    setNotice({
                      text: `Retirada de “${reservation.tituloLivro}” confirmada. Empréstimo iniciado por 14 dias.`,
                      kind: "success",
                    });
                    await refresh();
                  } catch (error) {
                    setNotice({ text: errorText(error), kind: "error" });
                    await refresh();
                  }
                }}
              />
            </section>
          )}
        </main>
      </div>
      {modal && (
        <Modal
          title={
            modal === "book"
              ? editingBook
                ? "Editar livro"
                : "Cadastrar livro"
              : modal === "user"
                ? "Cadastrar usuário"
                : "Registrar empréstimo"
          }
          onClose={() => {
            setModal(null);
            setEditingBook(null);
          }}
        >
          {modal === "book" ? (
            <BookForm
              book={editingBook}
              onSave={async (payload) => {
                if (editingBook)
                  await api.put(`/livros/${editingBook.id}`, payload);
                else await api.post("/livros", payload);
                setNotice({
                  text: editingBook
                    ? "Informações atualizadas."
                    : "Livro cadastrado no acervo.",
                  kind: "success",
                });
                setModal(null);
                setEditingBook(null);
                setQuery("");
                await refresh();
              }}
              onError={(error) =>
                setNotice({ text: errorText(error), kind: "error" })
              }
            />
          ) : modal === "user" ? (
            <UserForm
              onSave={async (payload) => {
                await api.post("/user", payload);
                setNotice({ text: "Usuário cadastrado.", kind: "success" });
                setModal(null);
                await refresh();
              }}
              onError={(error) =>
                setNotice({ text: errorText(error), kind: "error" })
              }
            />
          ) : (
            <LoanForm
              books={books}
              users={users}
              admin={isAdmin}
              currentUser={currentUser}
              onSave={async (payload) => {
                await api.post("/emprestimos", payload);
                setNotice({
                  text: "Empréstimo registrado. O prazo de devolução é de 14 dias.",
                  kind: "success",
                });
                setModal(null);
                await refresh();
              }}
              onError={(error) =>
                setNotice({ text: errorText(error), kind: "error" })
              }
            />
          )}
        </Modal>
      )}
      {selectedBook && (
        <BookDetails
          book={selectedBook}
          admin={isAdmin}
          onClose={() => setSelectedBook(null)}
          onEdit={() => {
            setEditingBook(selectedBook);
            setSelectedBook(null);
            setModal("book");
          }}
          onReserve={async () => {
            try {
              await api.post(`/reservas?livroId=${selectedBook.id}`);
              setNotice({
                text: `Reserva de “${selectedBook.titulo}” criada. Retire em até 24 horas.`,
                kind: "success",
              });
              setSelectedBook(null);
              await refresh();
            } catch (error) {
              setNotice({ text: errorText(error), kind: "error" });
            }
          }}
          onStock={async (amount) => {
            try {
              await api.put(`/livros/${selectedBook.id}/estoque`, {
                quantidade: amount,
              });
              setNotice({ text: "Estoque atualizado.", kind: "success" });
              setSelectedBook({
                ...selectedBook,
                quantidadeExemplares:
                  selectedBook.quantidadeExemplares + amount,
              });
              await refresh();
            } catch (error) {
              setNotice({ text: errorText(error), kind: "error" });
            }
          }}
        />
      )}
      <Notice notice={notice} clear={() => setNotice(null)} />
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <article className="stat-card">
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <div className={`stat-icon ${color}`}>{icon}</div>
    </article>
  );
}
function BookCards({
  books,
  onSelect,
}: {
  books: Book[];
  onSelect: (book: Book) => void;
}) {
  return books.length ? (
    <div className="book-cards">
      {books.map((book) => (
        <button
          className="book-card"
          key={book.id}
          onClick={() => onSelect(book)}
        >
          <div className="book-cover">
            {book.imagemCapa ? (
              <img src={book.imagemCapa} alt={`Capa de ${book.titulo}`} />
            ) : (
              <div className="cover-placeholder">
                <BookOpenText size={26} />
                <span>{genreName[book.genero] || book.genero}</span>
              </div>
            )}
          </div>
          <div className="book-card-info">
            <strong>{book.titulo}</strong>
            <span>{book.autor}</span>
            <small>
              {book.quantidadeExemplares}{" "}
              {book.quantidadeExemplares === 1
                ? "exemplar disponível"
                : "exemplares disponíveis"}
            </small>
          </div>
        </button>
      ))}
    </div>
  ) : (
    <Empty text="Nenhum exemplar disponível neste momento." />
  );
}
function BookGallery({
  books,
  loading,
  onSelect,
}: {
  books: Book[];
  loading: boolean;
  onSelect: (book: Book) => void;
}) {
  if (loading) return <div className="gallery-message">Carregando livros…</div>;
  if (!books.length) return <Empty text="Nenhum livro encontrado." />;
  return (
    <div className="book-gallery">
      {books.map((book) => (
        <button
          className="gallery-book"
          key={book.id}
          onClick={() => onSelect(book)}
        >
          <div className="gallery-cover">
            {book.imagemCapa ? (
              <img src={book.imagemCapa} alt={`Capa de ${book.titulo}`} />
            ) : (
              <div className="cover-placeholder">
                <BookOpenText size={34} />
                <span>{genreName[book.genero] || book.genero}</span>
                <strong>{book.titulo}</strong>
              </div>
            )}
            {book.quantidadeExemplares > 0 ? (
              <span className="cover-availability">Disponível</span>
            ) : (
              <span className="cover-unavailable">Indisponível</span>
            )}
          </div>
          <span className="gallery-title">{book.titulo}</span>
          <span className="gallery-author">{book.autor}</span>
        </button>
      ))}
    </div>
  );
}
function BookDetails({
  book,
  admin,
  onClose,
  onEdit,
  onReserve,
  onStock,
}: {
  book: Book;
  admin: boolean;
  onClose: () => void;
  onEdit: () => void;
  onReserve: () => void;
  onStock: (amount: number) => void;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="book-detail">
        <button
          className="icon-btn detail-close"
          onClick={onClose}
          aria-label="Fechar"
        >
          <X size={19} />
        </button>
        <div className="detail-images">
          {book.imagemCapa ? (
            <img src={book.imagemCapa} alt={`Capa de ${book.titulo}`} />
          ) : (
            <div className="cover-placeholder">
              <BookOpenText size={28} />
              <strong>{book.titulo}</strong>
            </div>
          )}
          {book.imagemVerso ? (
            <img src={book.imagemVerso} alt={`Verso de ${book.titulo}`} />
          ) : book.imagemCapa ? (
            <img
              src={book.imagemCapa}
              alt={`Verso não cadastrado de ${book.titulo}`}
            />
          ) : (
            <div className="cover-placeholder">
              <span>Verso não cadastrado</span>
            </div>
          )}
        </div>
        <div className="detail-copy">
          <span className="eyebrow">
            {genreName[book.genero] || book.genero}
          </span>
          <h2>{book.titulo}</h2>
          <p className="detail-author">por {book.autor}</p>
          <p className="detail-synopsis">
            {book.sinopse || "Sinopse ainda não cadastrada."}
          </p>
          <dl className="book-metadata">
            <div>
              <dt>Editora</dt>
              <dd>{book.editora || "—"}</dd>
            </div>
            <div>
              <dt>Ano de lançamento</dt>
              <dd>{book.anoPublicacao}</dd>
            </div>
            <div>
              <dt>Idioma</dt>
              <dd>{book.idioma || "—"}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Disponibilidade</dt>
              <dd>
                {book.quantidadeExemplares > 0
                  ? `${book.quantidadeExemplares} exemplar(es)`
                  : "Indisponível"}
              </dd>
            </div>
          </dl>
          <div className="detail-actions">
            {admin ? (
              <div className="detail-admin-actions">
                <button className="primary" onClick={onEdit}>
                  Editar informações
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    const amount = Number(
                      window.prompt(
                        `Quantos exemplares adicionar a “${book.titulo}”?`,
                      ),
                    );
                    if (Number.isInteger(amount) && amount > 0) onStock(amount);
                  }}
                >
                  Adicionar estoque
                </button>
              </div>
            ) : (
              <button
                className="primary"
                disabled={book.quantidadeExemplares < 1}
                onClick={onReserve}
              >
                {book.quantidadeExemplares > 0
                  ? "Reservar para retirar em 24 horas"
                  : "Sem exemplares disponíveis"}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
function LoanTable({
  loans,
  loading,
  onReturn,
  onRenew,
}: {
  loans: Loan[];
  loading: boolean;
  onReturn?: (loan: Loan) => void;
  onRenew?: (loan: Loan) => void;
}) {
  const columnCount = 4 + (onReturn ? 2 : 0) + (onRenew ? 1 : 0);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Livro</th>
            {onReturn && <th>Usuário</th>}
            <th>Data do empréstimo</th>
            <th>Devolução prevista</th>
            <th>Status</th>
            {(onReturn || onRenew) && <th>Ação</th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columnCount} className="empty">
                Carregando empréstimos…
              </td>
            </tr>
          ) : (
            loans.map((loan) => (
              <tr key={loan.id}>
                <td>
                  <strong>{loan.titulolivro}</strong>
                </td>
                {onReturn && <td>{loan.nomeusuario}</td>}
                <td>{prettyDate(loan.dataEmprestimo)}</td>
                <td>{prettyDate(loan.dataDevoluçãoPrevista)}</td>
                <td>
                  <span className="status-pill">
                    <span />
                    {loan.Status === "ATIVO" ? "Ativo" : loan.Status}
                  </span>
                </td>
                {onReturn && (
                  <td>
                    <button
                      className="return-btn"
                      onClick={() => onReturn(loan)}
                    >
                      <RotateCcw size={14} /> Devolver
                    </button>
                  </td>
                )}
                {onRenew && (
                  <td>
                    <button
                      className="return-btn"
                      onClick={() => onRenew(loan)}
                    >
                      <RotateCcw size={14} /> Renovar 14 dias
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
          {!loading && !loans.length && (
            <tr>
              <td colSpan={columnCount}>
                <Empty text="Não há empréstimos ativos." />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
function ReservationTable({
  reservations,
  loading,
  admin,
  onPickup,
}: {
  reservations: Reservation[];
  loading: boolean;
  admin: boolean;
  onPickup: (reservation: Reservation) => void;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Livro</th>
            {admin && <th>Leitor</th>}
            <th>Reservado em</th>
            <th>Prazo para retirada</th>
            {admin && <th>Ação</th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={admin ? 5 : 3} className="empty">
                Carregando reservas…
              </td>
            </tr>
          ) : (
            reservations.map((reservation) => (
              <tr key={reservation.id}>
                <td>
                  <strong>{reservation.tituloLivro}</strong>
                </td>
                {admin && <td>{reservation.nomeUsuario}</td>}
                <td>
                  {new Date(reservation.dataReserva).toLocaleString("pt-BR")}
                </td>
                <td>
                  {new Date(reservation.expiraEm).toLocaleString("pt-BR")}
                </td>
                {admin && (
                  <td>
                    <button
                      className="return-btn"
                      onClick={() => onPickup(reservation)}
                    >
                      <CheckCircle2 size={14} /> Confirmar retirada
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
          {!loading && !reservations.length && (
            <tr>
              <td colSpan={admin ? 5 : 3}>
                <Empty
                  text={
                    admin
                      ? "Não há reservas aguardando retirada."
                      : "Você não tem reservas ativas."
                  }
                />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
function UserTable({ users, loading }: { users: User[]; loading: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Telefone</th>
            <th>Perfil</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={4} className="empty">
                Carregando usuários…
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.nome}</strong>
                </td>
                <td>{user.email}</td>
                <td>{user.telefone}</td>
                <td>
                  <span className="role-pill">
                    {user.perfil === "BIBLIOTECARIO"
                      ? "Bibliotecário"
                      : "Leitor"}
                  </span>
                </td>
              </tr>
            ))
          )}
          {!loading && !users.length && (
            <tr>
              <td colSpan={4}>
                <Empty text="Nenhum usuário encontrado." />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <BookOpenText size={23} />
      <span>{text}</span>
    </div>
  );
}
function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">BIBLIOTECA</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
function BookForm({
  book,
  onSave,
  onError,
}: {
  book: Book | null;
  onSave: (value: object) => Promise<void>;
  onError: (error: unknown) => void;
}) {
  const [form, setForm] = useState<BookFormState>(() => ({
    titulo: book?.titulo || "",
    autor: book?.autor || "",
    genero: book?.genero || genres[0],
    isbn: book?.isbn || "",
    anoPublicacao: String(book?.anoPublicacao || new Date().getFullYear()),
    quantidadeExemplares: String(book?.quantidadeExemplares ?? 1),
    sinopse: book?.sinopse || "",
    editora: book?.editora || "",
    idioma: book?.idioma || "",
    imagemCapa: book?.imagemCapa || "",
    imagemVerso: book?.imagemVerso || "",
  }));
  const [busy, setBusy] = useState(false);
  const readImage = async (file: File) => {
    const source = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () =>
        reject(new Error("Não foi possível ler a imagem."));
      reader.readAsDataURL(file);
    });
    const image = new Image();
    image.src = source;
    await image.decode();
    const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas
      .getContext("2d")
      ?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  };
  const chooseImage = async (
    field: "imagemCapa" | "imagemVerso",
    file?: File,
  ) => {
    if (!file) return;
    try {
      const imageData = await readImage(file);
      setForm((previous) => ({ ...previous, [field]: imageData }));
    } catch (error) {
      onError(error);
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onSave({
        ...form,
        anoPublicacao: Number(form.anoPublicacao),
        quantidadeExemplares: Number(form.quantidadeExemplares),
      });
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="form-grid book-form" onSubmit={submit}>
      <label>
        Título
        <input
          required
          maxLength={150}
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
        />
      </label>
      <label>
        Autor
        <input
          required
          maxLength={100}
          value={form.autor}
          onChange={(e) => setForm({ ...form, autor: e.target.value })}
        />
      </label>
      <label>
        Gênero
        <select
          required
          value={form.genero}
          onChange={(e) => setForm({ ...form, genero: e.target.value })}
        >
          {genres.map((g) => (
            <option value={g} key={g}>
              {genreName[g]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Ano de lançamento
        <input
          type="number"
          required
          min="0"
          value={form.anoPublicacao}
          onChange={(e) => setForm({ ...form, anoPublicacao: e.target.value })}
        />
      </label>
      <label>
        Editora
        <input
          required
          maxLength={150}
          value={form.editora}
          onChange={(e) => setForm({ ...form, editora: e.target.value })}
        />
      </label>
      <label>
        Idioma
        <select
          required
          value={form.idioma}
          onChange={(e) => setForm({ ...form, idioma: e.target.value })}
        >
          <option value="">Selecione</option>
          <option>Português</option>
          <option>Inglês</option>
          <option>Espanhol</option>
          <option>Francês</option>
          <option>Outro</option>
        </select>
      </label>
      <label>
        ISBN
        <input
          required
          minLength={10}
          maxLength={13}
          value={form.isbn}
          onChange={(e) => setForm({ ...form, isbn: e.target.value })}
        />
      </label>
      <label>
        Exemplares
        <input
          type="number"
          required
          min="0"
          value={form.quantidadeExemplares}
          onChange={(e) =>
            setForm({ ...form, quantidadeExemplares: e.target.value })
          }
        />
      </label>
      <label className="wide">
        Sinopse
        <textarea
          required
          rows={4}
          value={form.sinopse}
          onChange={(e) => setForm({ ...form, sinopse: e.target.value })}
        />
      </label>
      <div className="image-upload">
        <label>
          Capa do livro
          <input
            type="file"
            accept="image/*"
            required={!form.imagemCapa}
            onChange={(e) =>
              void chooseImage("imagemCapa", e.target.files?.[0])
            }
          />
        </label>
        {form.imagemCapa && <img src={form.imagemCapa} alt="Prévia da capa" />}
      </div>
      <div className="image-upload">
        <label>
          Verso do livro
          <input
            type="file"
            accept="image/*"
            required={!form.imagemVerso}
            onChange={(e) =>
              void chooseImage("imagemVerso", e.target.files?.[0])
            }
          />
        </label>
        {form.imagemVerso && (
          <img src={form.imagemVerso} alt="Prévia do verso" />
        )}
      </div>
      <div className="form-footer wide">
        <span>
          As imagens são ajustadas para caber no catálogo. O ISBN deve ter de 10
          a 13 caracteres.
        </span>
        <button className="primary" disabled={busy}>
          {busy ? "Salvando…" : book ? "Salvar alterações" : "Cadastrar livro"}
        </button>
      </div>
    </form>
  );
}
function UserForm({
  onSave,
  onError,
}: {
  onSave: (value: object) => Promise<void>;
  onError: (error: unknown) => void;
}) {
  const [form, setForm] = useState({
    nome: "",
    telefone: "",
    email: "",
    senha: "",
    perfil: "LEITOR",
  });
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await onSave(form);
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="form-grid" onSubmit={submit}>
      <label className="wide">
        Nome
        <input
          required
          minLength={3}
          maxLength={150}
          value={form.nome}
          onChange={(e) => setForm({ ...form, nome: e.target.value })}
        />
      </label>
      <label>
        Telefone
        <input
          required
          pattern="[0-9]{11}"
          title="Informe 11 números, com DDD."
          placeholder="11999999999"
          value={form.telefone}
          onChange={(e) =>
            setForm({
              ...form,
              telefone: e.target.value.replace(/\D/g, "").slice(0, 11),
            })
          }
        />
      </label>
      <label>
        Email
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </label>
      <label>
        Senha
        <input
          type="password"
          required
          minLength={8}
          value={form.senha}
          onChange={(e) => setForm({ ...form, senha: e.target.value })}
        />
      </label>
      <label>
        Perfil
        <select
          value={form.perfil}
          onChange={(e) => setForm({ ...form, perfil: e.target.value })}
        >
          <option value="LEITOR">Leitor</option>
          <option value="BIBLIOTECARIO">Bibliotecário</option>
        </select>
      </label>
      <div className="form-footer wide">
        <span>A senha precisa ter ao menos 8 caracteres.</span>
        <button className="primary" disabled={busy}>
          {busy ? "Salvando…" : "Cadastrar usuário"}
        </button>
      </div>
    </form>
  );
}
function LoanForm({
  books,
  users,
  admin,
  currentUser,
  onSave,
  onError,
}: {
  books: Book[];
  users: User[];
  admin: boolean;
  currentUser: User | null;
  onSave: (value: object) => Promise<void>;
  onError: (error: unknown) => void;
}) {
  const available = books.filter((book) => book.quantidadeExemplares > 0);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [bookQuery, setBookQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const matchingBooks = available.filter((book) =>
    `${book.titulo} ${book.autor} ${book.isbn}`.toLocaleLowerCase().includes(bookQuery.trim().toLocaleLowerCase()),
  );
  const matchingUsers = users.filter((user) =>
    `${user.nome} ${user.email}`.toLocaleLowerCase().includes(userQuery.trim().toLocaleLowerCase()),
  );
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedBook || (admin && !selectedUser)) return;
    setBusy(true);
    try {
      await onSave({ userId: admin ? selectedUser?.id : currentUser?.id, livroId: selectedBook.id });
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="form-grid" onSubmit={submit}>
      {!available.length ? (
        <div className="empty-state wide">Nenhum livro tem exemplares disponíveis.</div>
      ) : (
        <>
          <SuggestionField
            label="Livro"
            value={bookQuery}
            placeholder="Digite título, autor ou ISBN"
            options={matchingBooks.map((book) => ({ id: book.id, label: book.titulo, detail: `${book.autor} · ${book.quantidadeExemplares} disponíveis` }))}
            onChange={(value) => { setBookQuery(value); setSelectedBook(null); }}
            onSelect={(id) => { const book = available.find((item) => item.id === id) || null; setSelectedBook(book); setBookQuery(book ? book.titulo : ""); }}
          />
          {admin ? (
            <SuggestionField
              label="Usuário"
              value={userQuery}
              placeholder="Digite nome ou email"
              options={matchingUsers.map((user) => ({ id: user.id, label: user.nome, detail: user.email }))}
              onChange={(value) => { setUserQuery(value); setSelectedUser(null); }}
              onSelect={(id) => { const user = users.find((item) => item.id === id) || null; setSelectedUser(user); setUserQuery(user ? user.nome : ""); }}
            />
          ) : (
            <p className="wide form-note">O empréstimo será registrado para {currentUser?.nome}. A devolução está prevista para 14 dias após a retirada.</p>
          )}
          <div className="form-footer wide">
            <span>O sistema não permite repetir um título ativo para o mesmo usuário.</span>
            <button className="primary" disabled={busy || !selectedBook || (admin && !selectedUser) || (!admin && !currentUser?.id)}>
              {busy ? "Registrando…" : "Confirmar empréstimo"}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

function SuggestionField({ label, value, placeholder, options, onChange, onSelect }: { label: string; value: string; placeholder: string; options: { id: number; label: string; detail: string }[]; onChange: (value: string) => void; onSelect: (id: number) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <label className="wide suggestion-field">
      {label}
      <input required autoComplete="off" placeholder={placeholder} value={value} onFocus={() => setOpen(true)} onChange={(event) => { onChange(event.target.value); setOpen(true); }} onBlur={() => window.setTimeout(() => setOpen(false), 120)} />
      {open && value.trim() && (
        <div className="suggestion-list" role="listbox">
          {options.length ? options.slice(0, 8).map((option) => (
            <button type="button" key={option.id} role="option" className="suggestion-option" onMouseDown={(event) => event.preventDefault()} onClick={() => { onSelect(option.id); setOpen(false); }}>
              <strong>{option.label}</strong><span>{option.detail}</span>
            </button>
          )) : <div className="suggestion-empty">Nenhum resultado encontrado</div>}
        </div>
      )}
    </label>
  );
}
function Notice({
  notice,
  clear,
}: {
  notice: { text: string; kind: "success" | "error" } | null;
  clear: () => void;
}) {
  useEffect(() => {
    if (notice) {
      const timer = window.setTimeout(clear, 5000);
      return () => window.clearTimeout(timer);
    }
  }, [notice, clear]);
  return notice ? (
    <div className={`notice ${notice.kind}`}>
      <span>
        {notice.kind === "success" ? (
          <CheckCircle2 size={18} />
        ) : (
          <AlertCircle size={18} />
        )}
      </span>
      {notice.text}
      <button onClick={clear} aria-label="Dispensar">
        <X size={16} />
      </button>
    </div>
  ) : null;
}

export default App;
