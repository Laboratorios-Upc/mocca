import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plane } from 'lucide-react';
import { TrackerViaje } from './TrackerViaje';
import { ITINERARIO } from '../lib/viaje';

interface TrackerViajeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const fecha = (d: Date) =>
  d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });

const hora = (d: Date) =>
  d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false });

export const TrackerViajeModal: React.FC<TrackerViajeModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            backgroundColor: 'rgba(6, 14, 30, 0.8)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
          }}
          onClick={onClose}
        >
          {/* Resplandor frío de fondo */}
          <div
            style={{
              position: 'absolute',
              top: '42%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '520px',
              height: '520px',
              background:
                'radial-gradient(circle, rgba(120, 190, 255, 0.3) 0%, rgba(76, 194, 102, 0.14) 55%, rgba(0,0,0,0) 76%)',
              borderRadius: '9999px',
              filter: 'blur(50px)',
              pointerEvents: 'none',
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '460px',
              maxHeight: '92vh',
              overflowY: 'auto',
              background: 'linear-gradient(165deg, #0E2039 0%, #123049 48%, #14402F 100%)',
              borderRadius: '26px',
              boxShadow:
                '0 25px 60px -12px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(150, 210, 255, 0.22), inset 0 0 60px rgba(120, 190, 255, 0.07)',
              padding: '26px 22px 28px',
              boxSizing: 'border-box',
              zIndex: 10,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                width: '32px',
                height: '32px',
                borderRadius: '9999px',
                backgroundColor: 'rgba(24, 44, 68, 0.9)',
                border: '1px solid rgba(150, 210, 255, 0.4)',
                color: '#9ED0FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 20,
              }}
              title="Cerrar"
            >
              <X size={18} />
            </button>

            {/* Encabezado */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '18px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '36px',
                  height: '36px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(120, 190, 255, 0.14)',
                  border: '1px dashed rgba(158, 208, 255, 0.55)',
                }}
              >
                <Plane size={19} style={{ color: '#9ED0FF' }} />
              </span>
              <span
                style={{
                  fontFamily: "'Caveat', cursive, sans-serif",
                  fontSize: '23px',
                  fontWeight: 700,
                  color: '#9ED0FF',
                }}
              >
                El viaje
              </span>
            </div>

            {/* La barra */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <TrackerViaje oscuro />
            </div>

            {/* El itinerario completo: cuatro vuelos con escala en Panamá */}
            <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {([
                { rotulo: 'Ida', tramos: ITINERARIO.ida },
                { rotulo: 'Vuelta', tramos: ITINERARIO.vuelta },
              ] as const).map(({ rotulo, tramos }) => (
                <div key={rotulo}>
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                      color: 'rgba(158, 208, 255, 0.72)',
                      marginBottom: '7px',
                    }}
                  >
                    {rotulo} · {fecha(tramos[0].despegue)}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {tramos.map((tr) => (
                      <div
                        key={tr.vuelo}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 11px',
                          borderRadius: '12px',
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(150, 210, 255, 0.16)',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            color: '#9ED0FF',
                            fontFamily: 'monospace',
                            flexShrink: 0,
                          }}
                        >
                          {tr.vuelo}
                        </span>
                        <span
                          style={{
                            flex: 1,
                            fontSize: '12.5px',
                            color: 'rgba(255,255,255,0.9)',
                            lineHeight: 1.3,
                          }}
                        >
                          {tr.desde} <span style={{ opacity: 0.45 }}>→</span> {tr.hacia}
                        </span>
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: 'rgba(255,255,255,0.75)',
                            fontFamily: 'monospace',
                            flexShrink: 0,
                          }}
                        >
                          {hora(tr.despegue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <p
                style={{
                  margin: 0,
                  fontSize: '10px',
                  color: 'rgba(255,255,255,0.38)',
                  textAlign: 'center',
                  lineHeight: 1.4,
                }}
              >
                Horas de salida en GMT-5
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
