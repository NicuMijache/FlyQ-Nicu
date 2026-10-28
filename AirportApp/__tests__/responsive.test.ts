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
  it('micșorează titlurile doar pe compact', () => {
    expect(typeFor('compact').title.fontSize).toBe(23);
    expect(typeFor('regular').title.fontSize).toBe(28);
    expect(typeFor('expanded').countdown.fontSize).toBe(36);
  });
});
