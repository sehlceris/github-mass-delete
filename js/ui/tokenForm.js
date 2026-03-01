import { getState, setState } from '../state.js';

export function renderTokenForm(container, onSubmit) {
  const state = getState();
  const hasToken = !!state.token;

  if (hasToken) {
    container.innerHTML = `
      <div class="auth-form" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2rem;">
        <span class="muted" style="font-size:0.85rem;">Authenticated with token ending in ...${state.token.slice(-4)}</span>
        <button class="btn-link" id="logout-btn">Logout</button>
      </div>
    `;
    container.querySelector('#logout-btn').addEventListener('click', () => {
      localStorage.removeItem('gh_token');
      setState({ token: '', repos: [], error: null });
    });
    return;
  }

  container.innerHTML = `
    <form class="auth-form" id="token-form">
      <label for="token-input">GitHub Personal Access Token</label>
      <p class="hint">Needs <strong>repo</strong> and <strong>delete_repo</strong> scopes.
        <a href="https://github.com/settings/tokens/new?scopes=repo,delete_repo&description=mass-delete" target="_blank" style="color:var(--accent)">Create one</a>
      </p>
      <div class="input-row">
        <input type="password" id="token-input" placeholder="ghp_..." autocomplete="off" />
        <button type="submit" class="btn-primary">Connect</button>
      </div>
      <label class="persist-row">
        <input type="checkbox" id="persist-token" checked />
        Save token in localStorage
      </label>
    </form>
  `;

  container.querySelector('#token-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const token = container.querySelector('#token-input').value.trim();
    if (!token) return;
    const persist = container.querySelector('#persist-token').checked;
    if (persist) localStorage.setItem('gh_token', token);
    setState({ token, error: null });
    onSubmit(token);
  });
}
