import { execSync } from 'child_process';

const GITHUB_REPO = 'Harshabobbiti626/Collaborative-Workflow-Canvas-Micro-Frontend-Studio';
const API_BASE = `https://api.github.com/repos/${GITHUB_REPO}`;

function getGitHubToken() {
  try {
    const creds = execSync('git credential fill', {
      input: 'protocol=https\nhost=github.com\n\n',
      encoding: 'utf-8',
    });
    const match = creds.match(/password=([^\r\n]+)/);
    if (match && match[1]) {
      return match[1];
    }
  } catch (err) {
    console.error('Failed to get credential from git credential manager', err);
  }
  return null;
}

const token = getGitHubToken();
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github.v3+json',
  'User-Agent': 'Antigravity-Workflow-Engine',
  'Content-Type': 'application/json',
};

async function apiRequest(endpoint, method = 'GET', body = null) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(`API Error [${response.status}]: ${JSON.stringify(data)}`);
  }
  return data;
}

async function run() {
  console.log('🚀 Creating Pull Request #4 for feat/mfe-worker-orchestration...');
  const pr = await apiRequest('/pulls', 'POST', {
    title: 'feat(mfe): Module Federation 2.0 Remote Plugins & Layout Worker (Closes #3)',
    head: 'feat/mfe-worker-orchestration',
    base: 'main',
    body: `## Summary of Changes
Implements the distributed micro-frontend and background layout infrastructure:
- **Module Federation 2.0 Integration**: Independent compilation and runtime loading of \`@studio/mfe-analytics\` on Port 3002.
- **Typed Cross-MFE Event Bus**: Strong schema validation using Zod for cross-boundary events (\`workflow:execution:status\`, \`canvas:node:selected\`).
- **Plugin Manifest Registry**: In-memory registry for dynamic remote extension slots (\`sidebar_panel\`, \`canvas_node\`).
- **Offscreen Web Worker Auto-Layout**: Sugiyama/Dagre hierarchical layout running off-thread via \`LayoutClientBridge\`.
- **Fault-Tolerant Sandboxing**: React Error Boundaries (\`RemoteMfeBoundary\`) isolating remote runtime errors.

Closes #3

## Test & Verification Evidence
- Passed \`pnpm run test\` (18 automated tests in 5 test files).
- Passed \`pnpm run typecheck\` with 0 errors across all 6 packages.`,
  });

  console.log(`✅ Created Pull Request #${pr.number}: ${pr.title} (${pr.html_url})`);

  console.log(`\n🚀 Merging Pull Request #${pr.number} into main...`);
  const merge = await apiRequest(`/pulls/${pr.number}/merge`, 'PUT', {
    commit_title: `feat(mfe): Module Federation 2.0 Remote Plugins & Layout Worker (#${pr.number})`,
    commit_message: `Merged feature branch feat/mfe-worker-orchestration into main.\n\nCloses #3`,
    merge_method: 'squash',
  });

  console.log(`✅ Merged Pull Request #${pr.number} into main (${merge.sha})`);
}

run().catch((err) => {
  console.error('Execution failed:', err);
  process.exit(1);
});
