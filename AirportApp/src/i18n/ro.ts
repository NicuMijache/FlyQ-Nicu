// Româna e limba implicită; en.ts trebuie să aibă exact aceleași chei.
export const ro = {
  'app.name': 'Aeroportul Craiova',
  'setup.title': 'Proiectul rulează',
  'setup.subtitle': 'Navigare, SVG, animații și iconițe sunt conectate.',
  'setup.sizeClass': 'Clasă de ecran',
  'setup.window': 'Fereastră',
  'setup.fontScale': 'Mărime text',
} as const;

export type TranslationKey = keyof typeof ro;
