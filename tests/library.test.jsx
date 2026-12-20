import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { books, genres, loans, readers } from '../mock/library.js';
import { App } from '../src/App.jsx';
import { activeLoans, filterCatalog, formatDate, inventory } from '../src/domain.js';
import { CIRCULATION, fetchCatalog } from '../src/services.js';
import { createLibraryStore } from '../src/store.js';

const payload = { books, genres };
const fallback = { request: { query: CIRCULATION }, result: { data: { loans: loans.map(loan => ({...loan, __typename: "Loan"})), readers: readers.map(reader => ({...reader, __typename: "Reader"})) } } };

function setup(path = '/', mocks = [fallback]) {
  const store = createLibraryStore();
  render(
    <Provider store={store}>
      <MockedProvider mocks={mocks}>
        <MemoryRouter initialEntries={[path]}><App /></MemoryRouter>
      </MockedProvider>
    </Provider>,
  );
  return store;
}

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => payload });
});

test('cap limit, no-results, available copies, normalized search and active loans', () => {
  expect(filterCatalog({ books, genre: 'Narrativa', query: '', availableOnly: false }, loans)).toHaveLength(10);
  expect(filterCatalog({ books, genre: '', query: '   orbita  ', availableOnly: true }, loans)[0].title)
    .toBe('Órbita de agua');
  expect(filterCatalog({ books, genre: 'Poesía', query: '', availableOnly: true }, loans))
    .not.toContainEqual(books.find(book => book.id === 'lib-2-1'));
  expect(inventory(books[0], loans)).toEqual({ borrowed: 2, available: 1 });
  expect(activeLoans(loans, 'lib-1-2')).toEqual([]);
  expect(formatDate('2026-11-20')).toBe('20/11/2026');
  expect(formatDate(null)).toBe('Pendiente');
});

test('REST rejects HTTP errors and malformed payloads before allowing catalog', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true, json: async () => ({}) });
  await expect(fetchCatalog()).rejects.toThrow('No se pudo');
  await expect(fetchCatalog()).rejects.toThrow('formato');
  await expect(fetchCatalog()).resolves.toEqual(payload);
});

test('catalog filters genre, availability and ISBN, navigates and preserves global Redux filters', async () => {
  const store = setup();
  await screen.findByRole('heading',{ name: 'Siempre queda otra página.' });
  expect(global.fetch).toHaveBeenCalledWith('/api/books', { headers: { accept: 'application/json' } });
  expect(screen.getAllByTestId('book-card')).toHaveLength(22);
  fireEvent.change(screen.getByRole('combobox', { name: 'Género' }), { target: { value: 'Narrativa' } });
  expect(screen.getAllByTestId('book-card')).toHaveLength(10);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: books[0].isbn } });
  expect(screen.getAllByTestId('book-card')).toHaveLength(1);
  fireEvent.click(screen.getByRole('link', { name: 'La casa de las mareas' }));
  expect(screen.getByRole('heading', { name: 'Préstamos activos' })).toBeVisible();
  expect(screen.getByText('26/12/2026')).toBeVisible();
  fireEvent.click(screen.getByRole('link', { name: 'Elena Castillo' }));
  expect(screen.getByRole('heading', { name: 'Elena Castillo' })).toBeVisible();
  expect(screen.getByText('Devuelto')).toBeVisible();
  expect(screen.getByText('01/12/2026')).toBeVisible();
  fireEvent.click(screen.getByRole('link', { name: 'Catálogo' }));
  expect(screen.getByRole('searchbox')).toHaveValue(books[0].isbn);
  expect(store.getState().catalog.genre).toBe('Narrativa');
  fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Poesía' } });
  fireEvent.click(screen.getByRole('checkbox', { name: 'Solo disponibles' }));
  expect(screen.queryByRole('link', { name: 'Un cielo bajo la tinta' })).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'xxxxx' } });
  expect(screen.getByRole('heading', { name: 'No encontramos libros' })).toBeVisible();
});

test('direct navigation to catalog item with no current loans shows an explicit empty state', async () => {
  setup('/libros/lib-1-2');
  expect(await screen.findByRole('heading', { name: 'El bosque de los años' })).toBeVisible();
  expect(screen.getByText('No hay préstamos para mostrar.')).toBeVisible();
});

test('reader list links to profile and its related books', async () => {
  setup('/lectores');
  await screen.findByRole('heading', { name: 'Lectores y préstamos' });
  fireEvent.click(screen.getByRole('link', {name: 'Ver historial de Mateo San Martín'}));
  const list = screen.getByRole('list', { name: 'Préstamos' });
  expect(within(list).getAllByText('Activo')).toHaveLength(2);
  fireEvent.click(within(list).getByRole('link', { name: 'Un cielo bajo la tinta' }));
  expect(screen.getByRole('heading', { name: 'Un cielo bajo la tinta' })).toBeVisible();
  expect(screen.getByText('0 disponibles')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Joaquín Rivas' })).toBeVisible();
});

test.each([
  ['/lectores/no-existe','Lector no encontrado'],
  ['/libros/no-existe','Libro no encontrado'],
  ['/error-de-ruta','Página no encontrada'],
])('handles missing route %s', async (path, title) => {
  setup(path);
  expect(await screen.findByRole('heading', { name: title })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href','/');
});

test('REST failure is reported and retries successfully', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false });
  setup();
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo leer el catálogo REST.');
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByRole('heading',{ name: 'Siempre queda otra página.' })).toBeVisible();
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('GraphQL failure is reported and retries successfully', async () => {
  setup('/', [{ request: { query: CIRCULATION }, error: new Error('sin red') }, fallback]);
  expect(await screen.findByRole('alert')).toHaveTextContent('servicio GraphQL');
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  await waitFor(() => expect(screen.getByRole('heading',{ name: 'Siempre queda otra página.' })).toBeVisible());
});
