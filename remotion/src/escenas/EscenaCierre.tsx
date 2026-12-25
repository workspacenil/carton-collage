import React from 'react';
import {Cinta} from '../components/Cinta';
import {Etiqueta} from '../components/Etiqueta';
import {Lineas} from '../components/Lineas';
import {PapelRecortado} from '../components/PapelRecortado';
import {RecorteFoto} from '../components/RecorteFoto';
import {Sello} from '../components/Sello';
import {clamp01, lerp, prog} from '../lib/bezier';
import {FUENTES} from '../lib/paleta';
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
 * Escena 4 (cierre):
 *  - foto de archivo del amerizaje en trama de periodico (halftone) enmarcada en papel
 *  - tarjeta con la frase final y CASA en linea, subrayada y resaltada al final
 *  - sello "4 DIAS" y credito de archivo
 */
export const EscenaCierre: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFoto(s);
  const st = salidaTexto(s);

  const pFoto = prog(tq, i + RITMO.foto, 0.74);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);

  return (
    <>
      <Grupo {...sf} z={10}>
        <RecorteFoto
          src={textoDe(e, 'foto')}
          x={lerp(90 + 300, 90, pFoto)}
          y={lerp(172 - 90, 172, pFoto)}
          w={900}
          h={600}
          rot={lerp(5.5, -1.7, pFoto)}
          padding={18}
          tono="blanco"
          seed="s4-foto"
          sombra="alta"
          opacidad={clamp01(pFoto * 4)}
        />
        <Cinta x={128} y={188} w={190} h={56} rot={-38} seed="s4-c1" t={tq} inicio={i + RITMO.cinta} />
        <Cinta x={956} y={192} w={190} h={56} rot={34} seed="s4-c2" t={tq} inicio={i + RITMO.cinta + 0.05} />
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={64}
          y={140}
          size={34}
          tono="negro"
          rot={-2.8}
          seed="s4-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />

        <PapelRecortado
          x={64 - (1 - pCard) * 20}
          y={846 + (1 - pCard) * 420}
          w={952}
          h={540}
          rot={1.0 - (1 - pCard) * 3.4}
          tono="blanco"
          seed="s4-card"
          sombra="alta"
          opacidad={opCard}
        >
          <div style={{position: 'absolute', inset: 0, padding: '42px 52px 40px 52px', boxSizing: 'border-box'}}>
            <Lineas
              lineas={lineasDe(e)}
              tFluido={tf}
              inicioSubrayado={subrayadoInicio(e)}
              inicioResalte={resalteInicio(e)}
              fontSize={92}
              fontSizeInline={92}
              lineHeight={1.03}
              lineHeightInline={1.08}
              pie={textoDe(e, 'caption')}
            />
          </div>
        </PapelRecortado>
        <Cinta x={100} y={850} w={184} h={56} rot={-36} seed="s4-k1" opacidad={opCard} />
        <Cinta x={988} y={856} w={184} h={56} rot={34} seed="s4-k2" opacidad={opCard} />

        <div
          style={{
            position: 'absolute',
            left: 70,
            top: 1402 + (1 - pCard) * 380,
            fontFamily: FUENTES.mono,
            fontSize: 22,
            letterSpacing: '0.14em',
            color: 'rgba(236,234,226,0.55)',
            whiteSpace: 'nowrap',
            opacity: opCard,
          }}
        >
          ARCHIVO · NASA · IMÁGENES DE DOMINIO PÚBLICO
        </div>

        <Sello
          texto={textoDe(e, 'sello', '4 DÍAS')}
          x={596}
          y={1458 + (1 - pCard) * 160}
          size={76}
          rot={-5.5}
          color="#efede5"
          t={tq}
          inicio={i + RITMO.sello}
          dur={RITMO.selloDur}
        />
      </Grupo>
    </>
  );
};
