import { buildSchema, graphql } from 'graphql';
import { books, genres, loans, readers } from './library.js';

const schema = buildSchema(`
  type Loan { id: ID!, bookId: ID!, readerId: ID!, loanDate: String!, dueDate: String!, returnedOn: String }
  type Reader { id: ID!, name: String! }
  type Query { readers: [Reader!]!, loans: [Loan!]! }
`);
const rootValue = { readers, loans };
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}
export function mockApi(req, res, next) {
  const path = new URL(req.url, 'http://library.local').pathname;
  if (path === '/api/books') {
    if (req.method !== 'GET') return send(res, 405, { message: 'Método no permitido' });
    return send(res, 200, { books, genres });
  }
  if (path !== '/api/graphql') return next();
  if (req.method !== 'POST') return send(res, 405, { errors: [{ message: 'Método no permitido' }] });
  let data = '';
  req.setEncoding('utf8');
  req.on('data', chunk => { if (data.length < 16_384) data += chunk; });
  req.on('end', async () => {
    try {
      const { query, variables, operationName } = JSON.parse(data);
      if (typeof query !== 'string' || !query.trim() || data.length >= 16_384) throw new Error('Solicitud inválida');
      const result = await graphql({ schema, source: query, variableValues: variables, operationName, rootValue });
      send(res, 200, result);
    } catch {
      send(res, 400, { errors: [{ message: 'Solicitud GraphQL inválida' }] });
    }
  });
}
export function libraryMock() {
  const register = server => { server.middlewares.use(mockApi); };
  return { name: 'library-mock', configureServer: register, configurePreviewServer: register };
}
