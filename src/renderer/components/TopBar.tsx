import styles from './TopBar.module.css';

interface TopBarProps {
  onOpenFolder: () => void;
  rootPath: string | null;
}

function TopBar({ onOpenFolder, rootPath }: TopBarProps) {
  return (
    <header className={styles.topBar}>
      <div className={styles.branding}>
        <span className={styles.logo}>🌙</span>
        <div>
          <div className={styles.title}>CatCrates</div>
          <div className={styles.subtitle}>{rootPath ? rootPath : 'Cajas Negras viewer'}</div>
        </div>
      </div>
      <button className={styles.button} type="button" onClick={onOpenFolder}>
        Abrir carpeta
      </button>
    </header>
  );
}

export default TopBar;
