import React from 'react';
import {Cinta} from '../../components/Cinta';
import {Etiqueta} from '../../components/Etiqueta';
import {Lineas} from '../../components/Lineas';
import {PapelRecortado} from '../../components/PapelRecortado';
import {RecorteFoto} from '../../components/RecorteFoto';
import {Sello} from '../../components/Sello';
import {clamp01, lerp, prog} from '../../lib/bezier';
import {FUENTES} from '../../lib/paleta';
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
 * Escena 4 (cierre) en horizontal 1920x1080:
 *  - izquierda: foto de archivo del amerizaje en trama de periodico (halftone) con cintas,
 *    sello "4 DIAS" y credito de archivo
 *  - derecha: tarjeta con la frase final y CASA en linea, subrayada y resaltada
 */
export const EscenaCierreH: React.FC<EscenaProps> = ({e, tq, tf, esUltima}) => {
  const i = e.inicio;
  const s = salida(tq, e, esUltima);
  const sf = salidaFotoH(s);
  const st = salidaTextoH(s);

  const pFoto = prog(tq, i + RITMO.foto, 0.74);
  const pCard = prog(tq, i + RITMO.tarjeta, RITMO.tarjetaDur);
  const opCard = clamp01(pCard * 4);

  return (
    <>
      <Grupo {...sf} z={10}>
        <RecorteFoto
          src={textoDe(e, 'foto')}
          x={lerp(84 + 300, 84, pFoto)}
          y={lerp(108 - 90, 108, pFoto)}
          w={960}
          h={650}
          rot={lerp(5.5, -1.7, pFoto)}
          padding={18}
          tono="blanco"
          seed="s4-foto"
          sombra="alta"
          opacidad={clamp01(pFoto * 4)}
        />
        <Cinta x={124} y={122} w={190} h={56} rot={-38} seed="s4-c1" t={tq} inicio={i + RITMO.cinta} />
        <Cinta x={1006} y={126} w={190} h={56} rot={34} seed="s4-c2" t={tq} inicio={i + RITMO.cinta + 0.05} />

        <Sello
          texto={textoDe(e, 'sello', '4 DÍAS')}
          x={1310}
          y={776 + (1 - pCard) * 160}
          size={86}
          rot={-5.5}
          color="#efede5"
          t={tq}
          inicio={i + RITMO.sello}
          dur={RITMO.selloDur}
        />
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 1000 + (1 - pCard) * 380,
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
      </Grupo>

      <Grupo {...st} z={20}>
        <Etiqueta
          texto={textoDe(e, 'kicker')}
          x={96}
          y={74}
          size={34}
          tono="negro"
          rot={-2.6}
          seed="s4-kick"
          t={tq}
          inicio={i + RITMO.etiqueta}
          dur={RITMO.etiquetaDur}
          from="izquierda"
        />

        <PapelRecortado
          x={1064 - (1 - pCard) * 20}
          y={118 + (1 - pCard) * 420}
          w={770}
          h={580}
          rot={1.0 - (1 - pCard) * 3.4}
          tono="blanco"
          seed="s4-card"
          sombra="alta"
          opacidad={opCard}
        >
          <div style={{position: 'absolute', inset: 0, padding: '42px 48px 40px 48px', boxSizing: 'border-box'}}>
            <Lineas
              lineas={lineasDe(e)}
              tFluido={tf}
              inicioSubrayado={subrayadoInicio(e)}
              inicioResalte={resalteInicio(e)}
              fontSize={74}
              fontSizeInline={78}
              lineHeight={1.03}
              lineHeightInline={1.08}
              pie={textoDe(e, 'caption')}
            />
          </div>
        </PapelRecortado>
        <Cinta x={1100} y={122} w={184} h={56} rot={-36} seed="s4-k1" opacidad={opCard} />
        <Cinta x={1830} y={126} w={184} h={56} rot={34} seed="s4-k2" opacidad={opCard} />
      </Grupo>
    </>
  );
};
