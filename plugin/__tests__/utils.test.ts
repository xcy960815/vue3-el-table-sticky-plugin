import { describe, expect, it } from 'vitest';
import { isHTMLElement } from '../utils';

describe('isHTMLElement', () => {
  it('returns true for an HTMLElement instance', () => {
    expect(isHTMLElement(document.createElement('div'))).toBe(true);
  });

  it('returns false for non-HTMLElement values', () => {
    expect(isHTMLElement(null)).toBe(false);
    expect(isHTMLElement(undefined)).toBe(false);
    expect(isHTMLElement('div')).toBe(false);
    expect(isHTMLElement({})).toBe(false);
    expect(isHTMLElement(window)).toBe(false);
  });
});
