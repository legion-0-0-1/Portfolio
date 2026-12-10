import { CONTACT_LINKS } from '@/lib/constants';
import styles from './ContactList.module.css';

export default function ContactList() {
  return (
    <ul className={styles.list}>
      {CONTACT_LINKS.map((link) => {
        const external = link.type === 'url';
        return (
          <li key={link.href}>
            <a
              href={link.href}
              className={styles.item}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <span className={styles.label}>
                {link.label}
                {external && <span aria-hidden="true"> ↗</span>}
              </span>
              <span className={styles.value}>{link.display}</span>
              {external && <span className={styles.srOnly}> (opens in a new tab)</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
