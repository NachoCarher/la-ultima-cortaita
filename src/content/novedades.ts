// Novedades para el jugador: las últimas versiones, en sus palabras. La primera tiene que ser la de
// package.json (lo comprueba un test). El registro completo, para el repo, está en CHANGELOG.md.

export interface Novedad {
  version: string;
  fecha: string; // AAAA-MM-DD
  cambios: string[];
}

export const NOVEDADES: Novedad[] = [
  {
    version: '1.17.1',
    fecha: '2026-12-16',
    cambios: [
      'Traspasar el bar ya suena a cierre: se echa la persiana, el bar se queda en silencio y vuelve a arrancar con una cadencia por todo lo alto.',
      'Comprar con Solera suena a brindis, no a caja registradora. Y cuando completas una criadera, con campanillas.',
    ],
  },
  {
    version: '1.17.0',
    fecha: '2026-12-15',
    cambios: [
      'La racha es tuya: solo cuentan las cortaitas que tiras tú. El grifo automático cobra lo suyo, pero ya no te sube la racha ni el bonus.',
      'Si se te cae el vaso por la barra, la racha se acaba entera, no a la mitad. Frenarlo antes de llegar al cliente sigue valiendo.',
      'El contador de la racha da un saltito con cada una de libro y se pone rojo cuando se rompe.',
    ],
  },
  {
    version: '1.16.1',
    fecha: '2026-12-15',
    cambios: [
      'En Nervión el derbi ya no es de nadie en concreto: se elige entre los verdiblancos y los rojiblancos. La rivalidad, la misma.',
      '«La del Sevici» ahora es «La de la bici». Sigue llegando sudando y pidiendo tinto de verano.',
    ],
  },
  {
    version: '1.16.0',
    fecha: '2026-12-12',
    cambios: [
      'Los grandes momentos suenan: palmas y cadencia andaluza al liberar un barrio o traspasar, campanillas con cada logro y parroquiano, y un ¡olé! cuando le paras los pies a Brunchify (que también tiene su sintonía, fría como su café de avena).',
      'En Android, el móvil da un toque al clavarla, al romper un vaso y en los hitos. No se oye, así que viene puesto; se quita en Ajustes.',
    ],
  },
  {
    version: '1.15.0',
    fecha: '2026-12-12',
    cambios: [
      'Con el sonido puesto, el bar tiene ambiente: murmullo en la barra, más gente cuanta más cuota tengas y, por la mañana, cucharillas y cafetera.',
      'Y música flamenca: un tanguillo para el desayuno, una rumba para el resto del día… y la sintonía de Brunchify cuando saca campaña. Cada cosa tiene su volumen en Ajustes.',
      'Los vasos rotos suenan a cristal de verdad.',
    ],
  },
  {
    version: '1.14.0',
    fecha: '2026-12-11',
    cambios: [
      'El bar ya suena… si quieres: viene callado, que aquí se viene a trabajar. Enciéndelo en el altavoz de arriba.',
      'Se oye el grifo llenando el vaso, la cortaita corriendo por la barra, las propinas y los vasos al suelo. Y cada cortaita de libro seguida sube una nota de guitarra flamenca: completa la escala y te cae un rasgueo.',
    ],
  },
  {
    version: '1.13.0',
    fecha: '2026-12-10',
    cambios: [
      '«Lunch en mi barrio»: Vera Filter entra con su palo selfie a grabar. Tírale una cortaita: si es de libro, cinco estrellas y el bar se llena; si se te cae… lo graba todo.',
    ],
  },
  {
    version: '1.12.0',
    fecha: '2026-12-10',
    cambios: [
      'Tu mejor racha de cortaitas de libro se guarda para siempre. Cuando batas un peldaño nuevo (10, 25, 50…), podrás presumir con su tarjeta.',
      'Logro nuevo, «El grifo es tuyo»: 100 de libro seguidas. Con él, la racha llega hasta +30 %.',
    ],
  },
  {
    version: '1.11.0',
    fecha: '2026-12-10',
    cambios: [
      'El Encargado cuenta qué compra y para qué ahorra, y lleva un historial del barrio.',
      'Al cliente que se queja se le calma con una cortaita bien deslizada.',
    ],
  },
  {
    version: '1.10.0',
    fecha: '2026-12-09',
    cambios: [
      'Fama: Limpieza, Reseñas, Trato y Refuerzos en Mejoras, y la especialidad de la casa en la Carta.',
      '«Invita la casa» y clientes que se quejan.',
    ],
  },
  {
    version: '1.9.0',
    fecha: '2026-12-09',
    cambios: ['Manolo te acompaña en Triana, el aceite a granel sale más barato y llegan las cinco estrellas.', 'El tutorial ya no bloquea la pantalla.'],
  },
  {
    version: '1.8.0',
    fecha: '2026-12-09',
    cambios: ['Estadísticas, el año en el calendario, defender el barrio liberado y la persiana de Brunchify.'],
  },
];
