import { getState, removeRepos } from '../state.js';
import { deleteRepos } from '../api.js';

const overlay = () => document.getElementById('modal-overlay');

export function showDeleteModal(repoNames, onDone) {
  const el = overlay();
  el.classList.remove('hidden');
  el.className = 'modal-overlay';

  let deleting = false;

  function render() {
    el.innerHTML = `
      <div class="modal">
        <div class="modal-header">Delete ${repoNames.length} repositor${repoNames.length === 1 ? 'y' : 'ies'}</div>
        <div class="modal-body">
          <p style="font-size:0.85rem;">The following repositories will be <strong>permanently deleted</strong>:</p>
          <ul class="repo-delete-list">
            ${repoNames.map(n => `<li>${n}</li>`).join('')}
          </ul>
          <div class="confirm-input-group">
            <label>Type <strong>DELETE</strong> to confirm</label>
            <input type="text" id="confirm-input" autocomplete="off" placeholder="DELETE" />
          </div>
          <div id="progress-area"></div>
        </div>
        <div class="modal-footer">
          <button id="cancel-btn" ${deleting ? 'disabled' : ''}>Cancel</button>
          <button class="btn-danger" id="confirm-btn" disabled>Delete</button>
        </div>
      </div>
    `;

    const confirmInput = el.querySelector('#confirm-input');
    const confirmBtn = el.querySelector('#confirm-btn');
    const cancelBtn = el.querySelector('#cancel-btn');

    confirmInput.addEventListener('input', () => {
      confirmBtn.disabled = confirmInput.value !== 'DELETE';
    });

    cancelBtn.addEventListener('click', () => {
      el.classList.add('hidden');
      el.innerHTML = '';
    });

    confirmBtn.addEventListener('click', async () => {
      deleting = true;
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      confirmInput.disabled = true;

      const progressArea = el.querySelector('#progress-area');
      progressArea.innerHTML = `
        <div class="progress-container">
          <div class="progress-bar"><div class="progress-fill" id="prog-fill" style="width:0%"></div></div>
          <p class="progress-text" id="prog-text">0 / ${repoNames.length}</p>
          <div class="progress-log" id="prog-log"></div>
        </div>
      `;

      const fill = el.querySelector('#prog-fill');
      const text = el.querySelector('#prog-text');
      const log = el.querySelector('#prog-log');

      const { token } = getState();
      const results = await deleteRepos(token, repoNames, (done, total, result) => {
        const pct = Math.round((done / total) * 100);
        fill.style.width = pct + '%';
        text.textContent = `${done} / ${total}`;
        const cls = result.ok ? 'log-ok' : 'log-err';
        const msg = result.ok ? `✓ ${result.name}` : `✗ ${result.name}: ${result.error}`;
        log.innerHTML += `<div class="${cls}">${msg}</div>`;
        log.scrollTop = log.scrollHeight;
      });

      const deleted = results.filter(r => r.ok).map(r => r.name);
      removeRepos(deleted);

      const footer = el.querySelector('.modal-footer');
      footer.innerHTML = `<button class="btn-primary" id="done-btn">Done</button>`;
      el.querySelector('#done-btn').addEventListener('click', () => {
        el.classList.add('hidden');
        el.innerHTML = '';
        onDone?.();
      });
    });

    confirmInput.focus();
  }

  render();
}
