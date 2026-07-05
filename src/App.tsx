import React, { useState } from 'react';
import { Login } from './Login';
import { Menu } from './Menu';
import { OrdenesProduccion } from './OrdenesProduccion';
import './App.css';
export interface UserState {
  email: string;
  name: string;
  role: "Compras" | "Ventas" | "Producción" | "Administrador" | "Proyectos"; 
}
const App: React.FC = () => {
  const [user, setUser] = useState<UserState | null>(null);
  const [view, setView] = useState<'login' | 'menu' | 'op'>('login');
  const handleLogin = (loggedInUser: UserState) => {
    setUser(loggedInUser);
    setView('menu');
  };
  const handleLogout = () => {
    setUser(null);
    setView('login');
  };
  const handleEnterModule = (moduleName: string) => {
    if (moduleName === 'op') {
      setView('op');
    }
  };
  const handleBackToMenu = () => {
    setView('menu');
  };
  return (
    <div className="app-container">
      {view === 'login' && <Login onLogin={handleLogin} />}
      
      {view === 'menu' && user && (
        <Menu 
          user={user} 
          onLogout={handleLogout} 
          onEnterModule={handleEnterModule} 
        />
      )}
      
      {view === 'op' && user && (
        <OrdenesProduccion 
          user={user} 
          onBackToMenu={handleBackToMenu} 
        />
      )}
    </div>
  );
};
export default App;