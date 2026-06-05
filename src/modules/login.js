import { authService } from '../services/auth.js';
import { navigate } from '../utils/router.js';
import { showToast, showLoader, hideLoader } from '../utils/helpers.js';

export function renderLogin(container) {






  container.innerHTML = `
    <div class="login-page">
      <div class="login-card">
        <!-- Logo y título -->
        <div class="login-logo">Project<span>Hub</span></div>
        <p class="login-tagline">Gestión de proyectos interna · Riwi</p>

        <div class="login-divider"></div>

        <!-- Formulario de login -->
        <form id="login-form" novalidate>
          <!-- novalidate: desactivamos la validación nativa del browser
               para usar nuestra propia validación JS -->

          <div class="form-group">
            <label class="form-label" for="email">Correo Electrónico</label>
            <input
              type="email"
              id="email"
              class="form-control"
              placeholder="manager@test.com"
              autocomplete="email"
            />
            <!-- Mensaje de error para este campo -->
            <span class="form-error" id="email-error">Ingresa un email válido</span>
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Contraseña</label>
            <input
              type="password"
              id="password"
              class="form-control"
              placeholder="••••••"
              autocomplete="current-password"
            />
            <span class="form-error" id="password-error">La contraseña es requerida</span>
          </div>

          <!-- Mensaje de error general (credenciales incorrectas) -->
          <div id="login-error" style="
            display: none;
            padding: 0.75rem 1rem;
            background: var(--danger-bg);
            border: 1px solid rgba(255,68,68,0.3);
            border-radius: var(--radius-md);
            color: var(--danger);
            font-size: 0.875rem;
            margin-bottom: 1rem;
          "></div>

          <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center;">
            Iniciar Sesión
          </button>
        </form>

        <!-- Credenciales de prueba para el evaluador -->
        <div style="margin-top: 1.5rem; padding: 1rem; background: var(--bg-secondary);
          border-radius: var(--radius-md); border: 1px solid var(--border);">
          <p style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;
            text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.75rem;">
            Usuarios de prueba
          </p>
          <div style="display: flex; flex-direction: column; gap: 0.4rem;">
            <button class="btn btn-ghost btn-sm" id="fill-manager" style="justify-content: flex-start; gap: 0.75rem;">
              <span style="font-size: 0.7rem; padding: 0.1rem 0.4rem; background: var(--accent-dim);
                color: var(--accent); border-radius: 4px; font-weight: 700;">MANAGER</span>
              manager@test.com / 123456
            </button>
            <button class="btn btn-ghost btn-sm" id="fill-collab" style="justify-content: flex-start; gap: 0.75rem;">
              <span style="font-size: 0.7rem; padding: 0.1rem 0.4rem; background: var(--status-progress-bg);
                color: var(--status-progress); border-radius: 4px; font-weight: 700;">COLLAB</span>
              user@test.com / 123456
            </button>
          </div>
        </div>
      </div>
    </div>
  `;







  const form      = container.querySelector('#login-form');
  const emailInput  = container.querySelector('#email');
  const passInput   = container.querySelector('#password');
  const emailError  = container.querySelector('#email-error');
  const passError   = container.querySelector('#password-error');
  const loginError  = container.querySelector('#login-error');




  container.querySelector('#fill-manager').addEventListener('click', () => {
    emailInput.value = 'manager@test.com';
    passInput.value  = '123456';
  });

  container.querySelector('#fill-collab').addEventListener('click', () => {
    emailInput.value = 'user@test.com';
    passInput.value  = '123456';
  });





  function validate() {
    let isValid = true;


    const emailVal = emailInput.value.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailVal || !emailRegex.test(emailVal)) {
      emailInput.classList.add('error');
      emailError.classList.add('visible');
      isValid = false;
    } else {
      emailInput.classList.remove('error');
      emailError.classList.remove('visible');
    }


    const passVal = passInput.value;
    if (!passVal || passVal.length < 4) {
      passInput.classList.add('error');
      passError.classList.add('visible');
      isValid = false;
    } else {
      passInput.classList.remove('error');
      passError.classList.remove('visible');
    }

    return isValid;
  }






  form.addEventListener('submit', async (event) => {


    event.preventDefault();


    loginError.style.display = 'none';


    if (!validate()) return;

    try {
      showLoader();


      const session = await authService.login(
        emailInput.value.trim(),
        passInput.value
      );

      showToast(`Bienvenido, ${session.name}! 👋`, 'success');
      navigate('/dashboard');

    } catch (error) {

      loginError.style.display = 'block';
      loginError.textContent = error.message;

    } finally {


      hideLoader();
    }
  });




  emailInput.addEventListener('input', () => {
    emailInput.classList.remove('error');
    emailError.classList.remove('visible');
    loginError.style.display = 'none';
  });

  passInput.addEventListener('input', () => {
    passInput.classList.remove('error');
    passError.classList.remove('visible');
  });
}
