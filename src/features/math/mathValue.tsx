import { MathFormula } from './MathText';

export function valueTextToFormula(value: string) {
  const trimmed = value.trim();

  if (!trimmed || trimmed === '--') {
    return null;
  }

  const fractionMatch = trimmed.match(/^(-?)(\d+)\/(\d+)$/);
  if (fractionMatch) {
    const [, sign, numerator, denominator] = fractionMatch;
    return `${sign ? '-' : ''}\\frac{${numerator}}{${denominator}}`;
  }

  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export function MathValue({
  className,
  value,
}: {
  className?: string;
  value: string;
}) {
  const formula = valueTextToFormula(value);

  if (!formula) {
    return <span className={className}>{value}</span>;
  }

  return <MathFormula className={className} fallback={value} formula={formula} />;
}
