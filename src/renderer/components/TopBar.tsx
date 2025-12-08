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
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  isMobile: boolean;
  isMobileViewport: boolean;
  onToggleMobileView: () => void;
}

function TopBar({
  onOpenFolder,
  rootPath,
  themeId,
  themeOptions,
  onThemeChange,
  onToggleSidebar,
  isSidebarOpen,
  isMobile,
  isMobileViewport,
  onToggleMobileView,
}: TopBarProps) {
  const mobileLabel = isMobileViewport && isMobile ? 'Vista móvil (auto)' : isMobile ? 'Vista móvil: ON' : 'Vista móvil: OFF';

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
        {isMobile && (
          <button className={styles.secondaryButton} type="button" onClick={onToggleSidebar}>
            {isSidebarOpen ? 'Ocultar árbol' : 'Ver árbol'}
          </button>
        )}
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
        <button
          className={`${styles.secondaryButton} ${styles.mobileToggle} ${isMobile ? styles.mobileToggleActive : ''}`}
          type="button"
          onClick={onToggleMobileView}
          aria-pressed={isMobile}
          disabled={isMobileViewport}
          title={isMobileViewport ? 'Vista móvil automática por ancho' : 'Alternar vista móvil en escritorio'}
        >
          {mobileLabel}
        </button>
        <button className={styles.button} type="button" onClick={onOpenFolder}>
          Abrir carpeta
        </button>
      </div>
    </header>
  );
}

export default TopBar;
