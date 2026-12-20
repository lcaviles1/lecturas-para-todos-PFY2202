const shelves = [
  ['Narrativa', '#52705a', [
    ['La casa de las mareas','Marina del Solar','Una familia reconstruye su historia al regresar a la costa.'],
    ['El bosque de los años','Elisa Valdés','Una caminata que vuelve una y otra vez al mismo recuerdo.'],
    ['Cuaderno del sur','Tomás Ardiles','Correspondencia entre una isla y una ciudad que cambia.'],
    ['El puente de niebla','Luz Calderón','Una mujer busca un lugar en un pueblo sin mapas.'],
    ['La estación vacía','Julio Prado','Un guardavía escucha historias en el último tren.'],
    ['Orilla de invierno','Javiera Acosta','Tres generaciones se reencuentran durante una tormenta.'],
    ['Mediodía en el valle','Santiago Montes','Una novela sobre el regreso y lo que ya no se puede reparar.'],
    ['Los nombres del río','Martina Reyes','Voces que se cruzan en un barrio junto al agua.'],
    ['Las horas quietas','Francisca Sola','Una casa se transforma con la llegada de sus nuevos habitantes.'],
    ['La calle de las luces','Iñaki Plata','La noche esconde conversaciones detrás de cada ventana.'],
    ['La demora','Paula Olmedo','Un viaje interminable entre ciudades cercanas.'],
    ['Un mapa de arena','Gabriel Naranjo','Una amistad se cuenta a partir de los lugares donde se perdió.'],
  ]],
  ['Poesía', '#99513e', [
    ['Un cielo bajo la tinta','Isabel Mella','Versos sobre el pulso de escribir y lo que queda fuera de la página.'],
    ['Manual de las sombras','Camilo Salinas','Poemas breves sobre calles, reflejos y silencios.'],
    ['Ceniza en la ventana','Antonia Oliva','Poemas de la vida doméstica y los paisajes de infancia.'],
    ['El agua aprende','Daniela Solar','Las estaciones vistas desde el ritmo de los ríos.'],
  ]],
  ['Ensayo', '#55567c', [
    ['El oficio de observar','Gabriela Ponce','Apuntes sobre la atención y la lectura del mundo cotidiano.'],
    ['Formas de habitar','Nicolás Lira','Ensayos sobre lo común, la ciudad y el espacio público.'],
    ['La lenta intemperie','Amelia Durán','Una reflexión sobre la naturaleza en los bordes urbanos.'],
    ['El rumor del archivo','Oscar Vera','Cómo se construye una memoria con papeles y testimonios.'],
  ]],
  ['Ciencia ficción', '#325f70', [
    ['Órbita de agua','Noelia Rojas','Una colonia lunar recibe el eco de una lluvia terrestre.'],
    ['Después del silencio','Matías Donoso','Un cartógrafo traduce las señales de una civilización remota.'],
    ['Puerto de auroras','Laura Figueroa','Una nave científica se pierde entre dos tiempos.'],
    ['Siete futuros posibles','Ernesto Vicuña','Relatos de sistemas planetarios que tomaron caminos opuestos.'],
  ]],
];

function isbnFor(number) {
  const base = `978956900${String(number).padStart(3, '0')}`;
  const sum = [...base].reduce((acc, digit, index) => acc + Number(digit) * (index % 2 ? 3 : 1), 0);
  return base + String((10 - sum % 10) % 10);
}

export const genres = shelves.map(([genre]) => genre);
export const books = shelves.flatMap(([genre, color, entries], g) =>
  entries.map(([title, author, summary], n) => ({
    id: `lib-${g + 1}-${n + 1}`, title, author, summary, genre, color,
    isbn: isbnFor(g * 30 + n + 1),
    copies: g === 1 && n === 0 ? 2 : 3 + n % 4,
  })),
);
export const readers = [
  { id: 'lec-1', name: 'Elena Castillo' },
  { id: 'lec-2', name: 'Mateo San Martín' },
  { id: 'lec-3', name: 'Sofía Araya' },
  { id: 'lec-4', name: 'Joaquín Rivas' },
  { id: 'lec-5', name: 'Marta Núñez' },
  { id: 'lec-6', name: 'Ignacio Vidal' },
];
export const loans = [
  ['lib-1-1','lec-1','2026-12-10','2026-12-26',null],
  ['lib-1-1','lec-2','2026-12-16','2026-12-29',null],
  ['lib-1-3','lec-3','2026-12-14','2026-12-28',null],
  ['lib-2-1','lec-2','2026-12-12','2026-12-28',null],
  ['lib-2-1','lec-4','2026-12-15','2026-12-29',null],
  ['lib-2-2','lec-5','2026-12-17','2026-12-30',null],
  ['lib-3-1','lec-3','2026-12-07','2026-12-22',null],
  ['lib-4-1','lec-1','2026-12-08','2026-12-23',null],
  ['lib-4-2','lec-6','2026-12-16','2026-12-29',null],
  ['lib-1-2','lec-1','2026-11-19','2026-12-03','2026-12-01'],
  ['lib-3-2','lec-5','2026-11-20','2026-12-05','2026-12-04'],
].map(([bookId, readerId, loanDate, dueDate, returnedOn], index) =>
  ({ id: `pre-${index + 1}`, bookId, readerId, loanDate, dueDate, returnedOn }),
);
