import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { UserPlus, Mail, Lock, User, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

const schema = z.object({
  username: z.string().min(3, 'Username deve ter pelo menos 3 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});

type FormData = z.infer<typeof schema>;

export default function SignUp() {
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

      // Check if IP is already in use
      if (ipAddress !== 'unknown') {
        const { data: existingIpUser } = await supabase
          .from('profiles')
          .select('username')
          .eq('last_ip', ipAddress)
          .maybeSingle();

        if (existingIpUser) {
          throw new Error('Apenas uma conta por IP é permitida.');
        }
      }

      // 1. Check if username already exists in profiles table
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', data.username)
        .single();

      if (existingUser) {
        throw new Error('Este nome de usuário já está em uso.');
      }

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            username: data.username,
          }
        }
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          throw new Error('Este email já está cadastrado. Tente fazer login.');
        }
        throw authError;
      }
      
      if (!authData.user) throw new Error('Erro ao criar usuário');

      toast.success('Conta criada com sucesso! Você já pode fazer login.');
      navigate('/auth/login');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar conta');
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
          <h1 className="text-3xl font-bold">Criar Conta</h1>
          <p className="text-zinc-400 mt-2">Participe das bancas e sorteios.</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Nome de Usuário</label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 text-zinc-500" size={18} />
                <input
                  {...register('username')}
                  placeholder="seu_usuario"
                  className={cn(
                    "w-full bg-zinc-900 border border-border rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                    errors.username && "border-red-500"
                  )}
                />
              </div>
              {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
            </div>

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
              <label className="text-sm font-medium text-zinc-300">Senha</label>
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

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Confirmar Senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-zinc-500" size={18} />
                <input
                  {...register('confirmPassword')}
                  type="password"
                  placeholder="••••••••"
                  className={cn(
                    "w-full bg-zinc-900 border border-border rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                    errors.confirmPassword && "border-red-500"
                  )}
                />
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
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
                  <UserPlus size={18} />
                  Criar Conta
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-zinc-500 text-sm">
              Já tem uma conta?{' '}
              <Link to="/auth/login" className="text-primary font-bold hover:underline">
                Fazer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
