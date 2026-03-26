/* ═══════════════════════════════════════════════════════════════
   Approval System — localStorage-backed per-screen approvals
   ═══════════════════════════════════════════════════════════════ */

const AppApprovals = {
  STORAGE_KEY: 'jn-approvals',
  TOTAL_SCREENS: 29,

  ALL_SCREENS: [
    'jobseeker-auth', 'employer-auth', 'forgot-password', 'otp-verification', 'reset-password',
    'jobs-home', 'browse-jobs', 'job-detail', 'apply-job', 'applied-jobs', 'saved-jobs', 'application-status', 'write-assessment', 'jobseeker-profile-tab',
    'employer-dashboard', 'post-job', 'job-postings', 'view-candidates', 'candidate-detail',
    'assessments', 'create-assessment', 'assessment-candidates', 'assessment-review',
    'employer-profile', 'contact-support',
    'complete-profile', 'complete-profile-steps',
    'privacy-policy', 'terms-conditions',
  ],

  getAll() {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
  },

  getStatus(screenId) {
    const all = this.getAll();
    return all[screenId] || { status: 'pending', reviewer: '', timestamp: null };
  },

  setStatus(screenId, status, reviewer) {
    const all = this.getAll();
    all[screenId] = {
      status,
      reviewer: reviewer || '',
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    this.updateSidebarProgress();
  },

  getSummary() {
    const all = this.getAll();
    let approved = 0, needsChanges = 0, pending = 0;
    for (const sid of this.ALL_SCREENS) {
      const s = all[sid]?.status || 'pending';
      if (s === 'approved') approved++;
      else if (s === 'needs-changes') needsChanges++;
      else pending++;
    }
    return { approved, needsChanges, pending, total: this.ALL_SCREENS.length };
  },

  updateSidebarProgress() {
    const s = this.getSummary();
    const fill = document.querySelector('.progress-fill');
    const text = document.querySelector('.progress-text');
    if (fill) fill.style.width = `${(s.approved / s.total * 100)}%`;
    if (text) text.textContent = `${s.approved} / ${s.total} Approved`;
  },

  renderBadge(screenId) {
    const { status } = this.getStatus(screenId);
    const labels = { pending: 'Pending', approved: 'Approved', 'needs-changes': 'Needs Changes' };
    const icons = { pending: 'schedule', approved: 'check_circle', 'needs-changes': 'edit' };
    return `
      <div class="relative" style="display:inline-block;">
        <button class="approval-badge ${status}" onclick="toggleApprovalMenu('${screenId}', this)">
          <span class="material-symbols-rounded" style="font-size:14px;">${icons[status]}</span>
          ${labels[status]}
        </button>
        <div class="approval-menu" id="menu-${screenId}">
          <button class="approval-option" onclick="setApproval('${screenId}','approved')">
            <span class="material-symbols-rounded" style="color:#16a34a;">check_circle</span> Approved
          </button>
          <button class="approval-option" onclick="setApproval('${screenId}','needs-changes')">
            <span class="material-symbols-rounded" style="color:#d97706;">edit</span> Needs Changes
          </button>
          <button class="approval-option" onclick="setApproval('${screenId}','pending')">
            <span class="material-symbols-rounded" style="color:#6b7280;">schedule</span> Pending
          </button>
        </div>
      </div>
    `;
  }
};

function toggleApprovalMenu(screenId, btn) {
  // Close all other menus
  document.querySelectorAll('.approval-menu.show').forEach(m => m.classList.remove('show'));
  const menu = document.getElementById(`menu-${screenId}`);
  menu.classList.toggle('show');

  // Position menu below button
  const rect = btn.getBoundingClientRect();
  menu.style.top = (rect.height + 4) + 'px';
  menu.style.left = '0';

  // Close on outside click
  const close = (e) => {
    if (!menu.contains(e.target) && e.target !== btn) {
      menu.classList.remove('show');
      document.removeEventListener('click', close);
    }
  };
  setTimeout(() => document.addEventListener('click', close), 0);
}

function setApproval(screenId, status) {
  const reviewer = AppComments.getAuthor() || 'Reviewer';
  AppApprovals.setStatus(screenId, status, reviewer);
  // Re-render badge
  const container = document.querySelector(`[data-approval="${screenId}"]`);
  if (container) container.innerHTML = AppApprovals.renderBadge(screenId);
  // Close menu
  document.querySelectorAll('.approval-menu.show').forEach(m => m.classList.remove('show'));
  // Update dashboard if on that page
  if (typeof renderDashboardStats === 'function') renderDashboardStats();
}

function initApprovals() {
  document.querySelectorAll('[data-approval]').forEach(el => {
    const screenId = el.dataset.approval;
    el.innerHTML = AppApprovals.renderBadge(screenId);
  });
}

document.addEventListener('DOMContentLoaded', initApprovals);

window.AppApprovals = AppApprovals;
