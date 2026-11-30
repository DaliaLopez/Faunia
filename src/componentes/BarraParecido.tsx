// ─────────────────────────────────────────────────────────────
// BarraParecido.tsx — Barra con el % de parecido y una rayita en el umbral
// (60 %). Verde si pasa el umbral, naranja si no. Solo para páginas internas.
// ─────────────────────────────────────────────────────────────
import { UMBRAL_PARECIDO } from '../config';
import './BarraParecido.css';

interface Props {
  etiqueta: string;
  parecido: number; // 0 a 1
  destacada?: boolean;
}

export default function BarraParecido({ etiqueta, parecido, destacada = false }: Props) {
  const pasa = parecido >= UMBRAL_PARECIDO;
  return (
    <div className={`barra-parecido ${destacada ? 'barra-parecido--destacada' : ''}`}>
      <span className="barra-parecido__etiqueta">{etiqueta}</span>
      <div className="barra-parecido__pista">
        <div
          className={`barra-parecido__relleno ${pasa ? 'barra-parecido__relleno--pasa' : ''}`}
          style={{ width: `${Math.round(parecido * 100)}%` }}
        />
        <div className="barra-parecido__umbral" style={{ left: `${UMBRAL_PARECIDO * 100}%` }} title="Umbral" />
      </div>
      <span className="barra-parecido__valor">{Math.round(parecido * 100)} %</span>
    </div>
  );
}
