import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Plus, 
  LogOut, 
  ChevronLeft,
  Settings,
  BarChart3,
  Calendar
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

interface Props {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export default function AdminLayout({ children, title, subtitle, actions }: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: Calendar, label: 'Minhas Bancas', path: '/admin/dashboard' },
    { icon: Plus, label: 'Nova Banca', path: '/admin/bancas/novo' },
    { icon: Settings, label: 'Configurações', path: '/admin/settings' },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-72 border-r border-border hidden lg:flex flex-col p-8 sticky top-0 h-screen bg-zinc-950/50">
        <Link to="/" className="flex items-center gap-3 text-primary font-bold mb-12 group">
          <div className="bg-primary p-1 rounded-xl group-hover:rotate-12 transition-transform overflow-hidden">
            <img src="https://thumbs.dreamstime.com/z/%C3%ADcone-roxo-do-usu%C3%A1rio-no-c%C3%ADrculo-um-inclina%C3%A7%C3%A3o-cont%C3%ADnuo-136700512.jpg" alt="Logo" className="w-7 h-7 object-cover rounded-lg" referrerPolicy="no-referrer" />
          </div>
          <span className="text-xl graffiti-text tracking-tight">PAINEL ADMIN</span>
        </Link>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-medium",
                  isActive 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-zinc-500 hover:bg-zinc-900 hover:text-white"
                )}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-8 border-t border-border">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-medium"
          >
            <LogOut size={20} />
            Sair da Conta
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-border flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="lg:hidden p-2 hover:bg-zinc-900 rounded-xl text-zinc-400"
            >
              <ChevronLeft size={24} />
            </button>
            <div>
              <h1 className="text-lg font-bold truncate">{title}</h1>
              {subtitle && <p className="text-xs text-zinc-500 truncate">{subtitle}</p>}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {actions}
            <div className="h-8 w-px bg-border mx-2 hidden sm:block" />
            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden">
              <img src="https://thumbs.dreamstime.com/z/%C3%ADcone-roxo-do-usu%C3%A1rio-no-c%C3%ADrculo-um-inclina%C3%A7%C3%A3o-cont%C3%ADnuo-136700512.jpg" alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        <div className="p-8 lg:p-12 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
