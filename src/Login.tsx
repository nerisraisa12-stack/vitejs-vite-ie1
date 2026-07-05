import React, { useState } from 'react';
import { Shield, Key, User, Info, ArrowRight } from 'lucide-react';
interface LoginProps {
  onLogin: (user: { email: string; role: 'Compras' | 'Ventas' | 'Producción' | 'Administrador' | 'Proyectos'; name: string }) => void;
}
export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  // Cuentas de demostración para facilidad de uso
  const demoAccounts = [
    { email: 'compras@ie.com', pass: 'ie123', role: 'Compras' as const, name: 'Compras' },
    { email: 'admin@ie.com', pass: 'ie123', role: 'Administrador' as const, name: 'Alex Mejia' },
    { email: 'ventas@ie.com', pass: 'ie123', role: 'Ventas' as const, name: 'Ventas' },
    { email: 'produccion@ie.com', pass: 'ie123', role: 'Producción' as const, name: 'Producción' },
    { email: 'proyectos@ie.com', pass: 'ie123', role: 'Proyectos' as const, name: 'Proyectos' }
  ];
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, complete todos los campos.');
      return;
    }
    const matched = demoAccounts.find(
      acc => acc.email.toLowerCase() === email.toLowerCase() && acc.pass === password
    );
    if (matched) {
      setError('');
      onLogin({ email: matched.email, role: matched.role, name: matched.name });
    } else {
      setError('Credenciales incorrectas. Pruebe una de las cuentas de demostración abajo.');
    }
  };
  const handleSelectDemo = (acc: typeof demoAccounts[0]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };
  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative'
    }}>
      {/* Background Decorative Circles */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'rgba(245, 196, 0, 0.08)',
        filter: 'blur(60px)',
        top: '15%',
        left: '20%',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'rgba(30, 41, 59, 0.5)',
        filter: 'blur(80px)',
        bottom: '15%',
        right: '15%',
        zIndex: 0
      }} />
      <div className="login-card animate-fade-in" style={{
        width: '100%',
        maxWidth: '460px',
        borderRadius: 'var(--radius-lg)',
        padding: '40px 30px',
        zIndex: 1
      }}>
        {/* Logo de IE */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }} className="logo-glow">
        <img
  src="/logo-ie.png"
  alt="IE Industrial Electric"
  style={{ width: 180, height: "auto" }}
/>
          <p style={{
            fontSize: '0.85rem',
            color: 'var(--color-text-secondary)',
            marginTop: '8px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontWeight: '600'
          }}>
            Portal Corporativo Interno
          </p>
        </div>
        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: 'var(--radius-sm)',
            padding: '12px 16px',
            marginBottom: '20px',
            color: '#FCA5A5',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Info size={16} />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          {/* Email input */}
          <div className="form-group">
            <label className="form-label" htmlFor="email-input">Correo Electrónico</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)'
              }} />
              <input
                id="email-input"
                type="email"
                className="form-input"
                placeholder="usuario@ie.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>
          {/* Password input */}
          <div className="form-group" style={{ marginBottom: '28px' }}>
            <label className="form-label" htmlFor="password-input">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Key size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)'
              }} />
              <input
                id="password-input"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>
          {/* Submit Button */}
          <button type="submit" className="btn btn-primary btn-electric" style={{
            width: '100%',
            height: '48px',
            fontSize: '0.95rem',
            borderRadius: 'var(--radius-sm)'
          }}>
            Iniciar Sesión <ArrowRight size={18} />
          </button>
        </form>
        {/* Demo Credentials Box */}
        <div style={{
          marginTop: '32px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '20px'
        }}>
          <h4 style={{
            fontSize: '0.8rem',
            fontWeight: '700',
            color: 'var(--color-brand-primary)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <Shield size={14} /> Accesos Rápidos de Simulación
          </h4>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {demoAccounts.map((acc, index) => (
              <button
                key={index}
                onClick={() => handleSelectDemo(acc)}
                type="button"
                style={{
                  textAlign: 'left',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 14px',
                  cursor: 'pointer',
                  color: 'var(--color-text-primary)',
                  fontSize: '0.8rem',
                  display: 'flex',
                  justifyContent: 'between',
                  alignItems: 'center',
                  width: '100%',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600' }}>{acc.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    User: <span style={{ color: '#E2E8F0' }}>{acc.email}</span> | Pass: <span style={{ color: '#E2E8F0' }}>{acc.pass}</span>
                  </div>
                </div>
                <div style={{
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: acc.role === 'Producción' ? 'rgba(239,68,68,0.2)' : 'rgba(245,196,0,0.2)',
                  color: acc.role === 'Producción' ? '#FCA5A5' : '#FDE047',
                  border: acc.role === 'Producción' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(245,196,0,0.3)'
                }}>
                  {acc.role}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
