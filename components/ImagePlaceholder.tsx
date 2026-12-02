import styles from "./ImagePlaceholder.module.css";

export function ImagePlaceholder({ className, compact = false }: { className: string; compact?: boolean }) {
  return (
    <span className={`${styles.frame} ${className}`} data-compact={compact || undefined} aria-hidden={compact || undefined}>
      <span className={styles.content}>
        <span className={styles.logo} aria-hidden="true" />
        <span className={styles.label}>Image coming soon</span>
      </span>
    </span>
  );
}
