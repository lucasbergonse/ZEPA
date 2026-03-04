import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { LogIn, Mail, Lock, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type FormData = z.infer<typeof schema>;

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      // Fetch IP address
      let ipAddress = 'unknown';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipRes.json();
        ipAddress = ipData.ip;
      } catch (e) {
        console.error('Failed to fetch IP:', e);
      }

      // Check if this IP is already in use by ANOTHER user
      const { data: existingProfiles, error: ipError } = await supabase
        .from('profiles')
        .select('id, username')
        .eq('last_ip', ipAddress);

      if (ipError) throw ipError;

      const { data: { user }, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Email ou senha incorretos.');
        }
        throw error;
      }
      
      if (!user) throw new Error('Erro ao realizar login');

      // If IP is in use by someone else, block and sign out
      if (existingProfiles && existingProfiles.length > 0 && existingProfiles[0].id !== user.id) {
        await supabase.auth.signOut();
        throw new Error(`Este IP já está sendo usado pelo usuário: ${existingProfiles[0].username}`);
      }

      // Update profile with last_ip
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ last_ip: ipAddress })
        .eq('id', user.id);

      if (updateError) throw updateError;

      // Fetch profile to check role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      // If profile is missing (e.g. deleted from table but not from Auth), recreate it
      if (profileError && profileError.code === 'PGRST116') {
        const username = user.email?.split('@')[0] || `user_${user.id.substring(0, 5)}`;
        
        const { error: createError } = await supabase
          .from('profiles')
          .insert([{ id: user.id, username, role: 'user', last_ip: ipAddress }]);
        
        if (createError) {
          console.error('Erro ao restaurar perfil:', createError);
          toast.error('Erro ao acessar seu perfil. Contate o suporte.');
          await supabase.auth.signOut();
          return;
        }
        
        toast.success('Login realizado! Seu perfil foi restaurado.');
        navigate('/');
        return;
      }

      if (profileError) throw profileError;

      toast.success('Login realizado com sucesso!');
      
      if (profile?.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao realizar login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-primary font-bold mb-4 hover:opacity-80 transition-opacity">
            <ShieldCheck size={32} />
            <span className="text-2xl graffiti-text">BANCA DO ZEPA</span>
          </Link>
          <h1 className="text-3xl font-bold">Entrar na Conta</h1>
          <p className="text-zinc-400 mt-2">Faça login para participar dos sorteios.</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 text-zinc-500" size={18} />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="admin@exemplo.com"
                  className={cn(
                    "w-full bg-zinc-900 border border-border rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                    errors.email && "border-red-500"
                  )}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-300">Senha</label>
                <Link to="/auth/forgot-password" className="text-xs text-primary hover:underline">Esqueceu a senha?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-zinc-500" size={18} />
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className={cn(
                    "w-full bg-zinc-900 border border-border rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                    errors.password && "border-red-500"
                  )}
                />
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={18} />
                  Entrar
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-zinc-500 text-sm">
              Não tem uma conta?{' '}
              <Link to="/auth/sign-up" className="text-primary font-bold hover:underline">
                Criar uma conta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
