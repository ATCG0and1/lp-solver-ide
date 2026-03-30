import { MathFormula } from './MathText';
import { MATH_NOTATION } from './mathNotation';

const KNOWN_SYMBOL_FORMULAS: Record<string, string> = {
  cj: MATH_NOTATION.cj,
  Cb: MATH_NOTATION.cb,
  CB: MATH_NOTATION.cb,
  Xb: MATH_NOTATION.xb,
  XB: MATH_NOTATION.xb,
  b: MATH_NOTATION.rhs,
  theta: MATH_NOTATION.theta,
  'σj': MATH_NOTATION.sigmaJ,
  sigmaj: MATH_NOTATION.sigmaJ,
};

function formatToken(token: string) {
  if (/^\d+$/.test(token)) {
    return token;
  }

  const indexedMatch = token.match(/^([A-Za-z]+)(\d+)$/);
  if (indexedMatch) {
    const [, base, digits] = indexedMatch;
    return `${formatBase(base)}_{${digits}}`;
  }

  if (/^[A-Za-z]+$/.test(token)) {
    return formatBase(token);
  }

  return null;
}

function formatBase(base: string) {
  return base.length === 1 ? base : `\\mathrm{${base}}`;
}

export function symbolLabelToFormula(label: string) {
  const trimmed = label.trim();

  if (!trimmed) {
    return null;
  }

  const knownFormula = KNOWN_SYMBOL_FORMULAS[trimmed];
  if (knownFormula) {
    return knownFormula;
  }

  const wrappedMatch = trimmed.match(/^([A-Za-z]+)(?:\(([^()]+)\)|\[([^[\]]+)\])$/);
  if (wrappedMatch) {
    const [, base, parenInner, bracketInner] = wrappedMatch;
    const inner = (parenInner ?? bracketInner ?? '').trim();
    const innerFormula = formatToken(inner);

    if (!innerFormula) {
      return null;
    }

    return `${formatBase(base)}_{${innerFormula}}`;
  }

  const plainTokenFormula = formatToken(trimmed);
  if (plainTokenFormula && /\d/.test(trimmed)) {
    return plainTokenFormula;
  }

  return null;
}

export function MathSymbolLabel({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  const formula = symbolLabelToFormula(label);

  if (!formula) {
    return <span className={className}>{label}</span>;
  }

  return <MathFormula className={className} fallback={label} formula={formula} />;
}
