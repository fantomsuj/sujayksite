// The /projects page is rendered from these lists.
// Add a project by adding an entry; `url` is optional for ones that aren't live.
export interface Project {
  name: string;
  url?: string;
  /** Extra links shown beside the main one, for projects with more than one site. */
  also?: string[];
  summary: string;
  kind: string;
}

export const building: Project[] = [
  {
    name: 'Pollen',
    url: 'https://www.pollen.chat/',
    summary:
      'Keeps every Claude, ChatGPT and Gemini chat on your own computer, so you can search them, mark them up and reuse the prompts that worked.',
    kind: 'Chrome extension',
  },
  {
    name: 'Iris',
    url: 'https://thinkwithiris.com/',
    summary:
      'A desk for reading and thinking: highlight what matters, write notes beside it, and connect ideas over time.',
    kind: 'Web app',
  },
  {
    name: 'Perch',
    url: 'https://www.pinapage.com/',
    summary:
      'Pins your most important Notion page above everything else, so it stays in sight while you work.',
    kind: 'Mac app',
  },
  {
    name: 'UNC & Duke Course MCPs',
    url: 'https://uncmcp.app/',
    also: ['https://dukemcp.com/'],
    summary:
      'Plug-ins that let ChatGPT, Claude, Gemini or Grok search classes, check seats and prerequisites, and build a schedule at UNC and Duke.',
    kind: 'MCP servers',
  },
  {
    name: 'Twine',
    summary: 'A contacts app for remembering the people you meet and staying connected with them.',
    kind: 'App · in progress',
  },
];

export const earlier: Project[] = [
  {
    name: 'Browser Knowledge Graph',
    summary: 'Turning messy browser history into a personal knowledge graph that surfaces patterns in what you read.',
    kind: 'Experiment',
  },
  {
    name: 'European Mid-Term Housing',
    summary: 'Exploring medium-term rentals for people spending a few months in a European city.',
    kind: 'Startup idea',
  },
];
