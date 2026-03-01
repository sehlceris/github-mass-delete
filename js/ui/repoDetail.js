import { getState } from '../state.js';
import { fetchRepoReadmeHtml, fetchRepoTree } from '../api.js';
import { formatSize } from '../utils.js';

const cache = new Map();

export async function renderRepoDetail(container, repo) {
  const { token } = getState();
  const [owner, name] = repo.full_name.split('/');
  const cacheKey = repo.full_name;

  let data = cache.get(cacheKey);
  if (!data) {
    const [readme, tree] = await Promise.all([
      fetchRepoReadmeHtml(token, owner, name),
      fetchRepoTree(token, owner, name),
    ]);
    data = { readme, tree };
    cache.set(cacheKey, data);
  }

  let activeTab = 'readme';

  function render() {
    container.innerHTML = `
      <div class="detail-tabs">
        <button class="detail-tab ${activeTab === 'readme' ? 'active' : ''}" data-tab="readme">README</button>
        <button class="detail-tab ${activeTab === 'files' ? 'active' : ''}" data-tab="files">Files</button>
        <button class="detail-tab ${activeTab === 'info' ? 'active' : ''}" data-tab="info">Info</button>
      </div>
      <div class="detail-content" id="detail-tab-content"></div>
    `;

    const content = container.querySelector('#detail-tab-content');

    if (activeTab === 'readme') {
      if (data.readme) {
        content.innerHTML = `<div class="readme-content">${data.readme}</div>`;
      } else {
        content.innerHTML = `<p class="muted">No README found.</p>`;
      }
    } else if (activeTab === 'files') {
      if (data.tree.length === 0) {
        content.innerHTML = `<p class="muted">Empty repository.</p>`;
      } else {
        content.innerHTML = `<div class="folder-tree">${data.tree.map(item => `
          <div class="tree-item">
            <span class="tree-icon">${item.type === 'dir' ? '📁' : '📄'}</span>
            <span class="tree-name ${item.type === 'dir' ? 'dir' : ''}">${item.name}</span>
            ${item.type === 'file' ? `<span class="muted" style="margin-left:auto;font-size:0.75rem;">${formatSize(item.size / 1024)}</span>` : ''}
          </div>
        `).join('')}</div>`;
      }
    } else if (activeTab === 'info') {
      content.innerHTML = `
        <div style="display:grid;grid-template-columns:auto 1fr;gap:0.25rem 1rem;font-size:0.85rem;">
          <span class="muted">Description:</span><span>${repo.description || '—'}</span>
          <span class="muted">Default branch:</span><span>${repo.default_branch}</span>
          <span class="muted">License:</span><span>${repo.license?.name || '—'}</span>
          <span class="muted">Open issues:</span><span>${repo.open_issues_count}</span>
          <span class="muted">Forks:</span><span>${repo.forks_count}</span>
          <span class="muted">Watchers:</span><span>${repo.watchers_count}</span>
          <span class="muted">Topics:</span><span>${repo.topics?.join(', ') || '—'}</span>
          <span class="muted">Homepage:</span><span>${repo.homepage ? `<a href="${repo.homepage}" target="_blank" style="color:var(--accent)">${repo.homepage}</a>` : '—'}</span>
        </div>
      `;
    }

    container.querySelectorAll('.detail-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });
  }

  render();
}
