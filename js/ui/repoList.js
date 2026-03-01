import { getState, setState, getVisibleRepos, toggleSelected } from '../state.js';
import { relativeTime, formatSize } from '../utils.js';

const COLUMNS = [
  { key: null, label: '' },
  { key: 'full_name', label: 'Repository' },
  { key: 'language', label: 'Language' },
  { key: 'stargazers_count', label: 'Stars' },
  { key: 'pushed_at', label: 'Last pushed' },
  { key: 'created_at', label: 'Created' },
  { key: 'size', label: 'Size' },
];

let expandedRepo = null;
let onExpandCallback = null;

export function setOnExpand(fn) {
  onExpandCallback = fn;
}

export function renderRepoList(container) {
  const state = getState();

  if (state.loading) {
    container.innerHTML = `<div class="loading"><div class="spinner"></div><p>Loading repositories...</p></div>`;
    return;
  }

  if (state.error) {
    container.innerHTML = `<div class="error-msg">${state.error}</div>`;
    return;
  }

  const repos = getVisibleRepos();
  if (repos.length === 0) {
    container.innerHTML = `<p class="muted" style="text-align:center;padding:2rem;">No repositories found.</p>`;
    return;
  }

  const table = document.createElement('table');
  table.className = 'repo-table';

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  for (const col of COLUMNS) {
    const th = document.createElement('th');
    if (!col.key) {
      headerRow.appendChild(th);
      continue;
    }
    const isActive = state.sort.key === col.key;
    if (isActive) th.classList.add('active');
    const arrow = isActive ? (state.sort.dir === 'asc' ? ' \u25B2' : ' \u25BC') : '';
    th.textContent = col.label + arrow;
    th.addEventListener('click', () => {
      const newDir = isActive && state.sort.dir === 'desc' ? 'asc' : 'desc';
      setState({ sort: { key: col.key, dir: newDir } });
    });
    headerRow.appendChild(th);
  }
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  tbody.id = 'repo-tbody';
  table.appendChild(tbody);

  for (const repo of repos) {
    const isSelected = state.selected.has(repo.full_name);
    const isExpanded = expandedRepo === repo.full_name;

    const tr = document.createElement('tr');
    tr.className = 'repo-row';
    if (isSelected) tr.style.background = 'rgba(88,166,255,0.08)';

    let badges = '';
    if (repo.private) badges += '<span class="badge badge-private">private</span>';
    if (repo.fork) badges += '<span class="badge badge-fork">fork</span>';
    if (repo.archived) badges += '<span class="badge badge-archived">archived</span>';

    tr.innerHTML = `
      <td><input type="checkbox" class="repo-check" data-name="${repo.full_name}" ${isSelected ? 'checked' : ''} /></td>
      <td class="repo-name">
        <a href="${repo.html_url}" target="_blank" onclick="event.stopPropagation()">${repo.full_name}</a>
        ${badges}
      </td>
      <td class="muted">${repo.language || '—'}</td>
      <td class="muted">${repo.stargazers_count}</td>
      <td class="muted">${relativeTime(repo.pushed_at)}</td>
      <td class="muted">${relativeTime(repo.created_at)}</td>
      <td class="muted">${formatSize(repo.size)}</td>
    `;

    tr.addEventListener('click', (e) => {
      if (e.target.type === 'checkbox' || e.target.tagName === 'A') return;
      expandedRepo = expandedRepo === repo.full_name ? null : repo.full_name;
      renderRepoList(container);
      if (expandedRepo && onExpandCallback) onExpandCallback(repo);
    });

    tr.querySelector('.repo-check').addEventListener('change', (e) => {
      e.stopPropagation();
      toggleSelected(repo.full_name);
    });

    tbody.appendChild(tr);

    if (isExpanded) {
      const detailTr = document.createElement('tr');
      detailTr.className = 'repo-detail-row';
      detailTr.innerHTML = `<td colspan="7"><div class="repo-detail" id="detail-${repo.name}"><div class="loading"><div class="spinner"></div></div></div></td>`;
      tbody.appendChild(detailTr);
    }
  }

  container.innerHTML = '';
  container.appendChild(table);
}

export function getDetailContainer(repoName) {
  return document.getElementById(`detail-${repoName}`);
}
