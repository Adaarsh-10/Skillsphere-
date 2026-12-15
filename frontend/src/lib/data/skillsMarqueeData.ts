export type SkillCategory =
  | 'Programming Languages'
  | 'Web Development'
  | 'AI & Data Science'
  | 'Design & Creativity'
  | 'Tools & Platforms'
  | 'Platform Skills';

export interface MarqueeSkill {
  id: string;
  name: string;
  category: SkillCategory;
  /** Inner SVG markup rendered inside a 24x24 viewBox */
  svgContent: string;
}

export interface DynamicPlatformSkill {
  id?: string;
  slug?: string;
  name: string;
  category?: string;
  icon?: string;
}

export const CURATED_MARQUEE_SKILLS: MarqueeSkill[] = [
  // Programming Languages
  {
    id: 'python',
    name: 'Python',
    category: 'Programming Languages',
    svgContent:
      '<path fill="#3776AB" d="M11.9 2C7.4 2 7.7 3.9 7.7 3.9l.1 2h4.2v.6H6.1S3 6.2 3 10.6s2.7 4.3 2.7 4.3h1.6v-2.1s-.1-2.7 2.7-2.7h4.6s2.6 0 2.6-2.5V4.4S17.6 2 11.9 2Zm-2.5 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6Z"/><path fill="#FFD43B" d="M12.1 22c4.5 0 4.2-1.9 4.2-1.9l-.1-2h-4.2v-.6h5.9s3.1.3 3.1-4.1-2.7-4.3-2.7-4.3h-1.6v2.1s.1 2.7-2.7 2.7H9.4s-2.6 0-2.6 2.5v3.2S6.4 22 12.1 22Zm2.5-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"/>'
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Programming Languages',
    svgContent:
      '<path fill="#EA2D2E" d="M10.4 17.5s-.9.5.6.7c1.8.2 2.8.2 4.8-.2 0 0 .5.3 1.3.6-4.6 2-10.4-.1-6.7-1.1Zm-.6-2.4s-1 .7.5.9c1.9.2 3.5.2 6.1-.3 0 0 .4.4.9.6-5.5 1.6-11.7.1-7.5-1.2Z"/><path fill="#007396" d="M13.3 10.6c1.1 1.3-.3 2.5-.3 2.5s2.9-1.5 1.6-3.4c-1.2-1.7-2.2-2.6 3-5.6 0 0-8.1 2-4.3 6.5Zm5.8 9.2s.7.6-.8 1c-2.7.8-11.3 1.1-13.7 0-.9-.4.8-.9 1.3-1 .5-.1.8-.1.8-.1-1-.7-6.3 1.3-2.7 1.9 9.8 1.6 17.8-.7 15.1-1.8ZM10.8 12.8s-4.4 1-1.6 1.4c1.2.2 3.6.1 5.9-.1 1.8-.2 3.7-.5 3.7-.5s-.6.3-1.1.6c-4.5 1.2-13.2.6-10.7-.6 2.1-1 3.8-.8 3.8-.8Zm7.9 4.2c4.6-2.4 2.5-4.7 1-4.4-.4.1-.5.1-.5.1s.1-.2.4-.3c2.9-1 5.1 3-.9 4.6Z"/><path fill="#EA2D2E" d="M14.7 2s2.6 2.6-2.4 6.5c-4 3.2-.9 5 0 7-2.3-2.1-4-4-2.9-5.7 1.7-2.5 6.3-3.8 5.3-7.8Z"/>'
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Programming Languages',
    svgContent:
      '<rect width="20" height="20" x="2" y="2" rx="3" fill="#F7DF1E"/><path fill="#111827" d="M11.6 16.9c0 1.4-.8 2.1-2.1 2.1-.9 0-1.6-.4-2-1.1l1.2-.7c.2.4.5.6.8.6.4 0 .7-.2.7-.9v-4.7h1.4v4.7Zm2.6 2.1c-1.2 0-2-.5-2.5-1.3l1.2-.7c.3.5.7.8 1.3.8.6 0 1-.3 1-.7 0-.5-.4-.6-1.1-.9l-.4-.2c-1.1-.4-1.8-1-1.8-2.2 0-1.1.9-1.9 2.2-1.9 1 0 1.7.3 2.2 1.2l-1.2.7c-.2-.4-.5-.6-1-.6-.4 0-.7.3-.7.6 0 .4.3.6 1 .9l.4.2c1.3.5 2 1.1 2 2.3 0 1.3-1 2-2.6 2Z"/>'
  },
  {
    id: 'cpp',
    name: 'C++',
    category: 'Programming Languages',
    svgContent:
      '<path fill="#00599C" d="M12 2 3.5 6.9v10.2L12 22l8.5-4.9V6.9L12 2Z"/><path fill="#004482" d="M12 12 3.5 17.1 12 22l8.5-4.9L12 12Z"/><path fill="#fff" d="M11.5 14.3a3.6 3.6 0 1 1 0-4.6l-1.6.9a1.8 1.8 0 1 0 0 2.8l1.6.9Zm3.6-2.9h.9v1h1v.9h-1v1h-.9v-1h-1v-.9h1v-1Zm3.5 0h.9v1h1v.9h-1v1h-.9v-1h-1v-.9h1v-1Z"/>'
  },
  {
    id: 'php',
    name: 'PHP',
    category: 'Programming Languages',
    svgContent:
      '<ellipse cx="12" cy="12" rx="10.5" ry="5.8" fill="#777BB4"/><path fill="#fff" d="M6.3 14.5H4.9l1-5h2.2c1.2 0 1.8.6 1.6 1.7-.2 1.3-1.1 2-2.3 2H6.6l-.3 1.3Zm.5-2.3h.6c.6 0 1-.3 1.1-.9.1-.5-.2-.7-.7-.7h-.6l-.4 1.6Zm4.2 2.3H9.7l1.3-6.5h1.3l-.3 1.5h1c1.1 0 1.6.6 1.4 1.6l-.6 3.4h-1.3l.6-3.1c.1-.5-.1-.7-.6-.7h-.8l-.7 3.8Zm4.8 0h-1.4l1-5h2.2c1.2 0 1.8.6 1.6 1.7-.2 1.3-1.1 2-2.3 2h-.8l-.3 1.3Zm.5-2.3h.6c.6 0 1-.3 1.1-.9.1-.5-.2-.7-.7-.7h-.6l-.4 1.6Z"/>'
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Programming Languages',
    svgContent:
      '<rect width="20" height="20" x="2" y="2" rx="3" fill="#3178C6"/><path fill="#fff" d="M12.1 13.4H10v5.5H8.5v-5.5H6.4v-1.2h5.7v1.2Zm3.9 5.6c-1.3 0-2.2-.5-2.7-1.3l1.2-.8c.4.5.9.8 1.5.8.7 0 1.1-.3 1.1-.7 0-.5-.4-.7-1.2-1l-.5-.2c-1.1-.4-1.8-1-1.8-2.2 0-1.1.9-1.9 2.2-1.9 1 0 1.8.4 2.3 1.2l-1.2.7c-.3-.4-.6-.6-1.1-.6-.5 0-.8.2-.8.6 0 .4.3.6 1 .9l.5.2c1.3.5 2 1.1 2 2.3 0 1.3-1 2-2.5 2Z"/>'
  },

  // Web Development
  {
    id: 'react',
    name: 'React',
    category: 'Web Development',
    svgContent:
      '<circle cx="12" cy="12" r="2" fill="#00D8FF"/><g fill="none" stroke="#00D8FF" stroke-width="1.3"><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/></g>'
  },
  {
    id: 'svelte',
    name: 'Svelte',
    category: 'Web Development',
    svgContent:
      '<path fill="#FF3E00" d="M19.3 5.2a5.2 5.2 0 0 0-7.2-1.4L7.7 6.6a4.7 4.7 0 0 0-2.1 4.8 4.4 4.4 0 0 0 .6 1.5 4.9 4.9 0 0 0-.7 3.7 5.2 5.2 0 0 0 7.2 3.2l4.4-2.8a4.7 4.7 0 0 0 2.1-4.8 4.4 4.4 0 0 0-.6-1.5 4.9 4.9 0 0 0 .7-5.5Z"/><path fill="#fff" d="M10.7 18.2a3.1 3.1 0 0 1-3.3-2 2.9 2.9 0 0 1 .4-2.3l.3-.4.4.3a5.6 5.6 0 0 0 1.8.8l.2.1v.2a.9.9 0 0 0 .3.8 1 1 0 0 0 1.1.1l4.4-2.8a.9.9 0 0 0 .4-.9.9.9 0 0 0-.3-.6 1 1 0 0 0-1.1-.1l-1.7 1.1a2.9 2.9 0 0 1-3.1-.1 3 3 0 0 1-1.3-2 2.9 2.9 0 0 1 1.3-3l4.4-2.8a3.1 3.1 0 0 1 4.2 1 2.9 2.9 0 0 1-.4 3.3l-.3.4-.4-.3a5.6 5.6 0 0 0-1.8-.8l-.2-.1v-.2a.9.9 0 0 0-.3-.8 1 1 0 0 0-1.1-.1L9.5 7.9a.9.9 0 0 0-.4.9.9.9 0 0 0 .3.6 1 1 0 0 0 1.1.1l1.7-1.1a2.9 2.9 0 0 1 3.1.1 3 3 0 0 1 1.3 2 2.9 2.9 0 0 1-1.3 3l-4.4 2.8-.2.9Z"/>'
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Web Development',
    svgContent:
      '<path fill="#339933" d="M12 2 3.5 6.9v10.2L12 22l8.5-4.9V6.9L12 2Zm0 2.2 6.6 3.8v7.6L12 19.4l-6.6-3.8V8L12 4.2Z"/><path fill="#339933" d="M12 7.5c-2.5 0-4.5 1.8-4.5 4.2 0 1.9 1.2 3.4 3 3.9v-2c-.7-.3-1.2-1-1.2-1.9 0-1.3 1.2-2.4 2.7-2.4s2.7 1.1 2.7 2.4c0 .9-.5 1.6-1.2 1.9v2c1.8-.5 3-2 3-3.9 0-2.4-2-4.2-4.5-4.2Z"/>'
  },
  {
    id: 'html5',
    name: 'HTML5',
    category: 'Web Development',
    svgContent:
      '<path fill="#E34F26" d="M4 2.5h16l-1.5 16.8L12 21.5l-6.5-2.2L4 2.5Z"/><path fill="#EF652A" d="M12 4v16.1l5.3-1.8 1.2-14.3H12Z"/><path fill="#fff" d="M7.3 6.5h9.4l-.2 2.1H9.6l.2 2.2h6.5l-.5 5.6-3.8 1.1-3.8-1.1-.3-2.9h2.1l.1 1.4 1.9.5 1.9-.5.2-2.2H7.8L7.3 6.5Z"/>'
  },
  {
    id: 'css3',
    name: 'CSS3',
    category: 'Web Development',
    svgContent:
      '<path fill="#1572B6" d="M4 2.5h16l-1.5 16.8L12 21.5l-6.5-2.2L4 2.5Z"/><path fill="#33A9DC" d="M12 4v16.1l5.3-1.8 1.2-14.3H12Z"/><path fill="#fff" d="M7.3 6.5h9.4l-.3 2.1h-4.6l4.4 1.8-.5 6-3.7 1.1-3.7-1.1-.3-2.8h2.1l.1 1.3 1.8.5 1.8-.5.2-2.2H7.7l.2-2h4.2L7.5 8.6l-.2-2.1Z"/>'
  },
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    category: 'Web Development',
    svgContent:
      '<path fill="#06B6D4" d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-1-1-2.1-2.2-4.6-2.2ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-1-1-2.1-2.2-4.6-2.2Z"/>'
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Web Development',
    svgContent:
      '<circle cx="12" cy="12" r="10" fill="#111827"/><path fill="#fff" d="M8.5 16.5V7.8h1.4l5.8 7.5V7.8h1.3v8.7h-1.4l-5.8-7.5v7.5H8.5Z"/>'
  },

  // AI & Data Science
  {
    id: 'tensorflow',
    name: 'TensorFlow',
    category: 'AI & Data Science',
    svgContent:
      '<path fill="#FF6F00" d="M12 2.5 3.5 7.4v4.2L9.5 8.1v11.6l2.5 1.4V2.5Zm.8 0v18.6l2.5-1.4v-4.6l2.5 1.4v-3.2l-2.5-1.4V8.1l6 3.5V7.4L12.8 2.5Z"/>'
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    category: 'AI & Data Science',
    svgContent:
      '<path fill="#EE4C2C" d="M16.2 7.8 14.7 9.3a4.6 4.6 0 1 1-6.5 0l3.8-3.8V2.3L6.6 7.7a7.1 7.1 0 1 0 9.6.1Z"/><circle cx="14.5" cy="5.5" r="1.2" fill="#EE4C2C"/>'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    category: 'AI & Data Science',
    svgContent:
      '<path fill="#111827" d="M20.7 10.2a5 5 0 0 0-.4-4.1 5.1 5.1 0 0 0-5.5-2.4A5 5 0 0 0 11 2a5.1 5.1 0 0 0-4.9 3.5 5 5 0 0 0-3.4 2.4 5.1 5.1 0 0 0 .6 6 5 5 0 0 0 .4 4.1 5.1 5.1 0 0 0 5.5 2.4A5 5 0 0 0 13 22a5.1 5.1 0 0 0 4.9-3.5 5 5 0 0 0 3.4-2.4 5.1 5.1 0 0 0-.6-5.9Zm-7.7 10.4a3.8 3.8 0 0 1-2.4-.9l.1-.1 4-2.3c.2-.1.3-.3.3-.5v-5.6l1.7 1v4.7a3.8 3.8 0 0 1-3.7 3.7Zm-8-3.4a3.7 3.7 0 0 1-.4-2.5l.1.1 4 2.3c.2.1.4.1.6 0l4.9-2.8v1.9l-4.1 2.4a3.8 3.8 0 0 1-5.1-1.4Zm-1-8.6a3.7 3.7 0 0 1 2-1.6v4.7c0 .2.1.4.3.5l4.8 2.8-1.7 1-4-2.3A3.8 3.8 0 0 1 4 8.6Zm13.8 3.2-4.8-2.8 1.7-1 4 2.3a3.8 3.8 0 0 1-.6 6.8v-4.7c0-.2-.1-.5-.3-.6Zm1.7-2.5-.1-.1-4-2.3a.7.7 0 0 0-.6 0L10 9.7V7.8l4.1-2.4a3.8 3.8 0 0 1 5.4 3.9Zm-10.5 3.5-1.7-1V7.1a3.8 3.8 0 0 1 6.2-2.9l-.1.1-4 2.3c-.2.1-.3.3-.3.5l-.1 5.7Zm.9-2 2.1-1.2 2.1 1.2v2.4L12 14.4l-2.1-1.2v-2.4Z"/>'
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    category: 'AI & Data Science',
    svgContent:
      '<defs><linearGradient id="ss-gemini-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#4285F4"/><stop offset="50%" stop-color="#9B72CB"/><stop offset="100%" stop-color="#D96570"/></linearGradient></defs><path fill="url(#ss-gemini-grad)" d="M12 2c.5 5.3 4.7 9.5 10 10-5.3.5-9.5 4.7-10 10-.5-5.3-4.7-9.5-10-10 5.3-.5 9.5-4.7 10-10Z"/>'
  },
  {
    id: 'pandas',
    name: 'Pandas',
    category: 'AI & Data Science',
    svgContent:
      '<rect x="7" y="3" width="2.5" height="6" rx=".6" fill="#150458"/><rect x="7" y="13" width="2.5" height="8" rx=".6" fill="#150458"/><rect x="7" y="10" width="2.5" height="2" rx=".6" fill="#FFCA00"/><rect x="11" y="6" width="2.5" height="12" rx=".6" fill="#150458"/><rect x="15" y="3" width="2.5" height="8" rx=".6" fill="#150458"/><rect x="15" y="15" width="2.5" height="6" rx=".6" fill="#150458"/><rect x="15" y="12" width="2.5" height="2" rx=".6" fill="#E70488"/>'
  },
  {
    id: 'jupyter',
    name: 'Jupyter',
    category: 'AI & Data Science',
    svgContent:
      '<path fill="#F37626" d="M12 4.5c4.7 0 8.5 1.8 8.5 4 0-3-3.8-5.2-8.5-5.2S3.5 5.5 3.5 8.5c0-2.2 3.8-4 8.5-4Zm0 15c-4.7 0-8.5-1.8-8.5-4 0 3 3.8 5.2 8.5 5.2s8.5-2.2 8.5-5.2c0 2.2-3.8 4-8.5 4Z"/><circle cx="18.2" cy="4.8" r="1.4" fill="#9E9E9E"/><circle cx="5.8" cy="19.2" r="1.4" fill="#9E9E9E"/><circle cx="19" cy="17.5" r="1" fill="#616161"/>'
  },

  // Design & Creativity
  {
    id: 'figma',
    name: 'Figma',
    category: 'Design & Creativity',
    svgContent:
      '<path fill="#0ACF83" d="M8.5 21a3 3 0 0 0 3-3v-3h-3a3 3 0 0 0 0 6Z"/><path fill="#A259FF" d="M5.5 12a3 3 0 0 1 3-3h3v6h-3a3 3 0 0 1-3-3Z"/><path fill="#F24E1E" d="M5.5 6a3 3 0 0 1 3-3h3v6h-3a3 3 0 0 1-3-3Z"/><path fill="#FF7262" d="M11.5 3h3a3 3 0 0 1 0 6h-3V3Z"/><path fill="#1ABCFE" d="M17.5 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>'
  },
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    category: 'Design & Creativity',
    svgContent:
      '<rect width="20" height="20" x="2" y="2" rx="4" fill="#001E36"/><path fill="#31A8FF" d="M6.8 16V8h3c1.8 0 2.9 1 2.9 2.6 0 1.7-1.2 2.7-3 2.7H8.4V16H6.8Zm1.6-4h1.3c1 0 1.5-.5 1.5-1.4 0-.8-.5-1.3-1.5-1.3H8.4V12Zm6.9 4.1c-1 0-1.9-.3-2.4-.7l.5-1.2c.5.4 1.2.6 1.9.6.7 0 1-.2.1 0-.7-.1-.9-.3-1.4-.6-1-.4-1.6-1-1.6-1.9 0-1.1.9-1.9 2.3-1.9.8 0 1.6.2 2.1.6l-.5 1.1c-.4-.3-1-.5-1.5-.5-.6 0-.9.2-.9.5 0 .4.3.5 1.1.8 1 .4 1.6.9 1.6 1.9 0 1.2-.9 1.8-2.3 1.8Z"/>'
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    category: 'Design & Creativity',
    svgContent:
      '<rect width="20" height="20" x="2" y="2" rx="4" fill="#330000"/><path fill="#FF9A00" d="M11.6 16h-1.7l-.6-2H6.7l-.6 2H4.5L7.1 8h1.9l2.6 8Zm-4.5-3.3h1.9L8 9.6l-.9 3.1Zm6.4 3.3v-5.7h1.6V16h-1.6Zm.8-6.6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"/>'
  },
  {
    id: 'canva',
    name: 'Canva',
    category: 'Design & Creativity',
    svgContent:
      '<circle cx="12" cy="12" r="10" fill="#00C4CC"/><path fill="#fff" d="M14.7 14.3c-.7 1-1.7 1.6-2.9 1.6-2.1 0-3.5-1.6-3.5-3.9 0-2.5 1.7-4.4 3.8-4.4 1.2 0 2 .6 2.4 1.4l-1.3.7c-.3-.5-.7-.8-1.2-.8-1.2 0-2.1 1.2-2.1 3 0 1.5.7 2.5 1.9 2.5.7 0 1.3-.4 1.8-1.1l1.1 1Z"/>'
  },
  {
    id: 'blender',
    name: 'Blender',
    category: 'Design & Creativity',
    svgContent:
      '<path fill="#EA7600" d="M13.5 4.2a1 1 0 0 0-1.3 1.5l2.2 1.8H6a1 1 0 0 0 0 2h4.2l-5.7 4.4a1 1 0 1 0 1.2 1.6l3.3-2.6a5.5 5.5 0 1 0 9.6-4.7l-5.1-4Z"/><circle cx="14" cy="14" r="2.7" fill="#fff"/><circle cx="14" cy="14" r="1.5" fill="#265787"/>'
  },

  // Tools & Platforms
  {
    id: 'github',
    name: 'GitHub',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#181717" d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.7.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2Z"/>'
  },
  {
    id: 'git',
    name: 'Git',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#F05032" d="M21.4 11.1 12.9 2.6a1.3 1.3 0 0 0-1.8 0L9.3 4.4l2.2 2.2a1.5 1.5 0 0 1 1.9 1.9l2.1 2.1a1.5 1.5 0 1 1-.9.9l-2-2v5.2a1.5 1.5 0 1 1-1.2 0V9.4a1.5 1.5 0 0 1-.8-2L8.4 5.2l-5.8 5.9a1.3 1.3 0 0 0 0 1.8l8.5 8.5a1.3 1.3 0 0 0 1.8 0l8.5-8.5a1.3 1.3 0 0 0 0-1.8Z"/>'
  },
  {
    id: 'docker',
    name: 'Docker',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#2496ED" d="M13 8.5h2.2v2H13v-2Zm-3 0h2.2v2H10v-2Zm-3 0h2.2v2H7v-2Zm3-2.6h2.2v2H10v-2Zm3 0h2.2v2H13v-2Zm7.9 4.2c-.5-.3-1.6-.4-2.5-.2-.2-1-.8-1.9-1.8-2.4l-.4-.2-.2.4c-.4.7-.5 1.7-.1 2.6-.4.2-1 .4-1.8.4H3.2l-.1.5c-.2 1.8.2 3.7 1.2 5.1 1.2 1.6 3.1 2.4 5.7 2.4 5.4 0 9.4-2.5 11.3-7 .8 0 2.4 0 3.2-1.5l.1-.3-.4-.4c-.5-.3-1.6-.5-2.3-.4Z"/>'
  },
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#FFA000" d="m4.8 17.8 2.4-14.6a.6.6 0 0 1 1.1-.2l2.6 4.9-6.1 9.9Z"/><path fill="#F57C00" d="M19.2 17.8 17 5.5a.6.6 0 0 0-1-.3L4.8 17.8l6.7 3.7a1 1 0 0 0 1 0l6.7-3.7Z"/><path fill="#FFCA28" d="m14.2 8.7-3.3-5.9-6.1 15 9.4-9.1Z"/>'
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#47A248" d="M12.3 2.3c-.1-.2-.3-.2-.4 0-.4.7-4.5 5.2-4.5 10.1 0 3.8 2.3 6.3 4.1 7.2.2.1.4.3.4.6l.1 1.8h.6l.1-1.8c0-.3.2-.5.4-.6 1.8-.9 4.1-3.4 4.1-7.2 0-4.9-4.1-9.4-4.9-10.1Z"/><path fill="#B8C4C2" d="M12.2 19.6V5.5l-.2-.4c-.2 1.4-.1 12.8.2 14.5Z"/>'
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#4169E1" d="M16.8 4.4c-1.5-.9-3.5-.8-4.8-.1-1.3-.7-3.3-.8-4.8.1C5 5.7 4.3 8.8 5.2 11.7c.7 2.2 2.2 3.8 3.6 4.2.5.1.8.5.8 1v1.7c0 .8.6 1.4 1.4 1.4h2c.8 0 1.4-.6 1.4-1.4v-1.7c0-.5.3-.9.8-1 1.4-.4 2.9-2 3.6-4.2.9-2.9.2-6-2-7.3Z"/><circle cx="9.6" cy="9.5" r=".9" fill="#fff"/><circle cx="14.4" cy="9.5" r=".9" fill="#fff"/>'
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Tools & Platforms',
    svgContent: '<path fill="#111827" d="M12 3.5 22 20.5H2L12 3.5Z"/>'
  },
  {
    id: 'aws',
    name: 'AWS',
    category: 'Tools & Platforms',
    svgContent:
      '<path fill="#232F3E" d="M6.8 13.8H5.5l-.4-1.3H3.4L3 13.8H1.8l1.9-5.8h1.3l1.8 5.8Zm-2.1-2.3-.5-1.9-.6 1.9h1.1Zm4.1 2.3L7.5 8h1.3l.7 3.7L10.4 8h1.2l.9 3.7.7-3.7h1.2l-1.3 5.8h-1.2l-.9-3.6-.9 3.6H8.8Zm8.7.1c-.8 0-1.6-.2-2.1-.6l.4-1c.5.3 1.1.5 1.7.5.6 0 1-.2 1-.6 0-.3-.2-.5-.9-.7l-.5-.2c-1-.3-1.5-.8-1.5-1.7 0-1 .8-1.7 2-1.7.7 0 1.4.2 1.8.5l-.4 1c-.4-.2-.9-.4-1.4-.4-.5 0-.8.2-.8.5 0 .3.2.5.9.7l.5.2c1 .3 1.6.8 1.6 1.7 0 1.1-.8 1.8-2.3 1.8Z"/><path fill="#FF9900" d="M20.2 16.9c-2.3 1.7-5.6 2.6-8.4 2.6-4 0-7.6-1.5-10.3-3.9-.2-.2 0-.5.2-.3 2.9 1.7 6.5 2.7 10.2 2.7 2.5 0 5.3-.5 7.9-1.6.4-.2.7.2.4.5Zm1-1.1c-.3-.4-1.9-.2-2.6-.1-.2 0-.2-.2 0-.3 1.3-.9 3.4-.6 3.6-.3.2.3-.1 2.4-1.3 3.4-.2.2-.4.1-.3-.1.3-.7.9-2.2.6-2.6Z"/>'
  }
];

const GENERIC_SKILL_SVG =
  '<path fill="#6757E8" d="M12 2a4 4 0 0 1 4 4v1h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4Zm0 2a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2Zm-3 7v2h6v-2H9Z"/>';

function normalizeSkillName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Merges platform database skills with the curated marquee skills without duplicates.
 */
export function buildMarqueeSkills(dynamicSkills: DynamicPlatformSkill[] = []): MarqueeSkill[] {
  const seen = new Set(CURATED_MARQUEE_SKILLS.map((s) => normalizeSkillName(s.name)));
  const extras: MarqueeSkill[] = [];

  for (const raw of dynamicSkills) {
    const cleanName = raw?.name?.trim();
    if (!cleanName) continue;
    const key = normalizeSkillName(cleanName);
    if (!key || seen.has(key)) continue;

    seen.add(key);
    extras.push({
      id: raw.slug || raw.id || `platform-${key}`,
      name: cleanName,
      category: 'Platform Skills',
      svgContent: GENERIC_SKILL_SVG
    });
  }

  return [...CURATED_MARQUEE_SKILLS, ...extras];
}
