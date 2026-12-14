import React from 'react';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import { useViaje } from '../hooks/useViaje';
import { formatearRestante, VIAJE, type EstadoViaje } from '../lib/viaje';

interface TrackerViajeProps {
  /** Hay un tema oscuro encendido (navidad, halloween): cambia los colores. */
  oscuro?: boolean;
}

/** Qué dice la barra en cada momento del viaje. */
function copia(e: EstadoViaje) {
  const { fase, restanteMs, diasParaVolver: dias, tramoActual, escala } = e;

  // En pleno trayecto puede estar en el aire o esperando la conexión:
  // con el itinerario por tramos podemos decir cuál de las dos.
  if (fase === 'volando-ida' || fase === 'volando-vuelta') {
    if (tramoActual) {
      return {
        titulo: `${tramoActual.vuelo} · aterriza en ${tramoActual.hacia} en ${formatearRestante(
          (tramoActual.aterrizaje.getTime() - Date.now()) || 0
        )}`,
        pie: `${tramoActual.desde} → ${tramoActual.hacia}`,
      };
    }
    if (escala) {
      return {
        titulo: `En ${escala.lugar} · ${escala.proximo.vuelo} sale en ${formatearRestante(
          escala.restanteMs
        )}`,
        pie: `rumbo a ${escala.proximo.hacia}`,
      };
    }
    return {
      titulo: `En camino · ${formatearRestante(restanteMs)}`,
      pie: 'buen viaje',
    };
  }

  switch (fase) {
    case 'previo':
      return {
        titulo: `Faltan ${formatearRestante(restanteMs)} para el viaje`,
        pie: 'y después, la cuenta para volver',
      };
    case 'lejos':
      return {
        titulo: `Faltan ${dias} ${dias === 1 ? 'día' : 'días'} para volver a verte`,
        pie: 'la barra se llena sola, cada día un poquito',
      };
    default:
      return { titulo: 'Ya está en Lima', pie: 'misión cumplida' };
  }
}

export const TrackerViaje: React.FC<TrackerViajeProps> = ({ oscuro = false }) => {
  const estado = useViaje();
  const { fase, progreso } = estado;
  const { titulo, pie } = copia(estado);

  const enVuelo = fase === 'volando-ida' || fase === 'volando-vuelta';
  const pct = Math.round(progreso * 100);

  const colorTexto = oscuro ? 'rgba(255, 246, 232, 0.95)' : '#334155';
  const colorPie = oscuro ? 'rgba(255, 246, 232, 0.6)' : '#94a3b8';

  return (
    <div
      style={{
        width: 'min(92vw, 400px)',
        padding: '10px 14px 11px',
        borderRadius: '16px',
        backgroundColor: oscuro ? 'rgba(18, 26, 44, 0.86)' : 'rgba(255, 255, 255, 0.86)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: oscuro ? '1px solid rgba(190, 220, 255, 0.28)' : '1px solid rgba(255,255,255,0.9)',
        boxShadow: oscuro
          ? '0 10px 26px -8px rgba(0,0,0,0.6)'
          : '0 10px 26px -8px rgba(0,0,0,0.16)',
        boxSizing: 'border-box',
        transition: 'background-color 0.8s ease, border-color 0.8s ease',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Título + porcentaje */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '16px' }}>
        <Plane size={14} style={{ color: oscuro ? '#9ED0FF' : '#0ea5e9', flexShrink: 0 }} />
        <span
          style={{
            flex: 1,
            fontSize: '12.5px',
            fontWeight: 700,
            color: colorTexto,
            lineHeight: 1.25,
          }}
        >
          {titulo}
        </span>
        {/* Antes de salir el porcentaje engaña: mediría la cuenta hacia el
            viaje, no el viaje. Mejor callarlo hasta que despegue. */}
        {fase !== 'previo' && (
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              color: oscuro ? '#9ED0FF' : '#0284c7',
              flexShrink: 0,
            }}
          >
            {pct}%
          </span>
        )}
      </div>

      {/* La barra */}
      <div
        style={{
          position: 'relative',
          height: '9px',
          borderRadius: '9999px',
          backgroundColor: oscuro ? 'rgba(255,255,255,0.14)' : 'rgba(15, 23, 42, 0.09)',
          overflow: 'visible',
        }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progreso * 100}%` }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            height: '100%',
            borderRadius: '9999px',
            background: enVuelo
              ? 'linear-gradient(90deg, #38BDF8 0%, #7DD3FC 100%)'
              : 'linear-gradient(90deg, #F472B6 0%, #FBBF24 55%, #4ADE80 100%)',
          }}
        />

        {/* El avioncito / corazón viajando sobre la barra */}
        <motion.div
          initial={{ left: '0%' }}
          animate={{ left: `${progreso * 100}%` }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: '38px',
            height: '38px',
            borderRadius: '9999px',
            overflow: 'hidden',
            backgroundColor: oscuro ? '#132033' : '#ffffff',
            border: `2.5px solid ${oscuro ? '#9ED0FF' : '#0ea5e9'}`,
            boxShadow: '0 3px 10px rgba(0,0,0,0.4)',
          }}
        >
          <img
            src="/assets/gatito.png"
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '9999px',
              display: 'block',
            }}
          />
        </motion.div>
      </div>

      {/* Extremos: de dónde a dónde */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '18px',
          fontSize: '10px',
          color: colorPie,
          fontWeight: 600,
        }}
      >
        <span>{VIAJE.ida.despegue.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}</span>
        <span style={{ fontStyle: 'italic', fontWeight: 500 }}>{pie}</span>
        <span>{VIAJE.vuelta.aterrizaje.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}</span>
      </div>
    </div>
  );
};
