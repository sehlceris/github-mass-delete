import { getState, setState, selectAll, deselectAll, getVisibleRepos } from '../state.js';

export function renderToolbar(container, onDelete) {
  const state = getState();
  const visible = getVisibleRepos();
  const selCount = state.selected.size;

  container.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-left">
        <button class="btn-sm" id="select-all-btn">Select all (${visible.length})</button>
        <button class="btn-sm" id="deselect-btn" ${selCount === 0 ? 'disabled' : ''}>Deselect</button>
        <button class="btn-sm btn-danger" id="delete-btn" ${selCount === 0 ? 'disabled' : ''}>
          Delete ${selCount} selected
        </button>
        <span class="repo-count">${state.repos.length} repos total</span>
      </div>
      <div class="toolbar-right">
        <select id="filter-select">
          <option value="all" ${state.filter === 'all' ? 'selected' : ''}>All</option>
          <option value="public" ${state.filter === 'public' ? 'selected' : ''}>Public</option>
          <option value="private" ${state.filter === 'private' ? 'selected' : ''}>Private</option>
        </select>
        <select id="sort-select">
          <option value="pushed_at" ${state.sort.key === 'pushed_at' ? 'selected' : ''}>Last pushed</option>
          <option value="created_at" ${state.sort.key === 'created_at' ? 'selected' : ''}>Created</option>
          <option value="full_name" ${state.sort.key === 'full_name' ? 'selected' : ''}>Name</option>
          <option value="size" ${state.sort.key === 'size' ? 'selected' : ''}>Size</option>
          <option value="stargazers_count" ${state.sort.key === 'stargazers_count' ? 'selected' : ''}>Stars</option>
        </select>
        <button class="btn-sm" id="sort-dir-btn">${state.sort.dir === 'asc' ? '↑' : '↓'}</button>
      </div>
    </div>
  `;

  container.querySelector('#select-all-btn').addEventListener('click', () => selectAll(visible));
  container.querySelector('#deselect-btn').addEventListener('click', () => deselectAll());
  container.querySelector('#delete-btn').addEventListener('click', () => {
    if (selCount > 0) onDelete([...state.selected]);
  });

  container.querySelector('#filter-select').addEventListener('change', (e) => {
    setState({ filter: e.target.value });
  });

  container.querySelector('#sort-select').addEventListener('change', (e) => {
    setState({ sort: { ...state.sort, key: e.target.value } });
  });

  container.querySelector('#sort-dir-btn').addEventListener('click', () => {
    setState({ sort: { ...state.sort, dir: state.sort.dir === 'asc' ? 'desc' : 'asc' } });
  });
}
