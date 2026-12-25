import React from 'react';
import {Cinta} from '../components/Cinta';
import {Etiqueta} from '../components/Etiqueta';
import {LetrasRecorte} from '../components/LetrasRecorte';
import {Lineas} from '../components/Lineas';
import {PapelRecortado} from '../components/PapelRecortado';
import {RecorteCutout} from '../components/RecorteFoto';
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
 * Escena 1 (portada):
 *  - etiqueta superior "13 · ABRIL · 1970"
 *  - titulo APOLO 13 con letras recortadas (cascada stop-motion a 14 fps)
 *  - respaldo de carton gris + tripulacion recortada (PNG con alfa) + cinta con el pie
 *  - tarjeta de papel con la frase y EXPLOTA subrayada + resaltada
 */
export const EscenaPortada: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFoto(s);
  const st = salidaTexto(s);

  const pBack = prog(tq, i + RITMO.foto - 0.06, 0.7);
  const pCrew = prog(tq, i + RITMO.foto, RITMO.fotoDur);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={38 + (1 - pBack) * 300}
          y={392 - (1 - pBack) * 30}
          w={1004}
          h={650}
          rot={2.4 + (1 - pBack) * 6}
          tono="carton"
          textura="carton"
          seed="s1-backing"
          sombra="media"
          opacidad={clamp01(pBack * 4)}
        />
        <RecorteCutout
          src={textoDe(e, 'foto')}
          x={lerp(90 + 330, 90, pCrew)}
          y={lerp(372 - 70, 372, pCrew)}
          w={900}
          h={614}
          rot={lerp(5.5, -2.0, pCrew)}
          opacidad={clamp01(pCrew * 4)}
        />
        <Etiqueta
          lineas={[textoDe(e, 'caption')]}
          x={118}
          y={934}
          size={23}
          tono="negro"
          rot={-1.2}
          seed="s1-cap"
          t={tq}
          inicio={i + 0.8}
          dur={0.45}
          from="izquierda"
        />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={64}
          y={126}
          size={34}
          tono="negro"
          rot={-2.6}
          seed="s1-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <LetrasRecorte
          texto={textoDe(e, 'titulo', 'APOLO 13')}
          x={64}
          y={206}
          t={tq}
          inicio={i + RITMO.titulo}
          fontSize={142}
        />

        <PapelRecortado
          x={64 + (1 - pCard) * 24}
          y={1030 + (1 - pCard) * 430}
          w={952}
          h={530}
          rot={1.2 + (1 - pCard) * 4.2}
          tono="blanco"
          seed="s1-card"
          sombra="alta"
          opacidad={opCard}
        >
          <div style={{position: 'absolute', inset: 0, padding: '44px 52px 46px 52px', boxSizing: 'border-box'}}>
            <Lineas
              lineas={lineasDe(e)}
              tFluido={tf}
              inicioSubrayado={subrayadoInicio(e)}
              inicioResalte={resalteInicio(e)}
              fontSize={70}
              heroSize={165}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={100} y={1034} w={186} h={56} rot={-38} seed="s1-c1" opacidad={opCard} />
        <Cinta x={986} y={1042} w={186} h={56} rot={34} seed="s1-c2" opacidad={opCard} />

        <Etiqueta
          texto="EXPEDIENTE · APOLO 13"
          x={578}
          y={1568}
          size={26}
          tono="carbon"
          rot={1.6}
          seed="s1-exp"
          t={tq}
          inicio={i + 1.05}
          dur={0.45}
          from="derecha"
        />
      </Grupo>
    </>
  );
};
