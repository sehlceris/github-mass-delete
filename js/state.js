const listeners = new Set();

const state = {
  token: localStorage.getItem('gh_token') || '',
  repos: [],
  selected: new Set(),
  sort: { key: 'pushed_at', dir: 'desc' },
  filter: 'all', // all | public | private
  loading: false,
  error: null,
};

export function getState() {
  return state;
}

export function setState(partial) {
  Object.assign(state, partial);
  notify();
}

export function toggleSelected(fullName) {
  if (state.selected.has(fullName)) {
    state.selected.delete(fullName);
  } else {
    state.selected.add(fullName);
  }
  notify();
}

export function selectAll(repoList) {
  for (const r of repoList) state.selected.add(r.full_name);
  notify();
}

export function deselectAll() {
  state.selected.clear();
  notify();
}

export function removeRepos(fullNames) {
  state.repos = state.repos.filter(r => !fullNames.includes(r.full_name));
  for (const n of fullNames) state.selected.delete(n);
  notify();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  for (const fn of listeners) fn(state);
}

export function getVisibleRepos() {
  let list = state.repos;
  if (state.filter === 'public') list = list.filter(r => !r.private);
  if (state.filter === 'private') list = list.filter(r => r.private);

  const { key, dir } = state.sort;
  list = [...list].sort((a, b) => {
    let va = a[key], vb = b[key];
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va < vb) return dir === 'asc' ? -1 : 1;
    if (va > vb) return dir === 'asc' ? 1 : -1;
    return 0;
  });

  return list;
}
