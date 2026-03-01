const API = 'https://api.github.com';

async function request(token, path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `token ${token}`,
      Accept: 'application/vnd.github.v3+json',
      ...options.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `GitHub API ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function fetchAllRepos(token) {
  const repos = [];
  let page = 1;
  while (true) {
    const batch = await request(token, `/user/repos?per_page=100&page=${page}&affiliation=owner&sort=pushed`);
    repos.push(...batch);
    if (batch.length < 100) break;
    page++;
  }
  return repos;
}

export async function fetchRepoReadme(token, owner, repo) {
  try {
    const data = await request(token, `/repos/${owner}/${repo}/readme`, {
      headers: { Accept: 'application/vnd.github.v3.html' },
    });
    // When Accept is html, response is text not json
    return data;
  } catch {
    // Fallback: fetch raw and return as text
    try {
      const data = await request(token, `/repos/${owner}/${repo}/readme`);
      return atob(data.content);
    } catch {
      return null;
    }
  }
}

export async function fetchRepoReadmeHtml(token, owner, repo) {
  const res = await fetch(`${API}/repos/${owner}/${repo}/readme`, {
    headers: {
      Authorization: `token ${token}`,
      Accept: 'application/vnd.github.v3.html',
    },
  });
  if (!res.ok) return null;
  return res.text();
}

export async function fetchRepoTree(token, owner, repo) {
  try {
    const data = await request(token, `/repos/${owner}/${repo}/contents/`);
    return data.map(item => ({
      name: item.name,
      type: item.type, // 'file' or 'dir'
      size: item.size,
    })).sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  } catch {
    return [];
  }
}

export async function deleteRepo(token, owner, repo) {
  await request(token, `/repos/${owner}/${repo}`, { method: 'DELETE' });
}

export async function deleteRepos(token, repos, onProgress) {
  const results = [];
  for (let i = 0; i < repos.length; i++) {
    const [owner, repo] = repos[i].split('/');
    try {
      await deleteRepo(token, owner, repo);
      results.push({ name: repos[i], ok: true });
    } catch (err) {
      results.push({ name: repos[i], ok: false, error: err.message });
    }
    onProgress?.(i + 1, repos.length, results[results.length - 1]);
  }
  return results;
}
