import React from 'react';
import {Cinta} from '../components/Cinta';
import {Etiqueta} from '../components/Etiqueta';
import {Lineas} from '../components/Lineas';
import {PapelRecortado} from '../components/PapelRecortado';
import {RecorteCutout, RecorteFoto} from '../components/RecorteFoto';
import {TrazoMano} from '../components/TrazoMano';
import {clamp01, lerp, prog} from '../lib/bezier';
import {RITMO} from '../lib/ritmo';
import type {EscenaProps} from './comun';
import {
  Grupo,
  lineasDe,
  resalteInicio,
  salida,
  salidaFoto,
  salidaTexto,
  subrayadoInicio,
  textoDe,
} from './comun';

/**
 * Escena 3 (la maniobra):
 *  - disco de papel blanco cortado en redondo + luna recortada encima
 *  - recorte de prensa del control de mision (halftone) con cintas
 *  - rotulador: orbita/honda alrededor de la luna
 *  - tarjeta con LUNA como palabra protagonista
 */
export const EscenaLuna: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFoto(s);
  const st = salidaTexto(s);

  const pDisc = prog(tq, i + RITMO.foto - 0.06, 0.7);
  const pMoon = prog(tq, i + RITMO.foto + 0.02, 0.72);
  const pCtrl = prog(tq, i + RITMO.foto + 0.14, 0.66);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);
  // trazo de rotulador (fluido)
  const pOrbita = prog(tf, i + 0.98, 0.62);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={436 + (1 - pDisc) * 280}
          y={236 - (1 - pDisc) * 60}
          w={628}
          h={628}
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
          x={lerp(418 + 300, 418, pMoon)}
          y={lerp(214 - 90, 214, pMoon)}
          w={592}
          h={592}
          rot={lerp(5.5, -3.5, pMoon)}
          opacidad={clamp01(pMoon * 4)}
        />
        <TrazoMano
          d="M 352 772 C 560 900, 880 848, 1000 604 C 1040 520, 1034 436, 984 382"
          puntaD="M 1040 406 L 984 382 L 986 442"
          progreso={pOrbita}
          grosor={8}
          color="#ebe9e1"
          opacidad={0.9}
        />

        <RecorteFoto
          src={textoDe(e, 'foto_apoyo', 'assets/apollo13/control.png')}
          x={lerp(52 - 280, 52, pCtrl)}
          y={lerp(320 + 40, 320, pCtrl)}
          w={352}
          h={237}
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
            }}
          >
            CONTROL DE MISIÓN · HOUSTON
          </div>
        </RecorteFoto>
        <Cinta x={216} y={326} w={150} h={46} rot={-26} seed="s3-c1" t={tq} inicio={i + 0.66} />
        <Cinta x={386} y={540} w={140} h={44} rot={52} seed="s3-c2" t={tq} inicio={i + 0.74} />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={64}
          y={138}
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
          x={64 + (1 - pCard) * 20}
          y={975 + (1 - pCard) * 440}
          w={952}
          h={656}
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
              fontSize={62}
              heroSize={190}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={100} y={979} w={184} h={56} rot={-36} seed="s3-k1" opacidad={opCard} />
        <Cinta x={988} y={985} w={184} h={56} rot={34} seed="s3-k2" opacidad={opCard} />
      </Grupo>
    </>
  );
};
