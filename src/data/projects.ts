// The /projects page is rendered from these lists.
// Add a project by adding an entry; `url` is optional for ones that aren't live.
export interface Project {
  /** Icon from public/, used instead of the favicon fetched for `url`. */
  icon?: string;
  name: string;
  url?: string;
  /** Extra links shown beside the main one, for projects with more than one site. */
  also?: string[];
  summary: string;
  kind: string;
}

export const building: Project[] = [
  {
    icon: '/project-icons/pollen.png',
    name: 'Pollen',
    url: 'https://www.pollen.chat/',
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
    also: ['https://dukemcp.com/'],
    summary:
      'Lets AI assistants search classes, check seats and build schedules at UNC and Duke.',
    kind: 'MCP servers',
  },
  {
    icon: '/project-icons/twine.png',
    name: 'Twine',
    summary: 'A contacts app for remembering the people you meet.',
    kind: 'App · in progress',
  },
];

export const earlier: Project[] = [
  {
    icon: '/project-icons/sift.svg',
    name: 'Sift',
    summary: 'A way to swipe through your tabs.',
    kind: 'Experiment',
  },
];
