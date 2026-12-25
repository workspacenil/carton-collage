import React from 'react';
import {Cinta} from '../../components/Cinta';
import {Etiqueta} from '../../components/Etiqueta';
import {Lineas} from '../../components/Lineas';
import {PapelRecortado} from '../../components/PapelRecortado';
import {RecorteCutout, RecorteFoto} from '../../components/RecorteFoto';
import {TrazoMano} from '../../components/TrazoMano';
import {clamp01, lerp, prog} from '../../lib/bezier';
import {RITMO} from '../../lib/ritmo';
import type {EscenaProps} from '../comun';
import {
  Grupo,
  lineasDe,
  resalteInicio,
  salida,
  subrayadoInicio,
  textoDe,
} from '../comun';
import {salidaFotoH, salidaTextoH} from './comunH';

/**
 * Escena 3 (la maniobra) en horizontal 1920x1080:
 *  - izquierda: etiqueta "LA MANIOBRA" y tarjeta con LUNA protagonista
 *  - derecha: disco de papel + luna recortada, trazo de honda con punta de flecha y
 *    recorte de prensa (halftone) del control de mision en Houston con cintas
 */
export const EscenaLunaH: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFotoH(s);
  const st = salidaTextoH(s);

  const pDisc = prog(tq, i + RITMO.foto - 0.06, 0.7);
  const pMoon = prog(tq, i + RITMO.foto + 0.02, 0.72);
  const pCtrl = prog(tq, i + RITMO.foto + 0.14, 0.66);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);
  const pOrbita = prog(tf, i + 0.98, 0.62);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={1230 + (1 - pDisc) * 280}
          y={66 - (1 - pDisc) * 60}
          w={660}
          h={660}
          rot={-1.5 + (1 - pDisc) * 9}
          tono="blanco"
          textura="papel"
          seed="s3-disc"
          circulo
          canto
          sombra="alta"
          opacidad={clamp01(pDisc * 4)}
        />
        <RecorteCutout
          src={textoDe(e, 'foto')}
          x={lerp(1220 + 300, 1220, pMoon)}
          y={lerp(52 - 90, 52, pMoon)}
          w={640}
          h={640}
          rot={lerp(5.5, -3.5, pMoon)}
          opacidad={clamp01(pMoon * 4)}
        />
        <TrazoMano
          d="M 1162 618 C 1370 746, 1690 694, 1810 450 C 1850 366, 1844 282, 1794 228"
          puntaD="M 1850 252 L 1794 228 L 1796 284"
          progreso={pOrbita}
          grosor={8}
          color="#ebe9e1"
          opacidad={0.9}
        />

        <RecorteFoto
          src={textoDe(e, 'foto_apoyo', 'assets/apollo13/control.png')}
          x={lerp(1490 - 280, 1490, pCtrl)}
          y={lerp(706 + 40, 706, pCtrl)}
          w={360}
          h={246}
          rot={lerp(-11, -4.6, pCtrl)}
          padding={14}
          tono="blanco"
          seed="s3-control"
          sombra="alta"
          opacidad={clamp01(pCtrl * 4)}
        >
          <div
            style={{
              position: 'absolute',
              left: 14,
              bottom: 12,
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 15,
              letterSpacing: '0.08em',
              color: '#121211',
              background: 'rgba(244,242,234,0.86)',
              padding: '2px 6px',
              whiteSpace: 'nowrap',
            }}
          >
            CONTROL DE MISIÓN · HOUSTON
          </div>
        </RecorteFoto>
        <Cinta x={1654} y={712} w={150} h={46} rot={-26} seed="s3-c1" t={tq} inicio={i + 0.66} />
        <Cinta x={1820} y={922} w={140} h={44} rot={52} seed="s3-c2" t={tq} inicio={i + 0.74} />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={84}
          y={86}
          size={34}
          tono="negro"
          rot={-2.6}
          seed="s3-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />

        <PapelRecortado
          x={84 + (1 - pCard) * 20}
          y={262 + (1 - pCard) * 440}
          w={880}
          h={684}
          rot={1.1 + (1 - pCard) * 3.4}
          tono="blanco"
          seed="s3-card"
          sombra="alta"
          opacidad={opCard}
        >
          <div style={{position: 'absolute', inset: 0, padding: '42px 52px 44px 52px', boxSizing: 'border-box'}}>
            <Lineas
              lineas={lineasDe(e)}
              tFluido={tf}
              inicioSubrayado={subrayadoInicio(e)}
              inicioResalte={resalteInicio(e)}
              fontSize={60}
              heroSize={150}
              maxHeroWidth={770}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={122} y={266} w={184} h={56} rot={-36} seed="s3-k1" opacidad={opCard} />
        <Cinta x={932} y={270} w={184} h={56} rot={34} seed="s3-k2" opacidad={opCard} />
      </Grupo>
    </>
  );
};
