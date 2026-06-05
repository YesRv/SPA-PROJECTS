import { authService } from '../services/auth.js';
import { renderLogin } from '../modules/login.js';
import { renderDashboard } from '../modules/dashboard.js';
import { renderProjects } from '../modules/projects.js';
import { renderProjectDetail } from '../modules/projectDetail.js';
import { renderNavbar } from '../modules/navbar.js';

const app = document.getElementById('app');

const routes = [
  {
    path: '/login',
    render: renderLogin,
    requiresAuth: false,
  },
  {
    path: '/dashboard',
    render: renderDashboard,
    requiresAuth: true,
  },
  {
    path: '/projects',
    render: renderProjects,
    requiresAuth: true,
  },
  {
    path: '/project/:id',
    render: renderProjectDetail,
    requiresAuth: true,
  },
];

export function navigate(path) {

  window.location.hash = path;
}

function handleRoute() {


  const hash = window.location.hash.slice(1) || '/';
  const path = hash || '/login';

  const isLoggedIn = authService.isLoggedIn();



  if (path !== '/login' && !isLoggedIn) {
    navigate('/login');
    return;
  }


  if (path === '/login' && isLoggedIn) {
    navigate('/dashboard');
    return;
  }


  if (path === '/') {
    navigate(isLoggedIn ? '/dashboard' : '/login');
    return;
  }


  let matchedRoute = null;
  let params = {};

  for (const route of routes) {
    const result = matchPath(route.path, path);
    if (result) {
      matchedRoute = route;
      params = result.params;
      break;
    }
  }


  if (!matchedRoute) {
    navigate(isLoggedIn ? '/dashboard' : '/login');
    return;
  }



  renderNavbar(isLoggedIn);


  matchedRoute.render(app, params);
}

function matchPath(pattern, path) {


  const paramNames = [];
  const regexStr = pattern.replace(/:([^/]+)/g, (_, name) => {
    paramNames.push(name);
    return '([^/]+)';
  });

  const regex = new RegExp(`^${regexStr}$`);
  const match = path.match(regex);

  if (!match) return null;


  const params = {};
  paramNames.forEach((name, i) => {
    params[name] = match[i + 1];
  });

  return { params };
}

export function initRouter() {

  window.addEventListener('hashchange', handleRoute);


  handleRoute();
}
