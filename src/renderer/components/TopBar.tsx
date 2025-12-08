import type { ThemeId } from '../styles/themes.js';
import styles from './TopBar.module.css';

interface ThemeOption {
  id: ThemeId;
  label: string;
}

interface TopBarProps {
  onOpenFolder: () => void;
  rootPath: string | null;
  themeId: ThemeId;
  themeOptions: ThemeOption[];
  onThemeChange: (next: ThemeOption['id']) => void;
}

function TopBar({ onOpenFolder, rootPath, themeId, themeOptions, onThemeChange }: TopBarProps) {
  return (
    <header className={styles.topBar}>
      <div className={styles.branding}>
        <span className={styles.logo}>🌙</span>
        <div>
          <div className={styles.title}>CatCrates</div>
          <div className={styles.subtitle}>{rootPath ? rootPath : 'Cajas Negras viewer'}</div>
        </div>
      </div>
      <div className={styles.controls}>
        <label className={styles.themePicker}>
          <span>Tema</span>
          <select value={themeId} onChange={(event) => onThemeChange(event.target.value)}>
            {themeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button className={styles.button} type="button" onClick={onOpenFolder}>
          Abrir carpeta
        </button>
      </div>
    </header>
  );
}

export default TopBar;
