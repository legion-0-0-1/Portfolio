import styles from './Timeline.module.css';

type Experience = {
  period: string;
  role: string;
  org: { name: string; url?: string };
  points: string[];
};

const EXPERIENCES: Experience[] = [
  {
    period: 'Jun 2025 — Present',
    role: 'Shopify Developer',
    org: { name: 'Samvestor Marketing Pvt. Ltd.', url: 'https://www.samvestor.com' },
    points: [
      'Developing and maintaining Shopify themes',
      'Collaborating with the design team to create responsive layouts',
      'Optimizing store performance and user experience',
      'Implementing new features and functionality',
    ],
  },
];

export default function Timeline() {
  return (
    <ol className={styles.timeline} aria-label="Experience">
      {EXPERIENCES.map((exp) => (
        <li key={`${exp.org.name}-${exp.period}`} className={styles.row}>
          <div className={styles.year}>{exp.period}</div>

          <div>
            <h3 className={styles.role}>{exp.role}</h3>
            <div className={styles.org}>
              {exp.org.url ? (
                <a href={exp.org.url} target="_blank" rel="noopener noreferrer">
                  {exp.org.name}
                  <span className={styles.srOnly}> (opens in a new tab)</span>
                </a>
              ) : (
                exp.org.name
              )}
            </div>
          </div>

          <div className={styles.desc}>
            <ul>
              {exp.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
