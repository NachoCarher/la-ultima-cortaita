// Teletipo de barra. Titulares sueltos, sin popups: lore pasivo.

export const TICKER_GENERIC: string[] = [
  'OKR del trimestre: no quedarse sin altramuces.',
  'Reunión de equipo: el cocinero propone “sinergias” entre la pringá y el serranito. Aprobado por aclamación.',
  'Er Manolo cumple 41 años en la misma esquina de la barra. El taburete ya tiene su forma.',
  'Un guiri pide un café con leche a las nueve de la noche. El camarero solicita la baja por estrés.',
  'Brunchify anuncia una tostada de aguacate a 14 €: “No es una tostada, es una experiencia”.',
  'Pelayo Brunchez, CEO de Brunchify, en una keynote: “La cortaita es un producto legacy”.',
  'Estudio de la Universidad: el 94 % de los sevillanos tiene un bar “de toda la vida”. El otro 6 % miente.',
  'Debate en la barra: ¿la ensaladilla lleva atún o melva? Tres heridos leves.',
  'Alerta: el cuñao asegura que la espuma “es aire que te cobran”. Se le invita a abandonar el establecimiento.',
  'Churn de jubilaos: 0 %. Retención de clientes: histórica. Sabor: el de siempre.',
  'El becario de Brunchify ha pedido “una cortaita, pero que no se entere nadie”.',
  'Última hora: un señor ha dicho “ponme lo de siempre” y el camarero ha acertado. Ovación.',
  'Brunchify lanza su programa de fidelización “Brunch Lovers”. Se apuntan cuatro. Todos son primos de Pelayo.',
  'Previsión: viernes con 34 grados, sábado con 36. Pensando en poner la terraza en el congelador.',
  'El dashboard detecta un pico de demanda de croquetas a las 13:47. Causa: es la hora de las croquetas.',
  'Nuevo KPI implantado: “Tiempo medio hasta la segunda cortaita”. Récord del local: 4 minutos.',
  'Un madrileño pide “una caña”. El camarero le pone una cortaita sin mediar palabra. Integración completada.',
  'Doña Reme opina que el aire acondicionado está “muy fuerte”. Y luego “muy flojo”. Y luego “muy fuerte”.',
  'Un turista pregunta si la manteca colorá es “vegana”. Silencio en la barra. Er Manolo se santigua.',
  'Brunchify presenta su “Cortado Experience”: 7 €, leche de anacardo y un QR con la historia del grano.',
  'El camarero apunta 23 comandas de memoria. Falla una. Está de luto.',
  'La plancha de hierro cumple 31 años. Nadie se atreve a limpiarla del todo: “la plancha tiene memoria”.',
  'Informe de sostenibilidad: el palillo de dientes se reutiliza como bolígrafo, cucharilla y argumento.',
  'Se busca camarero. Requisitos: memoria, paciencia y saber decir “mi arma” con naturalidad.',
  'Paco el taxista asegura que el Metro de Sevilla tendrá cuatro líneas “antes de que yo me jubile”. Paco tiene 61 años.',
  'Brunchify abre su primer local “sin camareros”. A las dos horas contrata cuatro camareros.',
  'Récord en caja: un cliente ha pagado en efectivo sin pedir la cuenta. Investigación en curso.',
  'El cocinero informa de que el solomillo al whisky “lleva lo justo”. Lo justo es media botella.',
  'Llueve en Sevilla. Toda la ciudad paralizada. La barra, a reventar.',
  'Lucía, la opositora, va por el tema 214. Café número 4.300. Ánimo, Lucía.',
  'Brunchify reconoce “dificultades para escalar la pringá”. La pringá no escala: se hereda.',
  'Sondeo: el 100 % de los camareros prefiere “cobrar” a “procesar un pago”.',
  'Cambio climático: las torrijas ya se piden en febrero. La Mari Carmen pide calma y cuaresma.',
  'El inspector de Sanidad ha venido “de paisano”. Lleva la placa colgada. Le ponemos croquetas.',
  'Brunchify despide a su Head of Vibes. Asegura que “las vibes estaban fuera de presupuesto”.',
  'Alguien ha pedido el wifi. Er Manolo le ha dicho que hable con la gente.',
  'Investigación: una tapa de ensaladilla sevillana tiene más mayonesa que una ciudad belga.',
  'El bar alcanza la paridad de cuñaos por metro cuadrado. Sostenible, dice el informe.',
  'Brunchify ficha a un “barista mindfulness”. Tarda nueve minutos en hacer un café. Nadie espera.',
  'Atasco en la Ronda. El taxista llega tarde, pide una cortaita y explica cómo él lo arreglaría.',
  'Pelayo Brunchez se ha hecho una foto con una cortaita. Ha dicho que es “irónico”. No lo es.',
  'La cámara de botellines ya enfría más que el aire acondicionado del Ayuntamiento.',
  'Concurso de ensaladillas de barrio: ganamos. También ganan otros 47 bares. Así es Sevilla.',
  'Aviso a la clientela: el bote es pa’l bote. No es un “tip jar”.',
  'Brunchify define su cultura de empresa como “familia”. Sus empleados piden un convenio.',
  'Encuesta interna: ¿qué es mejor, mollete o pan de Alcalá? Empate técnico y mesa partida.',
];

// Titulares que solo salen en ciertos barrios (índice de BARRIOS)
export const TICKER_BARRIO: Record<number, string[]> = {
  0: [
    'Los bomberos del barrio piden “lo de siempre” en bloque. Nadie sabe qué es, pero sale.',
    'El food truck de Brunchify ha sido multado por aparcar en doble fila. Tercera vez esta semana.',
  ],
  1: [
    'Un trianero ha cruzado el puente por error. Ha vuelto en cinco minutos “con la tensión alta”.',
    'Brunchify fríe con aceite de coco. La calle Betis entera huele a crema solar.',
    'Debate en la barra: ¿el adobo lleva comino o pimentón? Sí.',
  ],
  2: [
    'La Mari Carmen ya ha calculado a qué hora pasa la Esperanza por la puerta. Con un margen de dos minutos.',
    'Brunchify intenta patrocinar una cofradía. Le devuelven el dinero con una estampita.',
    'Se agotan las torrijas. Un costalero llora en silencio.',
  ],
  3: [
    'El abuelo del huerto ha cosechado un tomate de 1,2 kg. Lo pasea por el parque como si fuera un nieto.',
    'Brunchify planta kale “simbólico” en una maceta. Se le muere en dos días.',
    'Asamblea vecinal del parque: aprobado por unanimidad que las lechugas no se tocan.',
  ],
  4: [
    'Un moderno pide “una caña, pero artesana”. Se le sirve una cortaita. Queda encantado y no sabe por qué.',
    'Reseña: “El camarero me ha llamado ‘mi arma’. No sé qué significa, pero me he sentido querido”.',
    'Brunchify Alameda abre su séptimo local. Mismo huevo, distinta tipografía.',
  ],
  5: [
    'Kevin, de Mánchester, pregunta dónde se ve el flamenco. Le señalamos a Doña Reme.',
    'Un grupo de cruceristas pide sangría a las once de la mañana. Respetamos su cultura.',
    'Brunchify vende “paella con aguacate”. La Guardia Civil investiga.',
  ],
  6: [
    'Día de derbi: el barrio se divide en dos y la barra hace de frontera.',
    'Un verdiblanco y un rojiblanco comparten mesa. Se piden una tapa “a medias”. Paz efímera.',
  ],
  7: [
    'Montaje de la portada de Feria: tres meses de obras para una semana de rebujito. Merece la pena.',
    'Brunchify sirve mimosas en caseta. La Junta de Andalucía pide explicaciones.',
  ],
  8: [
    'Un señor con chaqueta en agosto pide manzanilla “de la que no está en la carta”. La hay.',
    'Brunchify cobra 9 € por un agua “con alma”. El alma, por lo visto, cotiza.',
  ],
  9: [
    'Filtración: el roadmap del Q3 de Brunchify incluye “disruptir el pescaíto”. Ánimo.',
    'La sede de Brunchify instala un futbolín. Nadie juega. Están todos en tu bar.',
    'El becario confirma que Pelayo pide cortaita a escondidas en el garaje.',
  ],
  10: [
    'Escalinatas de El Salvador llenas. La cortaita se toma de pie, al sol y con conversación ajena.',
    'Pelayo Brunchez mira tu terraza desde la suya. Lleva chaleco. Hace 31 grados.',
  ],
};

/** Lo que cuenta el teletipo de la última reseña de Vera Filter, según sus estrellas. */
export const TICKER_RESENA: Record<1 | 4 | 5, string[]> = {
  5: ['Última hora: Vera Filter da cinco estrellas a la cortaita del barrio. Cola hasta la esquina.', 'Viral: «Dos deos de espuma exactos», dice Vera Filter. Brunchify sube un story llorando.'],
  4: ['Vera Filter, cuatro estrellas: «Rica, pero la espuma no era de foto». El barrio lo da por bueno.', 'Cuatro estrellas de Vera Filter. Er Manolo opina que la quinta es por envidia.'],
  1: ['Vera Filter, una estrella: «La peor cortaita de Sevilla». Pelayo Brunchez lo comparte tres veces.', 'Polémica: Vera Filter graba un vaso en el suelo. El vídeo lleva dos millones de visitas.'],
};
