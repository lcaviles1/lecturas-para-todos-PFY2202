import { useEffect, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { Link, NavLink, Route, Routes, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CIRCULATION } from './services.js';
import { chooseAvailable, chooseGenre, loadCatalog, resetFilters, writeSearch } from './store.js';
import { activeLoans, filterCatalog, formatDate, inventory } from './domain.js';

const empty = [];
const navStyle = ({ isActive }) =>
  'rounded-full px-4 py-2 text-sm font-semibold ' + (isActive ? 'bg-cream text-leaf' : 'text-cream hover:bg-pine');

function Layout({ children }) {
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:z-20 focus:bg-cream focus:p-3">
        Saltar al contenido
      </a>
      <header className="bg-leaf text-cream">
        <div className="site-width flex flex-wrap items-center justify-between gap-4 py-5">
          <Link to="/" className="flex items-center gap-3" aria-label="Lecturas para Todos, inicio">
            <span className="brand-mark" aria-hidden="true">L<span> / </span>T</span>
            <span className="font-display text-xl font-bold tracking-tight">Lecturas para Todos</span>
          </Link>
          <nav aria-label="Navegación principal" className="flex gap-1">
            <NavLink to="/" end className={navStyle}>Catálogo</NavLink>
            <NavLink to="/lectores" className={navStyle}>Lectores</NavLink>
          </nav>
        </div>
      </header>
      <main className="site-width min-h-[70vh] pb-14 pt-6 sm:pt-8" id="contenido">{children}</main>
      <footer className="border-t border-rule">
        <div className="site-width flex flex-wrap justify-between gap-3 py-6 text-sm text-muted">
          <span className="font-semibold">Lecturas para Todos</span>
          <span>Biblioteca de demostración · Datos ficticios · Solo consulta</span>
        </div>
      </footer>
    </>
  );
}

function Intro({ label, title, children }) {
  return (
    <section className="hero overflow-hidden rounded-2xl bg-leaf px-6 py-9 text-cream md:px-11 md:py-12">
      <div className="relative z-10 max-w-2xl">
        <p className="eyebrow text-[#d6e4d3]">{label}</p>
        <h1 className="mt-4 font-display text-4xl leading-[1.06] tracking-tight sm:text-6xl">{title}</h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#e2eadc] sm:text-base">{children}</p>
      </div>
      <div className="shelf" aria-hidden="true"><i /><i /><i /><i /><i /></div>
    </section>
  );
}

function Notice({ title, children, actions }) {
  return (
    <section className="mt-6 rounded-xl border border-rule bg-cream p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 text-muted">{children}</p>
      {actions && <div className="mt-4">{actions}</div>}
    </section>
  );
}

function Cover({ book }) {
  return (
    <div aria-hidden="true" className="cover" style={{ '--cover': book.color }}>
      <span className="cover-ring" />
      <span className="relative z-10 font-display tracking-wide">{book.title.split(' ').slice(0, 2).join(' ')}</span>
      <span className="cover-line" />
    </div>
  );
}
function Stock({ book, loans }) {
  const { borrowed, available } = inventory(book, loans);
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold" aria-label="Copias">
      <span className={'rounded-full px-3 py-1.5 ' + (available ? 'bg-sage text-leaf' : 'bg-amberleaf text-ink')}>
        {available} {available === 1 ? 'disponible' : 'disponibles'}
      </span>
      <span className="rounded-full border border-rule px-3 py-1.5 text-muted">
        {borrowed} {borrowed === 1 ? 'prestada' : 'prestadas'}
      </span>
    </div>
  );
}

function LoanNames({ entries, readersById }) {
  if (!entries.length) return <p className="mt-2 text-sm text-muted">Sin préstamos activos.</p>;
  return (
    <ul aria-label="Lectores con préstamos activos" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
      {entries.map(({ id, readerId }) => {
        const reader = readersById[readerId];
        return <li key={id}>{reader
          ? <Link className="text-link" to={`/lectores/${readerId}`}>{reader.name}</Link>
          : <span className="text-muted">Lector no disponible</span>}</li>;
      })}
    </ul>
  );
}

function BookCard({ book, context }) {
  const entries = activeLoans(context.loans, book.id);
  return (
    <article data-testid="book-card" className="rounded-xl border border-rule bg-cream p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <Cover book={book} />
        <div className="min-w-0">
          <p className="eyebrow text-muted">{book.genre}</p>
          <h2 className="mt-1 text-balance font-display text-2xl leading-tight">
            <Link to={`/libros/${book.id}`} className="hover:underline">{book.title}</Link>
          </h2>
          <p className="mt-1 text-sm text-muted">{book.author}</p>
          <p className="mt-1 break-all text-xs tabular-nums text-muted">ISBN {book.isbn}</p>
        </div>
      </div>
      <Stock book={book} loans={context.loans} />
      <LoanNames entries={entries} readersById={context.readersById} />
    </article>
  );
}

function Catalog({ context }) {
  const state = useSelector(s => s.catalog);
  const dispatch = useDispatch();
  const visible = useMemo(() => filterCatalog(state, context.loans), [state, context.loans]);
  const filtered = !!(state.genre || state.query || state.availableOnly);

  return (
    <>
      <Intro label="Biblioteca · Catálogo" title="Siempre queda otra página.">
        Explora la colección, encuentra copias disponibles y consulta quién tiene cada libro en préstamo.
      </Intro>
      <section aria-label="Filtros del catálogo" className="mt-6 rounded-xl border border-rule bg-cream p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto] md:items-end">
          <label className="field-label">Busca un libro
            <input className="field" type="search" value={state.query} placeholder="Título, autor o ISBN"
              onChange={event => dispatch(writeSearch(event.target.value))} />
          </label>
          <label className="field-label">Género
            <select className="field" value={state.genre} onChange={event => dispatch(chooseGenre(event.target.value))}>
              <option value="">Todos los géneros</option>
              {state.genres.map(genre => <option key={genre}>{genre}</option>)}
            </select>
          </label>
          <label className="flex min-h-11 items-center gap-2 px-1 text-sm font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-leaf" checked={state.availableOnly}
              onChange={event => dispatch(chooseAvailable(event.target.checked))} />
            Solo disponibles
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3">
          <p role="status" className="text-sm text-muted">
            {visible.length} {visible.length === 1 ? 'título' : 'títulos'} · Hasta 10 por género
          </p>
          {filtered && <button type="button" className="text-link text-sm" onClick={() => dispatch(resetFilters())}>
            Limpiar filtros
          </button>}
        </div>
      </section>
      {visible.length
        ? <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visible.map(book => <BookCard key={book.id} book={book} context={context} />)}</div>
        : <Notice title="No encontramos libros">Prueba otro género, desactiva el filtro de disponibilidad o cambia la búsqueda.</Notice>}
    </>
  );
}

function BackLink({ to = '/', children = 'Volver al catálogo' }) {
  return <Link to={to} className="text-link inline-block text-sm"><span aria-hidden="true">← </span>{children}</Link>;
}
function Missing({ title, children }) {
  return <><BackLink /><Notice title={title}>{children}</Notice></>;
}

function LoanRows({ entries, context, showReader = false }) {
  if (!entries.length) return <p className="rounded-xl bg-sage p-4 text-sm text-muted">No hay préstamos para mostrar.</p>;
  return (
    <ul aria-label="Préstamos" className="grid gap-3">
      {entries.map(loan => {
        const related = showReader ? context.readersById[loan.readerId] : context.booksById[loan.bookId];
        const to = showReader ? `/lectores/${loan.readerId}` : `/libros/${loan.bookId}`;
        return (
          <li key={loan.id} className="rounded-xl border border-rule bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {related
                ? <Link className="text-link font-semibold" to={to}>{showReader ? related.name : related.title}</Link>
                : <span className="font-semibold">Registro sin detalle</span>}
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${loan.returnedOn ? 'bg-sage' : 'bg-amberleaf'}`}>
                {loan.returnedOn ? 'Devuelto' : 'Activo'}
              </span>
            </div>
            {!showReader && related && <p className="mt-1 text-sm text-muted">{related.author} · ISBN {related.isbn}</p>}
            <dl className="mt-3 grid grid-cols-1 gap-2 text-sm min-[420px]:grid-cols-3">
              <div><dt className="text-muted">Préstamo</dt><dd className="font-semibold">{formatDate(loan.loanDate)}</dd></div>
              <div><dt className="text-muted">Devolución prevista</dt><dd className="font-semibold">{formatDate(loan.dueDate)}</dd></div>
              <div><dt className="text-muted">Devolución real</dt><dd className="font-semibold">{formatDate(loan.returnedOn)}</dd></div>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}

function BookDetail({ context }) {
  const { id } = useParams();
  const book = context.booksById[id];
  if (!book) return <Missing title="Libro no encontrado">El libro solicitado no existe en el catálogo simulado.</Missing>;
  const entries = activeLoans(context.loans, id);
  return (
    <>
      <BackLink />
      <section className="mt-4 rounded-2xl border border-rule bg-cream p-5 sm:p-8">
        <div className="flex items-start gap-5">
          <Cover book={book} />
          <div className="min-w-0">
            <p className="eyebrow text-muted">{book.genre}</p>
            <h1 className="mt-1 font-display text-3xl sm:text-5xl">{book.title}</h1>
            <p className="mt-2 text-muted">{book.author} · ISBN {book.isbn}</p>
            <p className="mt-3">{book.summary}</p>
            <Stock book={book} loans={context.loans} />
          </div>
        </div>
      </section>
      <h2 className="mb-3 mt-7 font-display text-2xl">Préstamos activos</h2>
      <LoanRows entries={entries} context={context} showReader />
    </>
  );
}

function ReaderList({ context }) {
  return (
    <>
      <Intro label="Biblioteca · Circulación" title="Lectores y préstamos">
        Revisa el historial de cada lector, sus libros activos y las fechas de devolución.
      </Intro>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {context.readers.map(reader => {
          const active = context.loans.filter(loan => loan.readerId === reader.id && !loan.returnedOn).length;
          return (
            <article key={reader.id} className="rounded-xl border border-rule bg-cream p-5">
              <p className="eyebrow text-muted">Ficha de lector</p>
              <h2 className="mt-3 font-display text-2xl"><Link className="hover:underline" to={`/lectores/${reader.id}`}>{reader.name}</Link></h2>
              <p className="mt-2 text-sm text-muted">{active} {active === 1 ? 'préstamo activo' : 'préstamos activos'}</p>
              <Link to={`/lectores/${reader.id}`} className="text-link mt-3 inline-block text-sm" aria-label={`Ver historial de ${reader.name}`}>Ver historial →</Link>
            </article>
          );
        })}
      </div>
    </>
  );
}

function ReaderDetail({ context }) {
  const { id } = useParams();
  const reader = context.readersById[id];
  if (!reader) return <Missing title="Lector no encontrado">El código solicitado no corresponde a un lector de la biblioteca.</Missing>;
  const entries = context.loans.filter(loan => loan.readerId === id)
    .sort((a, b) => Number(!!a.returnedOn) - Number(!!b.returnedOn) || b.loanDate.localeCompare(a.loanDate));
  return (
    <>
      <BackLink to="/lectores">Volver a lectores</BackLink>
      <div className="mb-5 mt-4">
        <p className="eyebrow text-muted">Ficha de lector</p>
        <h1 className="mt-2 font-display text-4xl">{reader.name}</h1>
        <p className="mt-2 text-muted">Historial de libros prestados y devueltos.</p>
      </div>
      <LoanRows entries={entries} context={context} />
    </>
  );
}

export function App() {
  const dispatch = useDispatch();
  const { books, status, error } = useSelector(s => s.catalog);
  const network = useQuery(CIRCULATION);
  const { readers = empty, loans = empty } = network.data ?? {};
  const context = useMemo(() => ({
    readers, loans, booksById: Object.fromEntries(books.map(book => [book.id, book])),
    readersById: Object.fromEntries(readers.map(reader => [reader.id, reader])),
  }), [books, readers, loans]);

  useEffect(() => { if (status === 'idle') dispatch(loadCatalog()); }, [dispatch, status]);

  return (
    <Layout>
      {status === 'error' || network.error
        ? (
          <div role="alert">
            <Notice title="No pudimos conectar con la biblioteca" actions={<button type="button" className="button" onClick={() => {
              if (status === 'error') dispatch(loadCatalog());
              if (network.error) network.refetch().catch(() => {});
            }}>Reintentar</button>}>
              {status === 'error' ? error : 'El servicio GraphQL de préstamos no respondió. Intenta nuevamente.'}
            </Notice>
          </div>
        )
        : status !== 'success' || network.loading
          ? <p role="status" className="mt-8 rounded-xl border border-rule bg-cream p-5">Cargando catálogo y préstamos…</p>
          : (
            <Routes>
              <Route path="/" element={<Catalog context={context} />} />
              <Route path="/libros/:id" element={<BookDetail context={context} />} />
              <Route path="/lectores" element={<ReaderList context={context} />} />
              <Route path="/lectores/:id" element={<ReaderDetail context={context} />} />
              <Route path="*" element={<Missing title="Página no encontrada">La dirección no corresponde a una sección de la biblioteca.</Missing>} />
            </Routes>
          )}
    </Layout>
  );
}
