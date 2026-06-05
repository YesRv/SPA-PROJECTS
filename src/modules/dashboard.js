import { authService } from '../services/auth.js';
import { projectsAPI } from '../services/api.js';
import { navigate } from '../utils/router.js';
import { getStatusBadge, showToast, formatDate } from '../utils/helpers.js';

export async function renderDashboard(container) {
  const user = authService.getCurrentUser();


  container.innerHTML = `
    <div class="container page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Cargando información...</p>
        </div>
      </div>
    </div>
  `;

  try {
    let projects;






    if (authService.isManager()) {
      projects = await projectsAPI.getAll();
    } else {
      projects = await projectsAPI.getByUser(user.id);
    }







    const total     = projects.length;
    const active    = projects.filter(p => p.status === 'In Progress').length;
    const completed = projects.filter(p => p.status === 'Completed').length;
    const pending   = projects.filter(p => p.status === 'Pending').length;


    if (authService.isManager()) {
      renderManagerDashboard(container, user, projects, { total, active, completed, pending });
    } else {
      renderCollaboratorDashboard(container, user, projects, { total, active, completed, pending });
    }

  } catch (error) {
    showToast('Error al cargar el dashboard', 'error');
    container.innerHTML = `
      <div class="container page">
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <p class="empty-state-title">Error de conexión</p>
          <p>Verifica que json-server esté corriendo en el puerto 3001</p>
          <p style="font-family: monospace; font-size: 0.8rem; color: var(--accent); margin-top: 0.5rem;">
            npm run server
          </p>
        </div>
      </div>
    `;
  }
}

function renderManagerDashboard(container, user, projects, stats) {

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  container.innerHTML = `
    <div class="container page">
      <!-- Header del dashboard -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Bienvenido, ${user.name.split(' ')[0]} 👋</h1>
          <p class="page-subtitle">Panel de administración · Manager</p>
        </div>
        <button class="btn btn-primary" id="go-projects-btn">
          Ver todos los proyectos →
        </button>
      </div>

      <!-- Tarjetas de estadísticas -->
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Total Proyectos</span>
          <span class="stat-value accent">${stats.total}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">En Progreso</span>
          <span class="stat-value blue">${stats.active}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Completados</span>
          <span class="stat-value green">${stats.completed}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Pendientes</span>
          <span class="stat-value">${stats.pending}</span>
        </div>
      </div>

      <!-- Tabla de proyectos recientes -->
      <div class="table-container">
        <div class="table-toolbar">
          <strong style="font-family: var(--font-display); font-size: 0.9rem;">
            Proyectos Recientes
          </strong>
        </div>

        ${recentProjects.length === 0 ? `
          <div class="empty-state">
            <div class="empty-state-icon">📂</div>
            <p class="empty-state-title">No hay proyectos aún</p>
            <p>Crea el primer proyecto desde la sección de proyectos.</p>
          </div>
        ` : `
          <table>
            <thead>
              <tr>
                <th>Proyecto</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Creado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${recentProjects.map(project => `
                <tr>
                  <td>
                    <div class="project-name">${project.name}</div>
                    <div class="project-desc">${project.description?.substring(0, 60)}...</div>
                  </td>
                  <td style="color: var(--text-secondary);">${project.responsible || '—'}</td>
                  <td>${getStatusBadge(project.status)}</td>
                  <td style="color: var(--text-muted); font-size: 0.8rem;">${formatDate(project.createdAt)}</td>
                  <td>
                    <button class="btn btn-ghost btn-sm view-detail-btn" data-id="${project.id}">
                      Ver →
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;






  container.querySelector('#go-projects-btn')?.addEventListener('click', () => {
    navigate('/projects');
  });




  container.querySelectorAll('.view-detail-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigate(`/project/${btn.dataset.id}`);
    });
  });
}

function renderCollaboratorDashboard(container, user, projects, stats) {
  container.innerHTML = `
    <div class="container page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Hola, ${user.name.split(' ')[0]} 👋</h1>
          <p class="page-subtitle">Tus proyectos asignados · Collaborator</p>
        </div>
      </div>

      <!-- Stats del collaborator -->
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Mis Proyectos</span>
          <span class="stat-value accent">${stats.total}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">En Progreso</span>
          <span class="stat-value blue">${stats.active}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Completados</span>
          <span class="stat-value green">${stats.completed}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Pendientes</span>
          <span class="stat-value">${stats.pending}</span>
        </div>
      </div>

      <!-- Cards de proyectos (layout de cards para el collaborator) -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem;">
        ${projects.length === 0 ? `
          <div class="empty-state" style="grid-column: 1/-1;">
            <div class="empty-state-icon">📭</div>
            <p class="empty-state-title">Sin proyectos asignados</p>
            <p>Contacta a tu manager para que te asigne proyectos.</p>
          </div>
        ` : projects.map(project => `
          <div class="card" style="cursor: pointer;" onclick="window.location.hash='/project/${project.id}'">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <h3 style="font-family: var(--font-display); font-size: 1rem; font-weight: 700;">
                ${project.name}
              </h3>
              ${getStatusBadge(project.status)}
            </div>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem; line-height: 1.5;">
              ${project.description}
            </p>
            <div style="font-size: 0.78rem; color: var(--text-muted);">
              Creado el ${formatDate(project.createdAt)}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
