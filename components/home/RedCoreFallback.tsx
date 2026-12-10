import styles from './RedCoreFallback.module.css';

export default function RedCoreFallback() {
  return (
    <div className={styles.fallbackContainer}>
      <div className={styles.orb}></div>
      <div className={`${styles.ring} ${styles.ring1}`}></div>
      <div className={`${styles.ring} ${styles.ring2}`}></div>
    </div>
  );
}