import { authService } from '../services/auth.js';
import { projectsAPI, usersAPI } from '../services/api.js';
import { navigate } from '../utils/router.js';
import {
  getStatusBadge, showToast, showLoader, hideLoader,
  confirmDialog, formatDate, debounce
} from '../utils/helpers.js';

let allProjects   = [];
let filteredProjects = [];
let allUsers      = [];
let currentPage   = 1;
const PAGE_SIZE   = 5;

export async function renderProjects(container) {
  const user = authService.getCurrentUser();



  if (!authService.isManager()) {
    navigate('/dashboard');
    return;
  }


  container.innerHTML = `
    <div class="container page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Proyectos</h1>
          <p class="page-subtitle" id="projects-subtitle">Cargando...</p>
        </div>
        <button class="btn btn-primary" id="create-project-btn">
          + Nuevo Proyecto
        </button>
      </div>

      <!-- Tabla con toolbar de búsqueda/filtro -->
      <div class="table-container">
        <div class="table-toolbar">
          <!-- Buscador -->
          <div class="search-wrapper">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              class="search-input"
              id="search-input"
              placeholder="Buscar por nombre..."
            />
          </div>

          <!-- Filtro por estado -->
          <select class="filter-select" id="status-filter">
            <option value="">Todos los estados</option>
            <option value="In Progress">En Progreso</option>
            <option value="Pending">Pendiente</option>
            <option value="Completed">Completado</option>
          </select>
        </div>

        <!-- La tabla se genera dinámicamente -->
        <div id="projects-table-body"></div>

        <!-- Paginación -->
        <div id="pagination-container"></div>
      </div>
    </div>
  `;

  try {
    showLoader();



    [allProjects, allUsers] = await Promise.all([
      projectsAPI.getAll(),
      usersAPI.getAll(),
    ]);

    filteredProjects = [...allProjects];


    container.querySelector('#projects-subtitle').textContent =
      `${allProjects.length} proyecto${allProjects.length !== 1 ? 's' : ''} en total`;


    renderTable(container);


    setupFilters(container);


    container.querySelector('#create-project-btn').addEventListener('click', () => {
      openProjectModal(container, null);
    });

  } catch (error) {
    showToast('Error cargando proyectos. ¿Está corriendo json-server?', 'error');
  } finally {
    hideLoader();
  }
}

function renderTable(container) {
  const tableBody = container.querySelector('#projects-table-body');


  const start = (currentPage - 1) * PAGE_SIZE;
  const end   = start + PAGE_SIZE;
  const pageProjects = filteredProjects.slice(start, end);

  if (filteredProjects.length === 0) {
    tableBody.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p class="empty-state-title">No se encontraron proyectos</p>
        <p>Intenta con otros filtros o crea un nuevo proyecto.</p>
      </div>
    `;
    container.querySelector('#pagination-container').innerHTML = '';
    return;
  }


  tableBody.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Proyecto</th>
          <th>Responsable</th>
          <th>Estado</th>
          <th>Fecha</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${pageProjects.map(project => `
          <tr>
            <td>
              <div class="project-name">${project.name}</div>
              <div class="project-desc">${project.description?.substring(0, 55)}${project.description?.length > 55 ? '...' : ''}</div>
            </td>
            <td style="color: var(--text-secondary);">
              ${project.responsible || getUserName(project.assignedTo)}
            </td>
            <td>${getStatusBadge(project.status)}</td>
            <td style="color: var(--text-muted); font-size: 0.8rem;">${formatDate(project.createdAt)}</td>
            <td>
              <div class="table-actions">
                <!-- Ver detalle -->
                <button class="btn btn-ghost btn-sm btn-icon" title="Ver detalle"
                  onclick="window.location.hash='/project/${project.id}'">
                  👁
                </button>
                <!-- Editar -->
                <button class="btn btn-secondary btn-sm edit-btn" data-id="${project.id}" title="Editar">
                  ✏️
                </button>
                <!-- Eliminar -->
                <button class="btn btn-danger btn-sm delete-btn" data-id="${project.id}" title="Eliminar">
                  🗑
                </button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;


  renderPagination(container);








  tableBody.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const project = allProjects.find(p => p.id == btn.dataset.id);
      if (project) openProjectModal(container, project);
    });
  });


  tableBody.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => handleDelete(btn.dataset.id, container));
  });
}

function renderPagination(container) {
  const paginationDiv = container.querySelector('#pagination-container');
  const totalPages = Math.ceil(filteredProjects.length / PAGE_SIZE);

  if (totalPages <= 1) {
    paginationDiv.innerHTML = '';
    return;
  }

  let pagesHTML = '';


  pagesHTML += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">‹</button>`;


  for (let i = 1; i <= totalPages; i++) {
    pagesHTML += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }


  pagesHTML += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">›</button>`;

  paginationDiv.innerHTML = `<div class="pagination">${pagesHTML}</div>`;


  paginationDiv.querySelectorAll('.page-btn:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      currentPage = parseInt(btn.dataset.page);
      renderTable(container);
    });
  });
}

function setupFilters(container) {
  const searchInput  = container.querySelector('#search-input');
  const statusFilter = container.querySelector('#status-filter');


  function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const status     = statusFilter.value;


    filteredProjects = allProjects.filter(project => {
      const matchesSearch = !searchTerm ||
        project.name.toLowerCase().includes(searchTerm) ||
        project.description?.toLowerCase().includes(searchTerm) ||
        project.responsible?.toLowerCase().includes(searchTerm);

      const matchesStatus = !status || project.status === status;


      return matchesSearch && matchesStatus;
    });

    currentPage = 1;
    renderTable(container);
  }



  const debouncedSearch = debounce(applyFilters, 300);

  searchInput.addEventListener('input', debouncedSearch);
  statusFilter.addEventListener('change', applyFilters);
}

async function handleDelete(projectId, container) {

  const confirmed = await confirmDialog(
    'Esta acción no se puede deshacer.',
    '¿Eliminar proyecto?'
  );

  if (!confirmed) return;

  try {
    showLoader();
    await projectsAPI.delete(projectId);


    allProjects      = allProjects.filter(p => p.id != projectId);
    filteredProjects = filteredProjects.filter(p => p.id != projectId);


    const totalPages = Math.ceil(filteredProjects.length / PAGE_SIZE);
    if (currentPage > totalPages && currentPage > 1) currentPage--;

    renderTable(container);
    showToast('Proyecto eliminado correctamente', 'success');

  } catch (error) {
    showToast('Error al eliminar el proyecto', 'error');
  } finally {
    hideLoader();
  }
}

function openProjectModal(container, project = null) {
  const isEditing = project !== null;


  const collaborators = allUsers.filter(u => u.role === 'collaborator');
  const userOptions = collaborators.map(u =>
    `<option value="${u.id}" ${project?.assignedTo == u.id ? 'selected' : ''}>
      ${u.name}
    </option>`
  ).join('');


  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'project-modal-overlay';

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">${isEditing ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h3>
        <button class="modal-close" id="modal-close-btn">✕</button>
      </div>

      <form id="project-form" novalidate>
        <!-- Nombre -->
        <div class="form-group">
          <label class="form-label" for="proj-name">Nombre del Proyecto *</label>
          <input
            type="text"
            id="proj-name"
            class="form-control"
            placeholder="Ej: Rediseño de plataforma"
            value="${project?.name || ''}"
          />
          <span class="form-error" id="name-error">El nombre es requerido</span>
        </div>

        <!-- Descripción -->
        <div class="form-group">
          <label class="form-label" for="proj-desc">Descripción *</label>
          <textarea
            id="proj-desc"
            class="form-control"
            placeholder="Descripción del proyecto..."
          >${project?.description || ''}</textarea>
          <span class="form-error" id="desc-error">La descripción es requerida</span>
        </div>

        <!-- Estado -->
        <div class="form-group">
          <label class="form-label" for="proj-status">Estado *</label>
          <select id="proj-status" class="form-control">
            <option value="Pending"     ${project?.status === 'Pending'     ? 'selected' : ''}>Pendiente</option>
            <option value="In Progress" ${project?.status === 'In Progress' ? 'selected' : ''}>En Progreso</option>
            <option value="Completed"   ${project?.status === 'Completed'   ? 'selected' : ''}>Completado</option>
          </select>
        </div>

        <!-- Responsable -->
        <div class="form-group">
          <label class="form-label" for="proj-assigned">Responsable *</label>
          <select id="proj-assigned" class="form-control">
            <option value="">Seleccionar colaborador...</option>
            ${userOptions}
          </select>
          <span class="form-error" id="assigned-error">Debes asignar un responsable</span>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="modal-cancel-btn">Cancelar</button>
          <button type="submit" class="btn btn-primary">
            ${isEditing ? 'Guardar Cambios' : 'Crear Proyecto'}
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);






  function closeModal() {
    overlay.remove();
  }

  overlay.querySelector('#modal-close-btn').addEventListener('click', closeModal);
  overlay.querySelector('#modal-cancel-btn').addEventListener('click', closeModal);


  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });


  function validateForm() {
    let valid = true;
    const nameEl     = overlay.querySelector('#proj-name');
    const descEl     = overlay.querySelector('#proj-desc');
    const assignedEl = overlay.querySelector('#proj-assigned');

    if (!nameEl.value.trim()) {
      nameEl.classList.add('error');
      overlay.querySelector('#name-error').classList.add('visible');
      valid = false;
    } else {
      nameEl.classList.remove('error');
      overlay.querySelector('#name-error').classList.remove('visible');
    }

    if (!descEl.value.trim()) {
      descEl.classList.add('error');
      overlay.querySelector('#desc-error').classList.add('visible');
      valid = false;
    } else {
      descEl.classList.remove('error');
      overlay.querySelector('#desc-error').classList.remove('visible');
    }

    if (!assignedEl.value) {
      assignedEl.classList.add('error');
      overlay.querySelector('#assigned-error').classList.add('visible');
      valid = false;
    } else {
      assignedEl.classList.remove('error');
      overlay.querySelector('#assigned-error').classList.remove('visible');
    }

    return valid;
  }


  overlay.querySelector('#project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const nameEl     = overlay.querySelector('#proj-name');
    const descEl     = overlay.querySelector('#proj-desc');
    const statusEl   = overlay.querySelector('#proj-status');
    const assignedEl = overlay.querySelector('#proj-assigned');


    const assignedUser = allUsers.find(u => u.id == assignedEl.value);

    const projectData = {
      name:        nameEl.value.trim(),
      description: descEl.value.trim(),
      status:      statusEl.value,
      assignedTo:  parseInt(assignedEl.value),
      responsible: assignedUser?.name || '',
      createdAt:   isEditing ? project.createdAt : new Date().toISOString().split('T')[0],
    };

    try {
      showLoader();

      if (isEditing) {

        const updated = await projectsAPI.update(project.id, { ...projectData, id: project.id });

        const idx = allProjects.findIndex(p => p.id == project.id);
        if (idx !== -1) allProjects[idx] = updated;
        showToast('Proyecto actualizado correctamente', 'success');
      } else {

        const created = await projectsAPI.create(projectData);
        allProjects.push(created);
        showToast('Proyecto creado correctamente', 'success');
      }


      filteredProjects = [...allProjects];
      renderTable(container);
      closeModal();

    } catch (error) {
      showToast('Error al guardar el proyecto', 'error');
    } finally {
      hideLoader();
    }
  });
}

function getUserName(userId) {
  const user = allUsers.find(u => u.id == userId);
  return user?.name || 'Sin asignar';
}
