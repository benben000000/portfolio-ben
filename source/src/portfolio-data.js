// ============================================================================
// portfolio data & links (edit your content here, then run npm run build)
// ============================================================================
const PORTFOLIO = {
  socials: [
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/_benzymes/', display: '@_benzymes', tile: 0 },
    { id: 'github', name: 'GitHub', url: 'https://github.com/benben000000', display: 'github.com/benben000000', tile: 1 },
    { id: 'gmail', name: 'Gmail', url: 'mailto:bmgarcia0121@gmail.com', display: 'bmgarcia0121@gmail.com', tile: 2 },
    { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/benzymes/', display: 'linkedin.com/in/benzymes', tile: 3 },
  ],
  heroLore: {
    title: 'HERO LORE // ABOUT ME',
    paragraphs: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
      'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.'
    ],
    stats: [
      { label: 'CLASS', value: 'ABYSSAL ARCHITECT' },
      { label: 'REALM', value: 'FULL-STACK & 3D WEB' },
      { label: 'LVL', value: '99' }
    ]
  },
  projects: [
    {
      id: 'proj-1',
      code: '01',
      title: 'PROJECT 01 // ABYSSAL ENGINE',
      subtitle: 'REAL-TIME PROCEDURAL GRAPHICS',
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus nec iaculis mauris. Curabitur vel turpis ac nunc cursus tincidunt vitae eget nisl.',
      metrics: [{ label: 'PERFORMANCE', pct: 96 }, { label: 'SYSTEM LOAD', pct: 84 }],
      tags: ['WebGPU', 'WGSL', 'Procedural'],
      liveUrl: '#',
      repoUrl: 'https://github.com/benben000000'
    },
    {
      id: 'proj-2',
      code: '02',
      title: 'PROJECT 02 // NEURAL REEF',
      subtitle: 'INTERACTIVE DATA TELEMETRY',
      description: 'Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Donec sed odio dui. Maecenas faucibus mollis interdum.',
      metrics: [{ label: 'PERFORMANCE', pct: 92 }, { label: 'SYSTEM LOAD', pct: 76 }],
      tags: ['TypeScript', 'WebGL', 'Streaming'],
      liveUrl: '#',
      repoUrl: 'https://github.com/benben000000'
    },
    {
      id: 'proj-3',
      code: '03',
      title: 'PROJECT 03 // BIO-TELEMETRY',
      subtitle: 'SPATIAL SIMULATION LAB',
      description: 'Cras mattis consectetur purus sit amet fermentum. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.',
      metrics: [{ label: 'PERFORMANCE', pct: 89 }, { label: 'SYSTEM LOAD', pct: 68 }],
      tags: ['React', 'Node.js', 'Canvas'],
      liveUrl: '#',
      repoUrl: 'https://github.com/benben000000'
    },
    {
      id: 'proj-4',
      code: '04',
      title: 'PROJECT 04 // CHRONO ARCHIVE',
      subtitle: 'DISTRIBUTED CLOUD WORKSPACE',
      description: 'Nullam quis risus eget urna mollis ornare vel eu leo. Aenean lacinia bibendum nulla sed consectetur. Praesent commodo cursus magna.',
      metrics: [{ label: 'PERFORMANCE', pct: 94 }, { label: 'SYSTEM LOAD', pct: 79 }],
      tags: ['Full-Stack', 'PostgreSQL', 'API'],
      liveUrl: '#',
      repoUrl: 'https://github.com/benben000000'
    }
  ],
  contact: {
    title: 'CONTACT / HIRE ME',
    email: 'bmgarcia0121@gmail.com',
    // Paste your deployed Google Apps Script Web App URL from google-sheets-webhook.gs here:
    webhookUrl: 'https://script.google.com/macros/s/AKfycbzEP72pb0d1QgjZzmO31go1kGiewaP2JZh69hDd_Wg2T9qC7MdDvQQLvgcAb73tyHsx/exec'
  }
};
