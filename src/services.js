import { ApolloClient, InMemoryCache, createHttpLink, gql } from '@apollo/client';

export const CIRCULATION = gql`
  query Circulation {
    readers { id name }
    loans { id bookId readerId loanDate dueDate returnedOn }
  }
`;

export function makeApollo() {
  return new ApolloClient({
    link: createHttpLink({ uri: '/api/graphql' }),
    cache: new InMemoryCache(),
    devtools: { enabled: false },
  });
}

export async function fetchCatalog() {
  const response = await fetch('/api/books', { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error('No se pudo leer el catálogo REST.');
  const data = await response.json();
  if (!Array.isArray(data?.books) || !Array.isArray(data?.genres)) {
    throw new Error('La respuesta del catálogo no tiene el formato esperado.');
  }
  return data;
}
