import React from 'react';
import {Cinta} from '../../components/Cinta';
import {Etiqueta} from '../../components/Etiqueta';
import {LetrasRecorte} from '../../components/LetrasRecorte';
import {Lineas} from '../../components/Lineas';
import {PapelRecortado} from '../../components/PapelRecortado';
import {RecorteCutout} from '../../components/RecorteFoto';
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
 * Escena 1 (portada) en horizontal 1920x1080:
 *  - columna izquierda: etiqueta de fecha, titulo APOLO 13 con letras recortadas y
 *    tarjeta de papel con la frase (EXPLOTA subrayada + resaltada)
 *  - columna derecha: respaldo de carton, tripulacion recortada (PNG con alfa),
 *    pie de foto con cinta y etiqueta "EXPEDIENTE"
 */
export const EscenaPortadaH: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFotoH(s);
  const st = salidaTextoH(s);

  const pBack = prog(tq, i + RITMO.foto - 0.06, 0.7);
  const pCrew = prog(tq, i + RITMO.foto, RITMO.fotoDur);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={1000 + (1 - pBack) * 300}
          y={120 - (1 - pBack) * 30}
          w={860}
          h={660}
          rot={2.4 + (1 - pBack) * 6}
          tono="carton"
          textura="carton"
          seed="s1-backing"
          sombra="media"
          opacidad={clamp01(pBack * 4)}
        />
        <RecorteCutout
          src={textoDe(e, 'foto')}
          x={lerp(1032 + 330, 1032, pCrew)}
          y={lerp(140 - 70, 140, pCrew)}
          w={800}
          h={546}
          rot={lerp(5.5, -2.0, pCrew)}
          opacidad={clamp01(pCrew * 4)}
        />
        <Cinta x={1044} y={136} w={186} h={56} rot={-38} seed="s1-ph1" opacidad={clamp01(pBack * 4)} />
        <Etiqueta
          lineas={[textoDe(e, 'caption')]}
          x={1096}
          y={690}
          size={24}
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
          x={84}
          y={82}
          size={34}
          tono="negro"
          rot={-2.4}
          seed="s1-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <LetrasRecorte
          texto={textoDe(e, 'titulo', 'APOLO 13')}
          x={78}
          y={168}
          t={tq}
          inicio={i + RITMO.titulo}
          fontSize={136}
        />

        <PapelRecortado
          x={84 + (1 - pCard) * 24}
          y={372 + (1 - pCard) * 440}
          w={800}
          h={520}
          rot={1.2 + (1 - pCard) * 4.2}
          tono="blanco"
          seed="s1-card"
          sombra="alta"
          opacidad={opCard}
        >
          <div style={{position: 'absolute', inset: 0, padding: '40px 50px 42px 50px', boxSizing: 'border-box'}}>
            <Lineas
              lineas={lineasDe(e)}
              tFluido={tf}
              inicioSubrayado={subrayadoInicio(e)}
              inicioResalte={resalteInicio(e)}
              fontSize={64}
              heroSize={134}
              maxHeroWidth={700}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={122} y={376} w={186} h={56} rot={-38} seed="s1-c1" opacidad={opCard} />
        <Cinta x={846} y={380} w={186} h={56} rot={34} seed="s1-c2" opacidad={opCard} />

        <Etiqueta
          texto="EXPEDIENTE · APOLO 13"
          x={470}
          y={932}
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
