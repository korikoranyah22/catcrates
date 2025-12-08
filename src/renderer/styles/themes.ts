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
      '--surface-0': '#fff3f2',
      '--surface-1': '#ffe7e3',
      '--surface-2': '#ffd8d2',
      '--border-subtle': 'rgba(165, 89, 89, 0.15)',
      '--accent-1': '#ffb7c5',
      '--accent-2': '#ff8fab',
      '--accent-ghost': 'rgba(255, 168, 189, 0.28)',
      '--text-primary': '#5d3a40',
      '--text-bright': '#3a2a2d',
      '--text-muted': '#8e6a70',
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
