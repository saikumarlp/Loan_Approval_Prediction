import { v4 as uuidv4 } from 'uuid';

const USERS_KEY = 'loan_app_users';

export const authService = {
  getUsers: () => {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  },

  register: (userData) => {
    const users = authService.getUsers();
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
      throw new Error('User with this email already exists.');
    }

    const newUser = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto-login after registration by returning user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  login: (email, password) => {
    const users = authService.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      throw new Error('Invalid email or password.');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
};
