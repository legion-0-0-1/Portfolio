import { STORE_MARSHAL_URL } from '@/lib/projects';
import styles from './ServiceRow.module.css';

type Service = { index: string; title: string; desc: string; link?: { href: string; label: string } };

const services: Service[] = [
  { index: '01', title: 'Web Development', desc: 'Building fast, responsive, and accessible websites from scratch.' },
  { index: '02', title: 'E-commerce', desc: 'Custom Shopify themes, Liquid development, and headless commerce.' },
  { index: '03', title: 'Frontend Architecture', desc: 'Scalable component systems and design system implementation.' },
  { index: '04', title: 'Motion & Interaction', desc: 'Creating bespoke animations and interactive 3D experiences.' },
  {
    index: '05',
    title: 'Performance Optimization',
    desc: 'Auditing and improving Core Web Vitals and Lighthouse scores.',
    link: { href: STORE_MARSHAL_URL, label: 'Try my free store audit' },
  },
  { index: '06', title: 'Technical Consulting', desc: 'Helping teams choose the right stack and resolve technical debt.' },
];

const developingTags = ['Headless CMS', 'Node.js', 'App Development', 'UI/UX Design'];

export default function ServiceRow() {
  return (
    <div>
      <div className={styles.rowsContainer}>
        {services.map((service, i) => (
          <div key={i} className={styles.row}>
            <div className={`${styles.index} ${styles.content}`}>{service.index}</div>
            <div className={`${styles.title} ${styles.content}`}>{service.title}</div>
            <div className={`${styles.desc} ${styles.content}`}>
              {service.desc}
              {service.link && (
                <a href={service.link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  {service.link.label} <span aria-hidden="true">↗</span>
                  <span className={styles.srOnly}> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.tagsSection}>
        <div className={styles.tagsTitle}>Developing Capabilities</div>
        <div className={styles.tags}>
          {developingTags.map((tag, i) => (
            <span key={i} className={styles.tag}>{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}