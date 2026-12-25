import React from 'react';
import {Cinta} from '../../components/Cinta';
import {Etiqueta} from '../../components/Etiqueta';
import {Lineas} from '../../components/Lineas';
import {PapelRecortado} from '../../components/PapelRecortado';
import {AnotacionMano, RecorteCutout} from '../../components/RecorteFoto';
import {Sello} from '../../components/Sello';
import {TrazoMano} from '../../components/TrazoMano';
import {clamp01, lerp, prog} from '../../lib/bezier';
import {RITMO} from '../../lib/ritmo';
import type {EscenaProps} from '../comun';
import {
  Grupo,
  lineasDe,
  listaDe,
  resalteInicio,
  salida,
  subrayadoInicio,
  textoDe,
} from '../comun';
import {salidaFotoH, salidaTextoH} from './comunH';

/**
 * Escena 2 (el diagnostico) en horizontal 1920x1080:
 *  - izquierda: etiquetas (diagnostico + ficha tecnica) y tarjeta con OXIGENO protagonista
 *  - derecha: plancha de carton gris con el modulo de servicio recortado, cintas,
 *    anotacion a mano "el daño" con flecha y sello FALLO
 */
export const EscenaModuloH: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFotoH(s);
  const st = salidaTextoH(s);

  const pSlab = prog(tq, i + RITMO.foto - 0.06, 0.72);
  const pMod = prog(tq, i + RITMO.foto + 0.02, 0.72);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);
  const pAnot = prog(tq, i + 0.92, 0.45);
  const pFlecha = prog(tf, i + 1.02, 0.55);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={1240 + (1 - pSlab) * 320}
          y={104 + (1 - pSlab) * 50}
          w={610}
          h={640}
          rot={-3.0 + (1 - pSlab) * 7}
          tono="gris"
          textura="carton"
          seed="s2-slab"
          sombra="alta"
          opacidad={clamp01(pSlab * 4)}
        />
        <RecorteCutout
          src={textoDe(e, 'foto')}
          x={lerp(1276 + 340, 1276, pMod)}
          y={lerp(170 + 30, 170, pMod)}
          w={540}
          h={498}
          rot={lerp(9, 3.5, pMod)}
          opacidad={clamp01(pMod * 4)}
        />
        <Cinta x={1292} y={134} w={176} h={54} rot={-42} seed="s2-c1" t={tq} inicio={i + 0.62} />
        <Cinta x={1822} y={700} w={166} h={52} rot={46} seed="s2-c2" t={tq} inicio={i + 0.7} />
        <AnotacionMano
          texto={textoDe(e, 'anotacion')}
          x={985}
          y={300}
          size={74}
          rot={-7}
          color="#efede4"
          opacidad={clamp01(pAnot * 4)}
        />
        <TrazoMano
          d="M 1288 398 C 1344 388, 1394 404, 1440 428"
          puntaD="M 1408 434 L 1444 430 L 1420 402"
          progreso={pFlecha}
          grosor={8}
          color="#efede4"
          opacidad={0.92}
        />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={76}
          y={84}
          size={32}
          tono="negro"
          rot={-2.2}
          seed="s2-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <Etiqueta
          lineas={listaDe(e, 'etiqueta', [])}
          x={80}
          y={170}
          size={28}
          tono="hueso"
          rot={-1.4}
          seed="s2-etq"
          t={tq}
          inicio={i + RITMO.etiqueta + 0.08}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <Sello
          texto={textoDe(e, 'sello', 'FALLO')}
          x={1548}
          y={62}
          size={62}
          rot={9}
          color="#efede5"
          t={tq}
          inicio={i + RITMO.sello}
          dur={RITMO.selloDur}
        />

        <PapelRecortado
          x={84 - (1 - pCard) * 24}
          y={330 + (1 - pCard) * 440}
          w={860}
          h={640}
          rot={1.0 - (1 - pCard) * 3.6}
          tono="blanco"
          seed="s2-card"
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
              heroSize={146}
              maxHeroWidth={750}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={122} y={334} w={186} h={56} rot={-36} seed="s2-k1" opacidad={opCard} />
        <Cinta x={910} y={338} w={186} h={56} rot={34} seed="s2-k2" opacidad={opCard} />
      </Grupo>
    </>
  );
};
