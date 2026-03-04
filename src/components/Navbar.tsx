import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, LogIn, LayoutDashboard, User, LogOut, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';
import { Profile } from '../types';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';

interface Props {
  session: any;
  profile: Profile | null;
}

export default function Navbar({ session, profile }: Props) {
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };
  const location = useLocation();
  const isAuthPage = location.pathname.startsWith('/auth');
  const isAdminPage = location.pathname.startsWith('/admin');

  if (isAuthPage) return null;

  return (
    <nav className="border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full" />
              <img 
                src="https://uploadimagem.com//uploads/img_69a746243c3ff.png" 
                alt="Zepa Logo" 
                className="h-10 w-10 rounded-xl border-2 border-primary shadow-lg relative z-10 object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <img 
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/BANCADOZEPA-ZU0XJQE7jGvLB3uoiDKq4n3DeJES4Q.png" 
              alt="Banca do Zepa" 
              className="h-15 w-auto object-contain hidden sm:block"
              referrerPolicy="no-referrer"
            />
          </Link>

          <div className="flex items-center gap-4">
            {session ? (
              <div className="flex items-center gap-4">
                {profile?.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className={cn(
                      "text-sm font-medium transition-colors flex items-center gap-2",
                      isAdminPage ? "text-primary" : "text-zinc-400 hover:text-white"
                    )}
                  >
                    <LayoutDashboard size={18} />
                    Painel Admin
                  </Link>
                )}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-border">
                  <User size={14} className="text-zinc-500" />
                  <span className="text-xs font-medium text-zinc-300">{profile?.username || 'Usuário'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-zinc-400 hover:text-red-500 transition-colors p-2"
                  title="Sair"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/auth/login"
                  className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  to="/auth/sign-up"
                  className="bg-primary/10 text-primary hover:bg-primary/20 px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
                >
                  <UserPlus size={18} />
                  Criar Conta
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
