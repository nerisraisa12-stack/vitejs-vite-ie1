import React, { useState } from 'react';

import { 
  ShoppingBag, 
  TrendingUp, 
  Warehouse, 
  Settings, 
  LogOut, 
  Lock, 
  AlertTriangle, 
  FileText, 
  ChevronRight, 
  UserCheck 
} from 'lucide-react';
interface MenuProps {
  user: { email: string; role: 'Compras' | 'Ventas' | 'Producción' | 'Administrador' | 'Proyectos'; name: string };
  onLogout: () => void;
  onEnterModule: (moduleName: string) => void;
}
export const Menu: React.FC<MenuProps> = ({ user, onLogout, onEnterModule }) => {
  const [deniedAlert, setDeniedAlert] = useState<string | null>(null);
  const modules = [
    {
      id: 'compras',
      name: 'Compras & Abastecimiento',
      description: 'Gestión de cotizaciones, órdenes de compra y órdenes de producción.',
      icon: ShoppingBag,
      enabled: true,
      submodules: [
        { id: 'op', name: 'Órdenes de Producción', description: 'Convertir cotizaciones y generar OP' }
      ]
    },
    {
      id: 'ventas',
      name: 'Ventas y Clientes',
      description: 'Registro de solicitudes, cotizaciones de clientes y seguimiento comercial.',
      icon: TrendingUp,
      enabled: false,
      submodules: []
    },
    {
      id: 'inventario',
      name: 'Control de Inventario',
      description: 'Stock de materias primas, breakers, barras y gabinetes en almacén.',
      icon: Warehouse,
      enabled: false,
      submodules: []
    },
    {
      id: 'produccion',
      name: 'Taller de Producción',
      description: 'Control de ensamble de gabinetes, pruebas eléctricas y control de calidad.',
      icon: Settings,
      enabled: false,
      submodules: []
    }
  ];
  const handleSubmoduleClick = (modId: string, subId: string) => {
    if (modId === 'compras' && subId === 'op') {
      // Validar Rol: Solo Compras y Ventas tienen acceso a las Ordenes de Produccion
      if (user.role === 'Producción' || user.role === 'Administrador' || user.role === 'Ventas' || user.role === 'Compras' ||user.role === 'Proyectos') {
        setDeniedAlert(null);
        onEnterModule('op');
      } else {
        setDeniedAlert(`Acceso Denegado: Su rol de "${user.role}" no tiene permisos para acceder a las Órdenes de Producción. Solo permitido para Compras y Ventas.`);
        setTimeout(() => setDeniedAlert(null), 7000);
      }
    }
  };
  const handleDisabledModuleClick = (modName: string) => {
    setDeniedAlert(`Módulo "${modName}" en desarrollo. Actualmente solo el módulo de Compras está habilitado para uso interno.`);
    setTimeout(() => setDeniedAlert(null), 5000);
  };
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--color-bg-darkest)',
      padding: '24px'
    }}>
      {/* Header del Menu */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: '20px',
        borderBottom: '1px solid var(--color-border)',
        marginBottom: '40px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <img
  src="/logo-ie.png"
  alt="IE Industrial Electric"
  style={{ height: 60 }}
/>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Info de Usuario */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(255,255,255,0.03)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)'
          }}>
            <UserCheck size={16} style={{ color: 'var(--color-brand-primary)' }} />
            <div style={{ fontSize: '0.85rem' }}>
              <div style={{ fontWeight: '700', color: '#FFFFFF' }}>{user.name}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Rol: 
                <span className={`role-badge ${user.role.toLowerCase()}`} style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>
          {/* Botón Salir */}
          <button 
            onClick={onLogout} 
            className="btn btn-secondary" 
            style={{ padding: '8px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <LogOut size={14} /> Salir
          </button>
        </div>
      </header>
      {/* Contenido Principal */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '8px', color: '#FFFFFF' }}>
            Portal Interno de IE Industrial Electric
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem' }}>
            Seleccione el módulo del sistema en el que desea trabajar hoy.
          </p>
        </div>
        {/* Alerta de Denegado o Deshabilitado */}
        {deniedAlert && (
          <div className="animate-fade-in" style={{
            backgroundColor: 'rgba(245, 196, 0, 0.08)',
            border: '1px solid var(--color-brand-primary)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 20px',
            marginBottom: '32px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px'
          }}>
            <AlertTriangle size={20} style={{ color: 'var(--color-brand-primary)', flexShrink: 0, marginTop: '2px' }} />
            <div>
              <h4 style={{ fontWeight: '700', color: 'var(--color-brand-primary)', marginBottom: '4px' }}>Aviso del Sistema</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>{deniedAlert}</p>
            </div>
          </div>
        )}
        {/* Grid de Módulos */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {modules.map((mod) => {
            const IconComp = mod.icon;
            return (
              <div 
                key={mod.id} 
                className={`dashboard-tile ${!mod.enabled ? 'disabled' : ''}`}
                onClick={() => !mod.enabled && handleDisabledModuleClick(mod.name)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '220px'
                }}
              >
                <div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div style={{
                      backgroundColor: mod.enabled ? 'rgba(245, 196, 0, 0.1)' : 'rgba(255, 255, 255, 0.03)',
                      padding: '10px',
                      borderRadius: 'var(--radius-sm)',
                      color: mod.enabled ? 'var(--color-brand-primary)' : 'var(--color-text-muted)'
                    }}>
                      <IconComp size={24} />
                    </div>
                    {!mod.enabled && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.75rem',
                        color: 'var(--color-text-muted)',
                        fontWeight: '600'
                      }}>
                        <Lock size={12} /> Bloqueado
                      </div>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '8px', color: '#FFFFFF' }}>
                    {mod.name}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>
                    {mod.description}
                  </p>
                </div>
                {mod.enabled && mod.submodules.length > 0 && (
                  <div style={{
                    marginTop: '20px',
                    borderTop: '1px solid var(--color-border)',
                    paddingTop: '16px'
                  }}>
                    <p style={{
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      color: 'var(--color-brand-primary)',
                      letterSpacing: '0.5px',
                      marginBottom: '8px'
                    }}>
                      Submódulos Habilitados
                    </p>
                    {mod.submodules.map((sub) => (
                      <button
                        key={sub.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSubmoduleClick(mod.id, sub.id);
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: 'rgba(245, 196, 0, 0.05)',
                          border: '1px solid rgba(245, 196, 0, 0.15)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '10px 12px',
                          color: '#FFFFFF',
                          cursor: 'pointer',
                          fontSize: '0.8rem',
                          textAlign: 'left',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(245, 196, 0, 0.1)';
                          e.currentTarget.style.borderColor = 'var(--color-brand-primary)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(245, 196, 0, 0.05)';
                          e.currentTarget.style.borderColor = 'rgba(245, 196, 0, 0.15)';
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileText size={14} style={{ color: 'var(--color-brand-primary)' }} />
                            {sub.name}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>
                            {sub.description}
                          </div>
                        </div>
                        <ChevronRight size={16} style={{ color: 'var(--color-brand-primary)' }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      
      {/* Pie de página */}
      <footer style={{
        marginTop: '40px',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
        fontSize: '0.8rem',
        borderTop: '1px solid var(--color-border)',
        paddingTop: '20px'
      }}>
        &copy; {new Date().getFullYear()} IE Industrial Electric S.R.L. Todos los derechos reservados.
      </footer>
    </div>
  );
};
