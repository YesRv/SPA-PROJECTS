import { usersAPI } from './api.js';

const SESSION_KEY = 'projecthub_session';

export const authService = {




  async login(email, password) {

    const users = await usersAPI.getByEmail(email);


    if (!users || users.length === 0) {
      throw new Error('Credenciales incorrectas');
    }

    const user = users[0];




    if (user.password !== password) {
      throw new Error('Credenciales incorrectas');
    }


    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      loginTime: new Date().toISOString(),
    };



    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return session;
  },





  logout() {
    localStorage.removeItem(SESSION_KEY);
  },





  getSession() {
    const raw = localStorage.getItem(SESSION_KEY);

    if (!raw) return null;

    try {

      return JSON.parse(raw);
    } catch {

      localStorage.removeItem(SESSION_KEY);
      return null;
    }
  },





  isLoggedIn() {
    return this.getSession() !== null;
  },





  isManager() {
    const session = this.getSession();
    return session?.role === 'manager';
  },




  isCollaborator() {
    const session = this.getSession();
    return session?.role === 'collaborator';
  },





  getCurrentUser() {
    return this.getSession();
  },
};
