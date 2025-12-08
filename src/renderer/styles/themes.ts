export type ThemeId = 'darkLunar' | 'roseMilk' | 'midnightNeko';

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
