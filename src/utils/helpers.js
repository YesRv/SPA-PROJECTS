export function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');


  const icons = {
    success: '✓',
    error: '✕',
    info: 'i',
  };


  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">${icons[type] || 'i'}</div>
    <span>${message}</span>
  `;

  container.appendChild(toast);


  setTimeout(() => {
    toast.classList.add('removing');

    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

export function showLoader() {
  document.getElementById('loader').classList.remove('hidden');
}

export function hideLoader() {
  document.getElementById('loader').classList.add('hidden');
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getStatusBadge(status) {


  const classMap = {
    'In Progress': 'in-progress',
    'Pending':     'pending',
    'Completed':   'completed',
  };

  const cssClass = classMap[status] || 'pending';

  return `<span class="status-badge ${cssClass}">${status}</span>`;
}

export function getInitials(name) {
  if (!name) return '??';
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
}

export function confirmDialog(message, title = '¿Estás seguro?') {
  return new Promise((resolve) => {

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" style="max-width: 400px;">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">${message}</p>
        <div class="form-actions">
          <button class="btn btn-secondary" id="confirm-cancel">Cancelar</button>
          <button class="btn btn-danger" id="confirm-ok">Eliminar</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);


    overlay.querySelector('#confirm-ok').addEventListener('click', () => {
      overlay.remove();
      resolve(true);
    });


    overlay.querySelector('#confirm-cancel').addEventListener('click', () => {
      overlay.remove();
      resolve(false);
    });


    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        resolve(false);
      }
    });
  });
}

export function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
