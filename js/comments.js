/* ═══════════════════════════════════════════════════════════════
   Comment System — localStorage-backed per-screen comments
   ═══════════════════════════════════════════════════════════════ */

const AppComments = {
  STORAGE_KEY: 'jn-comments',
  AUTHOR_KEY: 'jn-comment-author',
  _currentTarget: null,

  getAll() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
  },

  getForTarget(targetId) {
    const all = this.getAll();
    return all[targetId] || [];
  },

  add(targetId, author, text) {
    const all = this.getAll();
    if (!all[targetId]) all[targetId] = [];
    all[targetId].push({
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
      author,
      text,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    localStorage.setItem(this.AUTHOR_KEY, author);
  },

  remove(targetId, commentId) {
    const all = this.getAll();
    if (all[targetId]) {
      all[targetId] = all[targetId].filter(c => c.id !== commentId);
      if (all[targetId].length === 0) delete all[targetId];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    }
  },

  getAuthor() {
    return localStorage.getItem(this.AUTHOR_KEY) || '';
  },

  getCount(targetId) {
    return this.getForTarget(targetId).length;
  },

  renderThread(targetId, container) {
    const comments = this.getForTarget(targetId);
    if (comments.length === 0) {
      container.innerHTML = '<p class="text-caption" style="padding:8px 0;">No comments yet.</p>';
      return;
    }
    container.innerHTML = comments.map(c => `
      <div class="comment-item" data-id="${c.id}">
        <div>
          <span class="comment-author">${this._esc(c.author)}</span>
          <span class="comment-time">${this._timeAgo(c.timestamp)}</span>
        </div>
        <div class="comment-text">${this._esc(c.text)}</div>
        <div class="comment-actions">
          <button class="comment-action-btn" onclick="AppComments.remove('${targetId}','${c.id}'); AppComments.refreshUI('${targetId}');">Delete</button>
        </div>
      </div>
    `).join('');
  },

  refreshUI(targetId) {
    // Re-render the thread
    const thread = document.querySelector(`[data-comment-thread="${targetId}"]`);
    if (thread) this.renderThread(targetId, thread);
    // Update count badge
    const badge = document.querySelector(`[data-comment-count="${targetId}"]`);
    if (badge) {
      const count = this.getCount(targetId);
      badge.textContent = count || '';
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
  },

  _esc(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  _timeAgo(ts) {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }
};

// Global functions for modal
function openCommentModal(targetId) {
  AppComments._currentTarget = targetId;
  const modal = document.getElementById('commentModal');
  modal.classList.add('show');
  document.getElementById('commentAuthor').value = AppComments.getAuthor();
  document.getElementById('commentText').value = '';
  document.getElementById('commentText').focus();
}

function closeCommentModal() {
  document.getElementById('commentModal').classList.remove('show');
  AppComments._currentTarget = null;
}

function submitComment() {
  const author = document.getElementById('commentAuthor').value.trim();
  const text = document.getElementById('commentText').value.trim();
  if (!author || !text) return;
  AppComments.add(AppComments._currentTarget, author, text);
  AppComments.refreshUI(AppComments._currentTarget);
  closeCommentModal();
}

// Init comment threads on page
function initCommentThreads() {
  document.querySelectorAll('[data-comment-thread]').forEach(el => {
    const targetId = el.dataset.commentThread;
    AppComments.renderThread(targetId, el);
  });
  document.querySelectorAll('[data-comment-count]').forEach(el => {
    const targetId = el.dataset.commentCount;
    const count = AppComments.getCount(targetId);
    el.textContent = count || '';
    el.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}

document.addEventListener('DOMContentLoaded', initCommentThreads);

window.AppComments = AppComments;
