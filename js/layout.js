/* ═══════════════════════════════════════════════════════════════
   Shared Layout — Injects sidebar into every page
   ═══════════════════════════════════════════════════════════════ */

const NAV_ITEMS = [
  { id: 'index', icon: 'dashboard', label: 'Dashboard', href: 'index.html' },
  { group: 'Design System' },
  { id: 'colors', icon: 'palette', label: 'Colors', href: 'colors.html' },
  { id: 'typography', icon: 'text_fields', label: 'Typography', href: 'typography.html' },
  { id: 'spacing', icon: 'space_bar', label: 'Spacing & Radius', href: 'spacing.html' },
  { id: 'elevation', icon: 'layers', label: 'Elevation', href: 'elevation.html' },
  { group: 'Components' },
  { id: 'buttons', icon: 'smart_button', label: 'Buttons', href: 'buttons.html' },
  { id: 'inputs', icon: 'edit', label: 'Input Fields', href: 'inputs.html' },
  { id: 'cards', icon: 'crop_portrait', label: 'Cards & Job Card', href: 'cards.html' },
  { id: 'chips', icon: 'label', label: 'Chips', href: 'chips.html' },
  { id: 'nav-bars', icon: 'menu', label: 'Navigation', href: 'nav-bars.html' },
  { id: 'dialogs', icon: 'web_asset', label: 'Dialogs & Sheets', href: 'dialogs.html' },
  { id: 'toasts', icon: 'notifications', label: 'Toasts', href: 'toasts.html' },
  { group: 'Screens' },
  { id: 'screens-auth', icon: 'lock', label: 'Auth (5)', href: 'screens-auth.html' },
  { id: 'screens-jobseeker', icon: 'person_search', label: 'Jobseeker (9)', href: 'screens-jobseeker.html' },
  { id: 'screens-employer', icon: 'business', label: 'Employer (11)', href: 'screens-employer.html' },
  { id: 'screens-profile', icon: 'person', label: 'Profile (2)', href: 'screens-profile.html' },
  { id: 'screens-policy', icon: 'policy', label: 'Policy (3)', href: 'screens-policy.html' },
  { group: 'Flows' },
  { id: 'flows', icon: 'account_tree', label: 'Navigation Flows', href: 'flows.html' },
];

function getCurrentPage() {
  const path = window.location.pathname;
  const file = path.split('/').pop() || 'index.html';
  return file.replace('.html', '');
}

function injectSidebar() {
  const current = getCurrentPage();
  let navHTML = '';

  for (const item of NAV_ITEMS) {
    if (item.group) {
      navHTML += `<div class="nav-group"><div class="nav-group-title">${item.group}</div>`;
      continue;
    }
    const active = item.id === current ? ' active' : '';
    navHTML += `<a href="${item.href}" class="nav-item${active}">
      <span class="material-symbols-rounded">${item.icon}</span>${item.label}
    </a>`;
  }
  // Close any open nav-groups
  navHTML = navHTML.replace(/<div class="nav-group"><div class="nav-group-title">/g,
    '</div><div class="nav-group"><div class="nav-group-title">');
  // Remove leading </div>
  if (navHTML.startsWith('</div>')) navHTML = navHTML.substring(6);
  navHTML += '</div>';

  const approvals = window.AppApprovals ? window.AppApprovals.getSummary() : { approved: 0, total: 29 };
  const pct = approvals.total > 0 ? (approvals.approved / approvals.total * 100) : 0;

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.id = 'sidebar';
  sidebar.innerHTML = `
    <div class="sidebar-header">
      <h1 class="sidebar-logo">JobsNext</h1>
      <span class="sidebar-subtitle">Design Review</span>
    </div>
    <div class="approval-progress">
      <div class="progress-bar"><div class="progress-fill" style="width: ${pct}%"></div></div>
      <span class="progress-text">${approvals.approved} / ${approvals.total} Approved</span>
    </div>
    <nav class="sidebar-nav">${navHTML}</nav>
    <div class="sidebar-footer">
      <button class="btn-export" onclick="exportAll()">
        <span class="material-symbols-rounded">download</span>Export JSON
      </button>
    </div>
  `;

  const toggle = document.createElement('button');
  toggle.className = 'sidebar-toggle';
  toggle.onclick = () => sidebar.classList.toggle('open');
  toggle.innerHTML = '<span class="material-symbols-rounded">menu</span>';

  document.body.prepend(sidebar);
  document.body.prepend(toggle);

  // Wrap existing body content in main
  const existingContent = document.getElementById('page-content');
  if (existingContent) {
    const main = document.createElement('main');
    main.className = 'main-content';
    existingContent.parentNode.insertBefore(main, existingContent);
    main.appendChild(existingContent);
  }
}

function exportAll() {
  const data = {
    exportDate: new Date().toISOString(),
    comments: JSON.parse(localStorage.getItem('jn-comments') || '{}'),
    approvals: JSON.parse(localStorage.getItem('jn-approvals') || '{}'),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jobsnext-design-review-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function showCopiedToast(text) {
  let toast = document.querySelector('.copied-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'copied-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = `Copied: ${text}`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1500);
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => showCopiedToast(text));
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  injectSidebar();
  if (window.AppApprovals) window.AppApprovals.updateSidebarProgress();
});
