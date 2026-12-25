import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

/**
 * Grano de film animado (30 fps, independiente del stop-motion de los papeles)
 * + polvo. Usa dos texturas de grano que alternan y se desplazan cada frame.
 */
export const Grano: React.FC<{opacidad?: number}> = ({opacidad = 0.34}) => {
  const frame = useCurrentFrame();
  const activo = frame % 2 === 0 ? 'grano1' : 'grano2';
  const ox = ((frame * 173) % 97) - 48;
  const oy = ((frame * 97) % 89) - 44;
  const estiloBase: React.CSSProperties = {
    position: 'absolute',
    left: -40,
    top: -40,
    width: 1160,
    height: 2000,
    objectFit: 'cover',
    mixBlendMode: 'overlay',
    opacity: opacidad,
    pointerEvents: 'none',
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <Img
        src={staticFile(`textures/${activo === 'grano1' ? 'grano_1.png' : 'grano_2.png'}`)}
        style={{...estiloBase, transform: `translate(${ox}px, ${oy}px) rotate(${(frame % 7) - 3}deg)`}}
      />
    </AbsoluteFill>
  );
};
