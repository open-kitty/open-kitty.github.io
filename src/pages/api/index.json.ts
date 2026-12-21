import { agentIndexRoute } from '@open-kitty/doc-toolkit/routes';

// links.mcp: the index names the published doc-kitty-mcp server and its launch
// command for this site (`_links.mcp`). Opt-in; llms.txt opts in separately.
export const GET = agentIndexRoute({ title: 'Open Kitty', links: { mcp: true } });
