export type ThemeId = 'darkLunar' | 'roseMilk' | 'midnightNeko' | 'marshmallowKitty' | 'paperCrane' | 'starfallNeko';

export type ThemeTokens = Record<`--${string}`, string>;

export const themes: Record<ThemeId, { label: string; emoji: string; tokens: ThemeTokens }> = {
  darkLunar: {
    label: 'Dark Lunar',
    emoji: '🌙',
    tokens: {
      '--surface-0': '#0f1117',
      '--surface-1': '#121623',
      '--surface-2': '#171b2c',
      '--border-subtle': 'rgba(255, 255, 255, 0.06)',
      '--accent-1': '#9be0ff',
      '--accent-2': '#b88bff',
      '--accent-ghost': 'rgba(155, 224, 255, 0.08)',
      '--text-primary': '#e8edf8',
      '--text-bright': '#f7fbff',
      '--text-muted': '#9aa6c0',
    },
  },
  roseMilk: {
    label: 'Rose Milk',
    emoji: '🍓',
    tokens: {
      '--surface-0': '#fff3f0',
      '--surface-1': '#ffe4dc',
      '--surface-2': '#ffd1c6',
      '--border-subtle': 'rgba(150, 84, 84, 0.25)',
      '--accent-1': '#e86f8f',
      '--accent-2': '#ff9cb3',
      '--accent-ghost': 'rgba(232, 111, 143, 0.2)',
      '--text-primary': '#3a1f26',
      '--text-bright': '#231015',
      '--text-muted': '#7a4b55',
    },
  },
  midnightNeko: {
    label: 'Midnight Neko',
    emoji: '✨',
    tokens: {
      '--surface-0': '#0c1017',
      '--surface-1': '#11182a',
      '--surface-2': '#19223a',
      '--border-subtle': 'rgba(255, 255, 255, 0.08)',
      '--accent-1': '#ff8ef6',
      '--accent-2': '#7fd0ff',
      '--accent-ghost': 'rgba(255, 142, 246, 0.15)',
      '--text-primary': '#e7ebff',
      '--text-bright': '#ffffff',
      '--text-muted': '#a6b5d6',
    },
  },
  marshmallowKitty: {
    label: 'Marshmallow Kitty',
    emoji: '🍡',
    tokens: {
      '--surface-0': '#ffeefb',
      '--surface-1': '#ffe0f5',
      '--surface-2': '#ffd1ef',
      '--border-subtle': 'rgba(228, 96, 163, 0.32)',
      '--accent-1': '#f46aac',
      '--accent-2': '#ff9fd7',
      '--accent-ghost': 'rgba(244, 106, 172, 0.2)',
      '--text-primary': '#361231',
      '--text-bright': '#250c22',
      '--text-muted': '#7c4c73',
    },
  },
  paperCrane: {
    label: 'Paper Crane',
    emoji: '🪁',
    tokens: {
      '--surface-0': '#f5eddc',
      '--surface-1': '#ebdfc4',
      '--surface-2': '#dfd1b3',
      '--border-subtle': 'rgba(120, 82, 52, 0.32)',
      '--accent-1': '#b25b3b',
      '--accent-2': '#7f4b2f',
      '--accent-ghost': 'rgba(178, 91, 59, 0.16)',
      '--text-primary': '#2f261b',
      '--text-bright': '#201810',
      '--text-muted': '#6c5944',
    },
  },
  starfallNeko: {
    label: 'Starfall Neko',
    emoji: '🌌',
    tokens: {
      '--surface-0': '#040714',
      '--surface-1': '#0a0f1f',
      '--surface-2': '#111a2f',
      '--border-subtle': 'rgba(156, 182, 255, 0.12)',
      '--accent-1': '#9ed2ff',
      '--accent-2': '#c28dff',
      '--accent-ghost': 'rgba(156, 182, 255, 0.12)',
      '--text-primary': '#d7e1ff',
      '--text-bright': '#ffffff',
      '--text-muted': '#8ca2c7',
    },
  },
};

export const themeOptions = Object.entries(themes).map(([id, theme]) => ({
  id: id as ThemeId,
  label: `${theme.emoji} ${theme.label}`,
}));

export function applyTheme(themeId: ThemeId) {
  const root = document.documentElement;
  const theme = themes[themeId];
  Object.entries(theme.tokens).forEach(([variable, value]) => {
    root.style.setProperty(variable, value);
  });

  document.body.style.background = theme.tokens['--surface-0'];
  root.setAttribute('data-theme', themeId);
}
