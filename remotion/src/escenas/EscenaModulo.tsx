import React from 'react';
import {Cinta} from '../components/Cinta';
import {Etiqueta} from '../components/Etiqueta';
import {Lineas} from '../components/Lineas';
import {PapelRecortado} from '../components/PapelRecortado';
import {AnotacionMano, RecorteCutout} from '../components/RecorteFoto';
import {Sello} from '../components/Sello';
import {TrazoMano} from '../components/TrazoMano';
import {clamp01, lerp, prog} from '../lib/bezier';
import {RITMO} from '../lib/ritmo';
import type {EscenaProps} from './comun';
import {
  Grupo,
  lineasDe,
  listaDe,
  resalteInicio,
  salida,
  salidaFoto,
  salidaTexto,
  subrayadoInicio,
  textoDe,
} from './comun';

/**
 * Escena 2 (el diagnostico):
 *  - plancha de carton gris con el modulo de servicio recortado (recorte por luminancia)
 *  - etiqueta tecnica, anotacion a mano "el daño" con flecha y sello FALLO
 *  - tarjeta con OXIGENO como palabra protagonista
 */
export const EscenaModulo: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFoto(s);
  const st = salidaTexto(s);

  const pSlab = prog(tq, i + RITMO.foto - 0.06, 0.72);
  const pMod = prog(tq, i + RITMO.foto + 0.02, 0.72);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);
  const pAnot = prog(tq, i + 0.92, 0.45);
  // la flecha es tinta (rotulador): progreso fluido, no cuantizado
  const pFlecha = prog(tf, i + 1.02, 0.55);

  return (
    <>
      <Grupo {...sf} z={10}>
        <PapelRecortado
          x={372 + (1 - pSlab) * 320}
          y={330 + (1 - pSlab) * 50}
          w={648}
          h={640}
          rot={-3.2 + (1 - pSlab) * 7}
          tono="gris"
          textura="carton"
          seed="s2-slab"
          sombra="alta"
          opacidad={clamp01(pSlab * 4)}
        />
        <RecorteCutout
          src={textoDe(e, 'foto')}
          x={lerp(412 + 340, 412, pMod)}
          y={lerp(372 + 30, 372, pMod)}
          w={560}
          h={516}
          rot={lerp(9, 3.5, pMod)}
          opacidad={clamp01(pMod * 4)}
        />
        <Cinta x={430} y={346} w={176} h={54} rot={-42} seed="s2-c1" t={tq} inicio={i + 0.62} />
        <Cinta x={952} y={934} w={166} h={52} rot={46} seed="s2-c2" t={tq} inicio={i + 0.7} />
        <AnotacionMano
          texto={textoDe(e, 'anotacion')}
          x={64}
          y={560}
          size={72}
          rot={-7}
          color="#efede4"
          opacidad={clamp01(pAnot * 4)}
        />
        <TrazoMano
          d="M 352 640 C 420 612, 500 606, 588 622"
          puntaD="M 556 598 L 590 622 L 550 640"
          progreso={pFlecha}
          grosor={8}
          color="#efede4"
          opacidad={0.92}
        />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={56}
          y={128}
          size={32}
          tono="negro"
          rot={-2.4}
          seed="s2-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <Etiqueta
          lineas={listaDe(e, 'etiqueta', [])}
          x={60}
          y={204}
          size={26}
          tono="hueso"
          rot={-1.6}
          seed="s2-etq"
          t={tq}
          inicio={i + RITMO.etiqueta + 0.08}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />
        <Sello
          texto={textoDe(e, 'sello', 'FALLO')}
          x={716}
          y={206}
          size={58}
          rot={9}
          color="#efede5"
          t={tq}
          inicio={i + RITMO.sello}
          dur={RITMO.selloDur}
        />

        <PapelRecortado
          x={64 - (1 - pCard) * 24}
          y={992 + (1 - pCard) * 440}
          w={952}
          h={612}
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
              fontSize={74}
              heroSize={170}
              lineHeight={1.04}
            />
          </div>
        </PapelRecortado>
        <Cinta x={100} y={996} w={186} h={56} rot={-36} seed="s2-k1" opacidad={opCard} />
        <Cinta x={986} y={1002} w={186} h={56} rot={34} seed="s2-k2" opacidad={opCard} />
      </Grupo>
    </>
  );
};
