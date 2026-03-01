import { getState, setState, subscribe } from './state.js';
import { fetchAllRepos } from './api.js';
import { renderTokenForm } from './ui/tokenForm.js';
import { renderToolbar } from './ui/toolbar.js';
import { renderRepoList, setOnExpand, getDetailContainer } from './ui/repoList.js';
import { renderRepoDetail } from './ui/repoDetail.js';
import { showDeleteModal } from './ui/modal.js';

const authSection = document.getElementById('auth-section');
const toolbarSection = document.getElementById('toolbar-section');
const repoListSection = document.getElementById('repo-list-section');

setOnExpand(async (repo) => {
  const container = getDetailContainer(repo.name);
  if (container) await renderRepoDetail(container, repo);
});

function renderAll() {
  const state = getState();
  renderTokenForm(authSection, loadRepos);

  if (state.token && (state.repos.length > 0 || state.loading || state.error)) {
    toolbarSection.classList.remove('hidden');
    repoListSection.classList.remove('hidden');
    renderToolbar(toolbarSection, handleDelete);
    renderRepoList(repoListSection);
  } else {
    toolbarSection.classList.add('hidden');
    repoListSection.classList.add('hidden');
  }
}

async function loadRepos(token) {
  token = token || getState().token;
  if (!token) return;
  setState({ loading: true, error: null, repos: [] });
  try {
    const repos = await fetchAllRepos(token);
    setState({ repos, loading: false });
  } catch (err) {
    setState({ error: err.message, loading: false });
  }
}

function handleDelete(repoNames) {
  showDeleteModal(repoNames);
}

subscribe(renderAll);
renderAll();

// Auto-load if token already stored
if (getState().token) loadRepos();
