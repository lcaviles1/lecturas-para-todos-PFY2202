# Lecturas para Todos

Evaluación Final Transversal · Desarrollo Frontend II (PFY2202) · Semana 9, Forma B  
**Lucas Avilés Arias**

Sistema de consulta para el catálogo y los préstamos de una biblioteca ficticia. No requiere cuentas y no admite crear, editar ni eliminar datos.

## Ejecutar

Requisitos: Node.js 22 o 24 y npm. No se necesitan claves, bases de datos ni servicios externos.

```bash
npm ci
npm run dev
```

Abre la URL que informa Vite (normalmente `http://localhost:5173`). Para evaluar la compilación:

```bash
npm run build
npm run preview
```

Ejecuta el proyecto con Vite: abrir el archivo HTML directamente o alojar solo la carpeta estática no levanta los servicios mock. `index.html` es el punto de entrada de la aplicación y la generación empaqueta sus recursos.

## Funcionalidades

- El catálogo muestra título, autor, ISBN, copias disponibles y prestadas y lectores con préstamos activos. La colección mock tiene 24 títulos en 4 géneros; se muestran hasta 10 por género.
- La búsqueda combina título, autor o ISBN, género y disponibilidad. El filtro persiste al navegar entre fichas gracias a Redux.
- La ficha del libro muestra quién ocupa cada copia; la ficha del lector muestra libros activos y devueltos, fecha de préstamo y devolución prevista y real.
- La aplicación maneja estados de carga, fallo con opción de reintento, resultados vacíos y rutas inexistentes. La interfaz usa Tailwind y se adapta a móvil y escritorio.
- Los nombres, títulos, ISBN y préstamos son fixtures ficticios. El ISBN tiene formato y dígito de control válidos, pero no representa una edición real.

## Arquitectura

| Pieza | Implementación |
| --- | --- |
| Navegación | React Router: `/`, `/libros/:id`, `/lectores`, `/lectores/:id`; ruta de respaldo para 404. |
| Estado global | Redux Toolkit: filtros y estado del catálogo REST; Apollo Client: consulta y caché de lectores y préstamos. |
| Catálogo REST | `GET /api/books` responde con libros, géneros y stock total. |
| Circulación GraphQL | `POST /api/graphql` ejecuta un esquema real de solo lectura en `graphql-js`; consulta `Circulation` desde Apollo Client. |
| Backend mock | `mock/backend.js` registra ambos endpoints en Vite (desarrollo y preview). Los dos leen los fixtures de `mock/library.js`. |
| Disponibilidad | Stock total menos préstamos activos. Los préstamos con fecha de devolución real no restan copias. |
| Presentación | Componentes semánticos React, Tailwind CSS, foco visible, accesos con teclado, texto auxiliar para carga y errores. |

El dominio se separa en `src/domain.js`, el acceso a servicios en `src/services.js` y las acciones y el estado en `src/store.js`. Se excluyen deliberadamente login y mutaciones de los servicios.

## Pruebas y calidad

```bash
npm run lint
npm run coverage
npm run test:e2e
```

- **Jest + React Testing Library:** prueba modelo de inventario y filtros, componentes, navegación y errores HTTP/GraphQL. Cobertura del frontend en `coverage/unit/coverage-summary.json`; el script exige superar 70%.
- **Cypress:** levanta el proyecto instrumentado en `127.0.0.1:4173`. Usa el backend simulado real para los recorridos, e inyecta fallas de red únicamente para probar recuperación. Registra cobertura de ejecución en `coverage/e2e/coverage-summary.json`. El objetivo del encargo es superar 50% de líneas del frontend.
- Ambos informes excluyen `src/main.jsx` (montaje de dependencias) y no cuentan CSS, fixtures ni dependencias.
- Si el entorno restringe la descarga del ejecutable Cypress, instala sus dependencias con `CYPRESS_INSTALL_BINARY=0 npm ci` y usa un ejecutable 14.5.4 ya instalado (o ejecuta `npx cypress install` en un entorno autorizado).

### Recorrido de revisión

1. Cambia el género a Narrativa: aparecen 10 títulos. Busca «mareas»; abre el único resultado.
2. En el libro consulta disponibilidad, lector y fechas. Abre Elena Castillo para comprobar el historial de activos y devueltos.
3. Vuelve al catálogo: el filtro sigue activo. Límpialo. Selecciona Poesía; «Un cielo bajo la tinta» tiene 0 disponibles y desaparece al marcar «Solo disponibles».
4. Cambia a una pantalla móvil y abre la lista de lectores. Verifica el uso desde el teclado o el control táctil.

**Uso de IA:** ChatGPT asistió en el diseño e implementación del prototipo y las pruebas automatizadas.

## Resultados verificados

Jest y React Testing Library: 10 pruebas, 98,94 % de cobertura de líneas. Cypress: 5 pruebas, 99,12 % de líneas. ESLint y compilación exitosos. La cobertura corresponde a las unidades instrumentadas del frontend; los totales y métricas restantes están en docs/resultados-pruebas.json.

Se utilizó asistencia de IA para construir, revisar y probar el proyecto.
