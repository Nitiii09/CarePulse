import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('carepulse_user');
    return saved ? JSON.parse(saved) : null;
  });

  const loginUser = (authData) => {
    sessionStorage.setItem('carepulse_token', authData.token);
    const userInfo = {
      userId: authData.userId,
      email: authData.email,
      role: authData.role,
    };
    sessionStorage.setItem('carepulse_user', JSON.stringify(userInfo));
    setUser(userInfo);
  };

  const logoutUser = () => {
    sessionStorage.removeItem('carepulse_token');
    sessionStorage.removeItem('carepulse_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}