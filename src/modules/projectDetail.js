import { authService } from '../services/auth.js';
import { projectsAPI, usersAPI } from '../services/api.js';
import { navigate } from '../utils/router.js';
import {
  getStatusBadge, showToast, showLoader, hideLoader,
  formatDate, confirmDialog
} from '../utils/helpers.js';

export async function renderProjectDetail(container, params) {
  const user = authService.getCurrentUser();
  const projectId = params.id;


  container.innerHTML = `
    <div class="container page">
      <p style="color: var(--text-muted);">Cargando proyecto...</p>
    </div>
  `;

  try {
    showLoader();


    const project = await projectsAPI.getById(projectId);






    if (authService.isCollaborator() && project.assignedTo !== user.id) {
      showToast('No tienes acceso a este proyecto', 'error');
      navigate('/dashboard');
      return;
    }


    const allUsers = await usersAPI.getAll();
    const responsible = allUsers.find(u => u.id === project.assignedTo);


    const isManager = authService.isManager();

    const canChangeStatus = authService.isCollaborator() && project.assignedTo === user.id;

    container.innerHTML = `
      <div class="container page">
        <!-- Botón volver -->
        <button class="btn btn-ghost btn-sm" id="back-btn" style="margin-bottom: 1.5rem;">
          ← Volver
        </button>

        <div class="page-header">
          <div>
            <h1 class="page-title">${project.name}</h1>
            <p class="page-subtitle">ID: #${project.id} · Creado el ${formatDate(project.createdAt)}</p>
          </div>

          <!-- Acciones según rol -->
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            ${isManager ? `
              <button class="btn btn-secondary" id="edit-btn">✏️ Editar</button>
              <button class="btn btn-danger" id="delete-btn">🗑 Eliminar</button>
            ` : ''}

            ${canChangeStatus ? `
              <!-- Collaborator: selector de estado -->
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <label style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 600;">
                  Actualizar estado:
                </label>
                <select class="filter-select" id="status-updater">
                  <option value="Pending"     ${project.status === 'Pending'     ? 'selected' : ''}>Pendiente</option>
                  <option value="In Progress" ${project.status === 'In Progress' ? 'selected' : ''}>En Progreso</option>
                  <option value="Completed"   ${project.status === 'Completed'   ? 'selected' : ''}>Completado</option>
                </select>
                <button class="btn btn-primary btn-sm" id="save-status-btn">Guardar</button>
              </div>
            ` : ''}
          </div>
        </div>

        <!-- Contenido del proyecto -->
        <div class="detail-grid">
          <!-- Columna principal -->
          <div class="card">
            <h2 style="font-family: var(--font-display); font-size: 1rem; font-weight: 700;
              margin-bottom: 1.5rem; color: var(--text-muted); text-transform: uppercase;
              letter-spacing: 0.08em; font-size: 0.75rem;">
              Información del Proyecto
            </h2>

            <div class="detail-field">
              <div class="detail-field-label">Descripción</div>
              <div class="detail-field-value" style="line-height: 1.7;">
                ${project.description}
              </div>
            </div>

            <div class="detail-field">
              <div class="detail-field-label">Estado Actual</div>
              <div class="detail-field-value" id="current-status-badge">
                ${getStatusBadge(project.status)}
              </div>
            </div>

            <div class="detail-field">
              <div class="detail-field-label">Fecha de Creación</div>
              <div class="detail-field-value">${formatDate(project.createdAt)}</div>
            </div>
          </div>

          <!-- Columna lateral -->
          <div>
            <div class="card" style="margin-bottom: 1rem;">
              <h2 style="font-family: var(--font-display); font-size: 0.75rem; font-weight: 700;
                margin-bottom: 1.25rem; color: var(--text-muted); text-transform: uppercase;
                letter-spacing: 0.08em;">
                Responsable
              </h2>

              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div style="width: 42px; height: 42px; border-radius: 50%;
                  background: var(--accent-dim); border: 2px solid var(--border-accent);
                  display: flex; align-items: center; justify-content: center;
                  font-family: var(--font-display); font-weight: 700; font-size: 0.85rem;
                  color: var(--accent);">
                  ${responsible?.name?.split(' ').map(w=>w[0]).join('').toUpperCase() || '??'}
                </div>
                <div>
                  <div style="font-weight: 600; font-size: 0.9rem;">${responsible?.name || 'Sin asignar'}</div>
                  <div style="font-size: 0.78rem; color: var(--text-muted);">${responsible?.email || ''}</div>
                </div>
              </div>
            </div>

            ${isManager ? `
              <div class="card" style="background: var(--accent-dim); border-color: var(--border-accent);">
                <p style="font-size: 0.78rem; color: var(--accent); font-weight: 600;
                  text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.5rem;">
                  Permisos de Manager
                </p>
                <p style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.6;">
                  Puedes editar todos los campos, cambiar el responsable, y eliminar el proyecto.
                </p>
              </div>
            ` : `
              <div class="card" style="background: var(--status-progress-bg); border-color: rgba(59,158,255,0.3);">
                <p style="font-size: 0.78rem; color: var(--status-progress); font-weight: 600;
                  text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.5rem;">
                  Tu Rol: Collaborator
                </p>
                <p style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.6;">
                  Puedes actualizar el estado de este proyecto.
                </p>
              </div>
            `}
          </div>
        </div>
      </div>
    `;






    container.querySelector('#back-btn').addEventListener('click', () => {
      navigate(isManager ? '/projects' : '/dashboard');
    });


    if (isManager) {

      container.querySelector('#edit-btn')?.addEventListener('click', () => {
        openEditModal(container, project, allUsers);
      });


      container.querySelector('#delete-btn')?.addEventListener('click', async () => {
        const confirmed = await confirmDialog(
          `¿Eliminar "${project.name}"? Esta acción no se puede deshacer.`
        );
        if (!confirmed) return;

        try {
          showLoader();
          await projectsAPI.delete(projectId);
          showToast('Proyecto eliminado', 'success');
          navigate('/projects');
        } catch {
          showToast('Error al eliminar', 'error');
        } finally {
          hideLoader();
        }
      });
    }


    if (canChangeStatus) {
      container.querySelector('#save-status-btn')?.addEventListener('click', async () => {
        const newStatus = container.querySelector('#status-updater').value;

        if (newStatus === project.status) {
          showToast('El estado ya es ese', 'info');
          return;
        }

        try {
          showLoader();



          await projectsAPI.patch(projectId, { status: newStatus });


          container.querySelector('#current-status-badge').innerHTML = getStatusBadge(newStatus);
          project.status = newStatus;

          showToast('Estado actualizado correctamente', 'success');
        } catch {
          showToast('Error al actualizar el estado', 'error');
        } finally {
          hideLoader();
        }
      });
    }

  } catch (error) {
    showToast('Error cargando el proyecto', 'error');
    container.innerHTML = `
      <div class="container page">
        <button class="btn btn-ghost btn-sm" onclick="history.back()">← Volver</button>
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <p class="empty-state-title">Proyecto no encontrado</p>
        </div>
      </div>
    `;
  } finally {
    hideLoader();
  }
}

function openEditModal(container, project, allUsers) {
  const collaborators = allUsers.filter(u => u.role === 'collaborator');
  const userOptions = collaborators.map(u =>
    `<option value="${u.id}" ${project.assignedTo == u.id ? 'selected' : ''}>${u.name}</option>`
  ).join('');

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Editar Proyecto</h3>
        <button class="modal-close" id="modal-close-btn">✕</button>
      </div>
      <form id="edit-form" novalidate>
        <div class="form-group">
          <label class="form-label">Nombre *</label>
          <input type="text" id="edit-name" class="form-control" value="${project.name}" />
        </div>
        <div class="form-group">
          <label class="form-label">Descripción *</label>
          <textarea id="edit-desc" class="form-control">${project.description}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Estado</label>
          <select id="edit-status" class="form-control">
            <option value="Pending"     ${project.status === 'Pending'     ? 'selected' : ''}>Pendiente</option>
            <option value="In Progress" ${project.status === 'In Progress' ? 'selected' : ''}>En Progreso</option>
            <option value="Completed"   ${project.status === 'Completed'   ? 'selected' : ''}>Completado</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Responsable</label>
          <select id="edit-assigned" class="form-control">
            ${userOptions}
          </select>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="modal-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn-primary">Guardar Cambios</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => overlay.remove();
  overlay.querySelector('#modal-close-btn').addEventListener('click', close);
  overlay.querySelector('#modal-cancel-btn').addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  overlay.querySelector('#edit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const assignedUser = allUsers.find(u => u.id == overlay.querySelector('#edit-assigned').value);

    const updated = {
      ...project,
      name:        overlay.querySelector('#edit-name').value.trim(),
      description: overlay.querySelector('#edit-desc').value.trim(),
      status:      overlay.querySelector('#edit-status').value,
      assignedTo:  parseInt(overlay.querySelector('#edit-assigned').value),
      responsible: assignedUser?.name || '',
    };

    try {
      showLoader();
      await projectsAPI.update(project.id, updated);
      showToast('Proyecto actualizado', 'success');
      close();

      renderProjectDetail(container, { id: project.id });
    } catch {
      showToast('Error al guardar', 'error');
    } finally {
      hideLoader();
    }
  });
}
