/**
 * El viaje: Lima → Nueva York el 14 de diciembre, y vuelta a Lima el 30 de
 * marzo. Cada trayecto hace escala en Panamá, así que son cuatro vuelos.
 *
 * Todas las horas van en ISO con offset explícito (-05:00), así la cuenta no
 * depende de la zona horaria del dispositivo de quien lo abra.
 *
 * ⚠️ LAS HORAS DE DESPEGUE SON LAS REALES DEL ITINERARIO.
 *    Las de ATERRIZAJE son estimadas (no venían en el itinerario): salen de
 *    sumar una duración típica a cada vuelo. Si tienes las horas exactas del
 *    boleto, cámbialas acá y todo lo demás se recalcula solo.
 */

export interface Tramo {
  /** Número de vuelo, p. ej. CM264. */
  vuelo: string;
  desde: string;
  hacia: string;
  despegue: Date;
  /** Estimada — ver el aviso de arriba. */
  aterrizaje: Date;
}

const t = (vuelo: string, desde: string, hacia: string, despegue: string, aterrizaje: string): Tramo => ({
  vuelo,
  desde,
  hacia,
  despegue: new Date(despegue),
  aterrizaje: new Date(aterrizaje),
});

/** Los cuatro vuelos, en orden. */
export const ITINERARIO = {
  ida: [
    t('CM264', 'Lima', 'Panamá', '2026-12-14T02:35:00-05:00', '2026-12-14T06:00:00-05:00'),
    t('CM813', 'Panamá', 'Nueva York', '2026-12-14T12:06:00-05:00', '2026-12-14T17:26:00-05:00'),
  ],
  vuelta: [
    t('CM807', 'Nueva York', 'Panamá', '2027-03-30T02:16:00-05:00', '2027-03-30T07:16:00-05:00'),
    t('CM761', 'Panamá', 'Lima', '2027-03-30T08:13:00-05:00', '2027-03-30T11:43:00-05:00'),
  ],
} as const;

export interface Vuelo {
  despegue: Date;
  aterrizaje: Date;
}

/** Los extremos de cada trayecto: lo que usa la barra. */
export const VIAJE = {
  ida: {
    despegue: ITINERARIO.ida[0].despegue,
    aterrizaje: ITINERARIO.ida[ITINERARIO.ida.length - 1].aterrizaje,
  } as Vuelo,
  vuelta: {
    despegue: ITINERARIO.vuelta[0].despegue,
    aterrizaje: ITINERARIO.vuelta[ITINERARIO.vuelta.length - 1].aterrizaje,
  } as Vuelo,
};

/**
 * `previo`        : todavía no se va.
 * `volando-ida`   : en camino a Nueva York (en el aire o en la escala).
 * `lejos`         : la barra larga, la que de verdad importa.
 * `volando-vuelta`: en camino a Lima.
 * `en-casa`       : ya aterrizó.
 */
export type FaseViaje = 'previo' | 'volando-ida' | 'lejos' | 'volando-vuelta' | 'en-casa';

export interface EstadoViaje {
  fase: FaseViaje;
  /**
   * 0 a 1 SIEMPRE sobre la misma escala: todo el tiempo lejos, del despegue
   * de ida al aterrizaje en Lima. Nunca retrocede.
   *
   * Antes medía cada fase por separado y la barra pegaba un salto atrás al
   * empezar el vuelo de vuelta (del 99% al 0%), justo en el mejor momento.
   * Ahora el modo vuelo solo cambia el texto y el ritmo, no la escala.
   */
  progreso: number;
  /** Avance dentro del vuelo actual (0 a 1), solo mientras está en el aire. */
  progresoVuelo: number | null;
  /** Milisegundos que faltan para el final de la fase actual. */
  restanteMs: number;
  /** Días completos que faltan para volver a pisar Lima. */
  diasParaVolver: number;
  /** El vuelo en curso, o null si está en tierra. */
  tramoActual: Tramo | null;
  /** Esperando la conexión en el aeropuerto, entre un vuelo y el siguiente. */
  escala: { lugar: string; proximo: Tramo; restanteMs: number } | null;
}

const DIA_MS = 86_400_000;

const recorte = (n: number) => Math.min(1, Math.max(0, n));

/** Cuánto se ha avanzado entre dos instantes, de 0 a 1. */
function fraccion(desde: Date, hasta: Date, ahora: number): number {
  const total = hasta.getTime() - desde.getTime();
  if (total <= 0) return 1;
  return recorte((ahora - desde.getTime()) / total);
}

/** En cuál de los vuelos de un trayecto está, o en qué escala espera. */
function ubicarEnTrayecto(tramos: readonly Tramo[], ahora: number) {
  for (let i = 0; i < tramos.length; i++) {
    const tramo = tramos[i];
    if (ahora < tramo.despegue.getTime()) {
      // Todavía no sale este vuelo: espera en tierra.
      const anterior = tramos[i - 1];
      return {
        tramoActual: null,
        escala: anterior
          ? {
              lugar: anterior.hacia,
              proximo: tramo,
              restanteMs: tramo.despegue.getTime() - ahora,
            }
          : null,
      };
    }
    if (ahora < tramo.aterrizaje.getTime()) {
      return { tramoActual: tramo, escala: null };
    }
  }
  return { tramoActual: null, escala: null };
}

export function getEstadoViaje(ahora: number = Date.now()): EstadoViaje {
  const { ida, vuelta } = VIAJE;

  const diasParaVolver = Math.max(0, Math.ceil((vuelta.aterrizaje.getTime() - ahora) / DIA_MS));

  // La escala única de la barra: desde que despega hasta que pisa Lima.
  const progreso = fraccion(ida.despegue, vuelta.aterrizaje, ahora);

  const base = { progreso, diasParaVolver, tramoActual: null, escala: null };

  if (ahora < ida.despegue.getTime()) {
    return {
      ...base,
      fase: 'previo',
      progreso: 0,
      progresoVuelo: null,
      restanteMs: ida.despegue.getTime() - ahora,
    };
  }

  if (ahora < ida.aterrizaje.getTime()) {
    const donde = ubicarEnTrayecto(ITINERARIO.ida, ahora);
    return {
      ...base,
      ...donde,
      fase: 'volando-ida',
      progresoVuelo: donde.tramoActual
        ? fraccion(donde.tramoActual.despegue, donde.tramoActual.aterrizaje, ahora)
        : null,
      restanteMs: ida.aterrizaje.getTime() - ahora,
    };
  }

  if (ahora < vuelta.despegue.getTime()) {
    return {
      ...base,
      fase: 'lejos',
      progresoVuelo: null,
      restanteMs: vuelta.aterrizaje.getTime() - ahora,
    };
  }

  if (ahora < vuelta.aterrizaje.getTime()) {
    const donde = ubicarEnTrayecto(ITINERARIO.vuelta, ahora);
    return {
      ...base,
      ...donde,
      fase: 'volando-vuelta',
      progresoVuelo: donde.tramoActual
        ? fraccion(donde.tramoActual.despegue, donde.tramoActual.aterrizaje, ahora)
        : null,
      restanteMs: vuelta.aterrizaje.getTime() - ahora,
      diasParaVolver: 0,
    };
  }

  return {
    ...base,
    fase: 'en-casa',
    progreso: 1,
    progresoVuelo: null,
    restanteMs: 0,
    diasParaVolver: 0,
  };
}

/** "95 días", "6 h 20 min", "4 min"… según lo que quede. */
export function formatearRestante(ms: number): string {
  if (ms <= 0) return 'ya';

  const minutos = Math.floor(ms / 60_000);
  const horas = Math.floor(minutos / 60);
  const dias = Math.floor(horas / 24);

  if (dias >= 1) {
    const horasSueltas = horas % 24;
    if (dias >= 7) return `${dias} ${dias === 1 ? 'día' : 'días'}`;
    return `${dias} ${dias === 1 ? 'día' : 'días'}${horasSueltas ? ` y ${horasSueltas} h` : ''}`;
  }
  if (horas >= 1) {
    const minutosSueltos = minutos % 60;
    return `${horas} h${minutosSueltos ? ` ${minutosSueltos} min` : ''}`;
  }
  if (minutos >= 1) return `${minutos} min`;
  return 'menos de un minuto';
}
