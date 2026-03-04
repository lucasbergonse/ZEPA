import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Mail, ShieldCheck, ArrowLeft, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

const schema = z.object({
  email: z.string().email('Email inválido'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });

      if (error) throw error;

      setSent(true);
      toast.success('Email de redefinição enviado!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar email');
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
          <h1 className="text-3xl font-bold">Recuperar Senha</h1>
          <p className="text-zinc-400 mt-2">Enviaremos um link para você redefinir sua senha.</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 shadow-2xl">
          {sent ? (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mx-auto">
                <Send size={32} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Email Enviado!</h3>
                <p className="text-zinc-400 text-sm">Verifique sua caixa de entrada e siga as instruções.</p>
              </div>
              <Link 
                to="/auth/login" 
                className="inline-flex items-center gap-2 text-primary font-bold hover:underline"
              >
                <ArrowLeft size={18} />
                Voltar para o Login
              </Link>
            </div>
          ) : (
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

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={18} />
                    Enviar Link
                  </>
                )}
              </button>

              <div className="text-center">
                <Link 
                  to="/auth/login" 
                  className="inline-flex items-center gap-2 text-zinc-500 hover:text-white text-sm transition-colors"
                >
                  <ArrowLeft size={16} />
                  Voltar para o Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
