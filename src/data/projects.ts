// The /projects page is rendered from these lists.
// Add a project by adding an entry; `url` is optional for ones that aren't live.
export interface Project {
  /** Icon from public/, used instead of the favicon fetched for `url`. */
  icon?: string;
  name: string;
  url?: string;
  /** Extra links shown beside the main one. Without a label, the site's address is shown. */
  also?: { url: string; label?: string }[];
  summary: string;
  kind: string;
  /** Optional photo from public/, shown above the summary. */
  photo?: { src: string; alt: string; width: number; height: number };
}

export const building: Project[] = [
  {
    icon: '/project-icons/pollen.png',
    name: 'Pollen',
    url: 'https://www.pollen.chat/',
    also: [
      {
        label: 'Chrome Web Store',
        url: 'https://chromewebstore.google.com/detail/pollen/ganeaccgokbnlbcmalfegjhidiphpfhf',
      },
    ],
    summary:
      'Saves your Claude, ChatGPT and Gemini chats on your computer so you can search and reuse them.',
    kind: 'Chrome extension',
  },
  {
    name: 'Iris',
    url: 'https://thinkwithiris.com/',
    summary:
      'A reading desk for highlighting, taking notes and connecting ideas.',
    kind: 'Web app',
  },
  {
    name: 'Perch',
    url: 'https://www.pinapage.com/',
    summary:
      'Keeps a Notion page pinned above your other windows.',
    kind: 'Mac app',
  },
  {
    name: 'UNC & Duke Course MCPs',
    url: 'https://uncmcp.app/',
    also: [{ url: 'https://dukemcp.com/' }],
    summary:
      'Lets AI assistants search classes, check seats and build schedules at UNC and Duke.',
    kind: 'MCP servers',
  },
  {
    icon: '/project-icons/twine.png',
    name: 'Twine',
    url: 'https://twine-landing-mu.vercel.app/',
    also: [{ label: 'TestFlight', url: 'https://testflight.apple.com/join/PcKdswWt' }],
    summary: 'A contacts app for remembering the people you meet.',
    kind: 'iPhone app · beta',
  },
];

export const work: Project[] = [
  {
    name: 'Bedrock Robotics',
    url: 'https://bedrockrobotics.com/',
    summary:
      'Spent seven months at a startup making construction equipment autonomous. I worked on permitting for site prep and built internal tooling for our fleet operations, deployment and maintenance.',
    kind: 'January to August 2026',
    photo: {
      src: '/bedrock.jpg',
      alt: 'An excavator loading a dump truck on a dusty job site',
      width: 1008,
      height: 468,
    },
  },
];

export const earlier: Project[] = [
  {
    icon: '/project-icons/sift.svg',
    name: 'Sift',
    url: 'https://sift-navy.vercel.app/',
    summary: 'A way to swipe through your tabs.',
    kind: 'Experiment',
  },
];
