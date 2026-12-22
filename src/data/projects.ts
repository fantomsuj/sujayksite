// The /projects page is rendered from these lists.
// Add a project by adding an entry; `url` is optional for ones that aren't live.
export interface Project {
  name: string;
  url?: string;
  /** Extra links shown beside the main one. Without a label, the site's address is shown. */
  also?: { url: string; label?: string }[];
  summary: string;
  kind: string;
}

export const building: Project[] = [
  {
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
    name: 'Twine',
    url: 'https://twine-landing-mu.vercel.app/',
    also: [{ label: 'TestFlight', url: 'https://testflight.apple.com/join/PcKdswWt' }],
    summary: 'A contacts app for remembering the people you meet.',
    kind: 'iPhone app · beta',
  },
];

export const earlier: Project[] = [
  {
    name: 'Sift',
    url: 'https://sift-navy.vercel.app/',
    summary: 'A way to swipe through your tabs.',
    kind: 'Experiment',
  },
];
