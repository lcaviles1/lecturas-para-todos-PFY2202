describe('Lecturas para Todos, con backend simulado real', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/books').as('catalog');
    cy.intercept('POST', '/api/graphql').as('circulation');
  });

  it('consume REST y GraphQL, filtra a 10 y conserva filtros entre rutas', () => {
    cy.visit('/');
    cy.wait('@catalog').its('response.statusCode').should('eq', 200);
    cy.wait('@circulation').its('response.body.data.loans').should('have.length.greaterThan', 0);
    cy.get('[data-testid="book-card"]').should('have.length', 22);
    cy.get('select').select('Narrativa');
    cy.get('[data-testid="book-card"]').should('have.length', 10);
    cy.get('input[type=search]').type('mareas');
    cy.get('[data-testid="book-card"]').should('have.length', 1);
    cy.contains('a', 'La casa de las mareas').click();
    cy.location('pathname').should('eq', '/libros/lib-1-1');
    cy.contains('dt', 'Devolución prevista').should('be.visible');
    cy.contains('a', 'Elena Castillo').click();
    cy.location('pathname').should('eq', '/lectores/lec-1');
    cy.contains('01/12/2026').should('be.visible');
    cy.contains('Devuelto').should('be.visible');
    cy.contains('nav a', 'Catálogo').click();
    cy.get('input[type=search]').should('have.value', 'mareas');
    cy.contains('button', 'Limpiar filtros').click();
    cy.get('select').should('have.value', '');
  });

  it('muestra copias agotadas, aplica disponibilidad y recupera un resultado vacío', () => {
    cy.visit('/');
    cy.contains('[data-testid="book-card"]','Un cielo bajo la tinta').contains('0 disponibles').should('be.visible');
    cy.get('select').select('Poesía');
    cy.get('input[type=checkbox]').check();
    cy.contains('a','Un cielo bajo la tinta').should('not.exist');
    cy.get('input[type=search]').type('no existe');
    cy.contains('h2','No encontramos libros').should('be.visible');
    cy.contains('button','Limpiar filtros').click();
    cy.get('[data-testid="book-card"]').should('have.length',22);
  });

  it('permite entrar directamente y navegar por lectores y libros en móvil', () => {
    cy.viewport(390, 844);
    cy.visit('/lectores');
    cy.contains('h1','Lectores y préstamos').should('be.visible');
    cy.get('[aria-label="Ver historial de Mateo San Martín"]').click();
    cy.contains('h1','Mateo San Martín').should('be.visible');
    cy.contains('a','Un cielo bajo la tinta').click();
    cy.contains('h1','Un cielo bajo la tinta').should('be.visible');
    cy.contains('2 prestadas').should('be.visible');
    cy.document().then(document => expect(document.documentElement.scrollWidth).to.be.at.most(390));
    cy.visit('/libros/lib-1-2');
    cy.contains('No hay préstamos para mostrar.').should('be.visible');
  });

  it('se recupera de una falla inicial REST', () => {
    cy.intercept({ method: 'GET', url: '/api/books', times: 1 }, { statusCode: 503, body: {} });
    cy.visit('/');
    cy.get('[role="alert"]').should('contain','No se pudo leer el catálogo REST.');
    cy.contains('button','Reintentar').click();
    cy.get('[data-testid="book-card"]').should('have.length',22);
  });

  it('recupera la consulta GraphQL tras un error y permite volver desde una ruta desconocida', () => {
    cy.intercept({ method:'POST', url:'/api/graphql', times:1 }, { statusCode: 503, body: { errors:[{message:'No disponible'}] } });
    cy.visit('/libros/no-existe');
    cy.get('[role="alert"]').should('contain','GraphQL');
    cy.contains('button','Reintentar').click();
    cy.contains('h2','Libro no encontrado').should('be.visible');
    cy.contains('a','Volver al catálogo').click();
    cy.get('[data-testid="book-card"]').should('have.length',22);
  });
});
