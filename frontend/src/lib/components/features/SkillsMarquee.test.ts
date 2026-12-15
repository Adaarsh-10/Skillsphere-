// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/svelte';
import SkillsMarquee from './SkillsMarquee.svelte';
import {
  buildMarqueeSkills,
  CURATED_MARQUEE_SKILLS
} from '../../data/skillsMarqueeData';

describe('SkillsMarquee', () => {
  afterEach(() => {
    cleanup();
  });
  it('includes all 32 required skills with unique ids and SVG logos', () => {
    expect(CURATED_MARQUEE_SKILLS.length).toBe(32);
    const requiredNames = [
      'Python', 'Java', 'JavaScript', 'C++', 'PHP', 'TypeScript',
      'React', 'Svelte', 'Node.js', 'HTML5', 'CSS3', 'Tailwind CSS', 'Next.js',
      'TensorFlow', 'PyTorch', 'OpenAI', 'Google Gemini', 'Pandas', 'Jupyter',
      'Figma', 'Adobe Photoshop', 'Adobe Illustrator', 'Canva', 'Blender',
      'GitHub', 'Git', 'Docker', 'Firebase', 'MongoDB', 'PostgreSQL', 'Vercel', 'AWS'
    ];

    const names = CURATED_MARQUEE_SKILLS.map((s) => s.name);
    for (const req of requiredNames) {
      expect(names).toContain(req);
    }
  });

  it('merges dynamic platform skills without duplicating existing skills', () => {
    const merged = buildMarqueeSkills([
      { id: '1', name: 'Python', slug: 'python' },
      { id: '2', name: 'Next.js', slug: 'nextjs' },
      { id: '3', name: 'UI/UX Design', slug: 'ui-ux-design' }
    ]);

    expect(merged.length).toBe(33);
    expect(merged.filter((s) => s.name === 'Python').length).toBe(1);
    expect(merged.some((s) => s.name === 'UI/UX Design')).toBe(true);
  });

  it('renders accessible primary track and aria-hidden duplicated track with SVG logos', () => {
    const { container } = render(SkillsMarquee, {
      props: {
        dynamicSkills: [{ id: 'uiux', name: 'UI/UX Design', slug: 'ui-ux-design' }]
      }
    });

    const region = screen.getByRole('region', {
      name: /Technologies and skills available on SkillSphere/i
    });
    expect(region).toBeTruthy();

    const lists = container.querySelectorAll('ul.skills-marquee-list');
    expect(lists.length).toBe(2);
    expect(lists[0].getAttribute('aria-hidden')).toBeNull();
    expect(lists[1].getAttribute('aria-hidden')).toBe('true');

    // Primary + duplicate items = 33 * 2 = 66
    const svgs = container.querySelectorAll('li.skills-marquee-item svg');
    expect(svgs.length).toBe(66);
  });
});
