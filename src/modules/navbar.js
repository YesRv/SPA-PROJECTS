import { authService } from '../services/auth.js';
import { navigate } from '../utils/router.js';
import { getInitials } from '../utils/helpers.js';

let currentTheme = localStorage.getItem('theme') || 'dark';

export function renderNavbar(show) {

  const existing = document.getElementById('main-navbar');

  if (!show) {

    if (existing) existing.remove();
    return;
  }

  const user = authService.getCurrentUser();
  if (!user) return;


  const navHTML = `
    <nav class="navbar" id="main-navbar">
      <a class="navbar-brand" href="#" onclick="return false;">
        Project<span>Hub</span>
      </a>

      <div class="navbar-actions">
        <!-- Solo el manager ve el enlace a proyectos -->
        ${user.role === 'manager' ? `
          <button class="btn btn-ghost btn-sm" id="nav-projects-btn">
            Proyectos
          </button>
        ` : ''}

        <!-- Botón de ir al dashboard -->
        <button class="btn btn-ghost btn-sm" id="nav-dashboard-btn">
          Dashboard
        </button>

        <!-- Toggle Dark/Light Mode -->
        <button class="theme-toggle" id="theme-toggle-btn" title="Cambiar tema">
          ${currentTheme === 'dark' ? '☀️' : '🌙'}
        </button>

        <!-- Info del usuario logueado -->
        <div class="nav-user-info">
          <div class="nav-user-avatar">${getInitials(user.name)}</div>
          <span class="nav-user-name">${user.name}</span>
          <span class="nav-role-badge ${user.role}">${user.role}</span>
        </div>

        <!-- Botón de logout -->
        <button class="btn btn-secondary btn-sm" id="logout-btn">
          Salir
        </button>
      </div>
    </nav>
  `;

  if (existing) {

    existing.outerHTML = navHTML;
  } else {

    document.body.insertAdjacentHTML('afterbegin', navHTML);
  }


  document.documentElement.setAttribute('data-theme', currentTheme);






  document.getElementById('nav-dashboard-btn')?.addEventListener('click', () => {
    navigate('/dashboard');
  });


  document.getElementById('nav-projects-btn')?.addEventListener('click', () => {
    navigate('/projects');
  });


  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {

    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);

    document.getElementById('theme-toggle-btn').textContent =
      currentTheme === 'dark' ? '☀️' : '🌙';
  });


  document.getElementById('logout-btn')?.addEventListener('click', () => {
    authService.logout();
    navigate('/login');
  });
}
