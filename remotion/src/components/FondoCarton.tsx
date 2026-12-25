import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';

/**
 * Fondo: plancha de carton corrugado oscuro (textura procedural carton.png
 * oscurecida con brightness) + viñeta + degradados superior/inferior.
 * Se adapta al tamaño del frame (horizontal 1920x1080 o vertical 1080x1920).
 */
export const FondoCarton: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#0c0c0b', overflow: 'hidden'}}>
      <Img
        src={staticFile('textures/carton.png')}
        style={{
          position: 'absolute',
          left: -60,
          top: -60,
          width: width + 120,
          height: height + 120,
          objectFit: 'cover',
          filter: 'brightness(0.42) contrast(1.5) sepia(0.28) saturate(1.25)',
        }}
      />
      {/* manchas de humedad / roce */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 45% at 22% 18%, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0) 70%), radial-gradient(ellipse 55% 40% at 82% 78%, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 36%, rgba(0,0,0,0.34) 74%, rgba(0,0,0,0.66) 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 82%, rgba(0,0,0,0.5) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
