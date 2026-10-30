import { sizeClassFor, typeFor } from '../src/theme/responsive';

describe('sizeClassFor', () => {
  it.each([
    [320, 'compact'],
    [359, 'compact'],
    [360, 'regular'],
    [412, 'regular'],
    [600, 'medium'],
    [820, 'medium'],
    [840, 'expanded'],
    [1194, 'expanded'],
  ])('%i pt → %s', (width, expected) => {
    expect(sizeClassFor(width)).toBe(expected);
  });
});

describe('typeFor', () => {
  it('titlul are 22 pe compact, 24 pe telefon și 28 pe tabletă', () => {
    expect(typeFor('compact').title.fontSize).toBe(22);
    expect(typeFor('regular').title.fontSize).toBe(24);
    expect(typeFor('medium').title.fontSize).toBe(28);
    expect(typeFor('expanded').title.fontSize).toBe(28);
  });

  it('pe tabletă cresc titlul și cifrele mari, textul rămâne la fel', () => {
    expect(typeFor('expanded').countdown.fontSize).toBe(48);
    expect(typeFor('regular').countdown.fontSize).toBe(44);
    expect(typeFor('expanded').body.fontSize).toBe(15);
  });

  it('folosește 400 pentru text, 700 pentru titluri și 800 doar pentru cifrele mari', () => {
    const weights = new Set(Object.values(typeFor('regular')).map(v => v.fontWeight));
    expect([...weights].sort()).toEqual(['400', '700', '800']);
    expect(typeFor('regular').countdown.fontWeight).toBe('800');
  });
});
