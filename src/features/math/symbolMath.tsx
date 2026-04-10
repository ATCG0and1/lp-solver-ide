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

function splitTopLevelSegments(token: string, separator: string) {
  const segments: string[] = [];
  let current = '';
  let depth = 0;

  for (const character of token) {
    if (character === '(' || character === '[' || character === '{') {
      depth += 1;
      current += character;
      continue;
    }

    if (character === ')' || character === ']' || character === '}') {
      depth = Math.max(0, depth - 1);
      current += character;
      continue;
    }

    if (character === separator && depth === 0) {
      segments.push(current);
      current = '';
      continue;
    }

    current += character;
  }

  segments.push(current);
  return segments.map((segment) => segment.trim()).filter(Boolean);
}

function formatToken(token: string): string | null {
  const trimmed = token.trim();

  if (!trimmed) {
    return null;
  }

  if (/^\d+$/.test(trimmed)) {
    return trimmed;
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

  const underscoreSegments = splitTopLevelSegments(trimmed, '_');
  if (underscoreSegments.length > 1) {
    const [baseSegment, ...subSegments] = underscoreSegments;
    const baseFormula = formatBaseToken(baseSegment);
    const subscriptParts = subSegments.map(formatToken);

    if (!baseFormula || subscriptParts.some((segment) => !segment)) {
      return null;
    }

    return `${baseFormula}_{${subscriptParts.join('\\,')}}`;
  }

  const indexedMatch = trimmed.match(/^([A-Za-z]+)(\d+)$/);
  if (indexedMatch) {
    const [, base, digits] = indexedMatch;
    return `${formatBase(base)}_{${digits}}`;
  }

  if (/^[A-Za-z]+$/.test(trimmed)) {
    return formatBase(trimmed);
  }

  return null;
}

function formatBaseToken(token: string) {
  const trimmed = token.trim();

  if (/^\d+$/.test(trimmed)) {
    return trimmed;
  }

  const indexedMatch = trimmed.match(/^([A-Za-z]+)(\d+)$/);
  if (indexedMatch) {
    const [, base, digits] = indexedMatch;
    return `${formatBase(base)}_{${digits}}`;
  }

  if (/^[A-Za-z]+$/.test(trimmed)) {
    return formatBase(trimmed);
  }

  return null;
}

function formatBase(base: string) {
  return base.length === 1 ? base : `\\mathrm{${base}}`;
}

export function symbolLabelToFormula(label: string | null | undefined) {
  if (typeof label !== 'string') {
    return null;
  }

  const trimmed = label.trim();

  if (!trimmed) {
    return null;
  }

  const knownFormula = KNOWN_SYMBOL_FORMULAS[trimmed];
  if (knownFormula) {
    return knownFormula;
  }

  const plainTokenFormula = formatToken(trimmed);
  if (plainTokenFormula && (/\d/.test(trimmed) || trimmed.includes('_') || /[([]/.test(trimmed))) {
    return plainTokenFormula;
  }

  return null;
}

export function MathSymbolLabel({
  className,
  label,
}: {
  className?: string;
  label: string | null | undefined;
}) {
  const fallbackLabel = typeof label === 'string' && label.length > 0 ? label : '--';
  const formula = symbolLabelToFormula(label);

  if (!formula) {
    return <span className={className}>{fallbackLabel}</span>;
  }

  return <MathFormula className={className} fallback={fallbackLabel} formula={formula} />;
}
