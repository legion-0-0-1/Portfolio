import styles from './SkillsGrid.module.css';

export default function SkillsGrid() {
  const skills = [
    { heading: 'Frontend', items: ['HTML/CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'] },
    { heading: 'E-commerce', items: ['Shopify', 'Liquid', 'Headless Commerce'] },
    { heading: 'Motion & 3D', items: ['CSS Animations', 'Three.js', 'WebGL'] },
    { heading: 'Backend & Tools', items: ['Node.js', 'Cloudflare Workers', 'Git', 'Figma', 'VS Code'] },
  ];
  
  return (
    <div className={styles.grid}>
      {skills.map((skill, index) => (
        <div key={index} className={styles.block}>
          <h3 className={styles.heading}>{skill.heading}</h3>
          <ul className={styles.list}>
            {skill.items.map((item, itemIndex) => (
              <li key={itemIndex} className={styles.item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}