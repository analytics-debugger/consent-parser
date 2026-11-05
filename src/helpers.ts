import * as definitions from "./definitions";
import type { Bit, BitField, ConsentState, ConsentStateCode, ConsentType } from "./types";

export function readCharValues(gcd: string): number[] {
  return gcd
    .slice(0, definitions.GCD_LENGTH)
    .split("")
    .map((char, position) => {
      const value = definitions.ALPHABET.indexOf(char);
      if (value < 0) throw new Error(`Invalid gcd character at position ${position}: "${char}"`);
      return value;
    });
}

export function readBits(value: number, offset: number, count: 1): Bit;
export function readBits(value: number, offset: number, count: 2): ConsentStateCode;
export function readBits(value: number, offset: number, count: number): number;
export function readBits(value: number, offset: number, count: number): number {
  return (value >> offset) & ((1 << count) - 1);
}

export function readField(chars: number[], field: BitField<1>): Bit;
export function readField(chars: number[], field: BitField<2>): ConsentStateCode;
export function readField(chars: number[], { position, offset, bits }: BitField): number {
  return readBits(chars[position], offset, bits);
}

export function readState(value: number, offset: number): ConsentState | undefined {
  return definitions.STATE_BY_CODE[readBits(value, offset, definitions.CONSENT_CODE_BITS)];
}

export function mapConsentTypes<T>(build: (type: ConsentType) => T): Record<ConsentType, T> {
  const result = {} as Record<ConsentType, T>;
  for (const type of definitions.CONSENT_TYPES) result[type] = build(type);
  return result;
}

export function toGranted(state: ConsentState | undefined): boolean | undefined {
  return state === undefined ? undefined : state === "granted";
}
