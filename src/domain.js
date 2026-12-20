export const MAX_PER_GENRE = 10;
const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function activeLoans(loans, bookId) {
  return loans.filter(loan => loan.bookId === bookId && !loan.returnedOn);
}
export function inventory(book, loans) {
  const borrowed = activeLoans(loans, book.id).length;
  return { borrowed, available: Math.max(0, book.copies - borrowed) };
}
export function filterCatalog({ books, genre, query, availableOnly }, loans) {
  const term = normalize(query);
  const byGenre = new Map();
  return books.filter(book => {
    if (genre && genre !== book.genre) return false;
    if (term && ![book.title, book.author, book.isbn].some(text => normalize(text).includes(term))) return false;
    if (availableOnly && !inventory(book, loans).available) return false;
    const count = byGenre.get(book.genre) ?? 0;
    if (count >= MAX_PER_GENRE) return false;
    byGenre.set(book.genre, count + 1);
    return true;
  });
}
export const formatDate = date => date?.split('-').reverse().join('/') ?? 'Pendiente';
