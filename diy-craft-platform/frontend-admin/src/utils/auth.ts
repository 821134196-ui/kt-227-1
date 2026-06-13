export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

export const logout = (): void => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};
