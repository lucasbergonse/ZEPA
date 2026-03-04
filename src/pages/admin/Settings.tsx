import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Save, User, Mail, Shield, Key } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import AdminLayout from '../../components/AdminLayout';

const profileSchema = z.object({
  username: z.string().min(3, 'Username deve ter pelo menos 3 caracteres'),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function Settings() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [user, setUser] = useState<any>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema)
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setUser(user);

        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;
        reset({ username: data.username });
      } catch (error: any) {
        toast.error('Erro ao carregar perfil');
      } finally {
        setFetching(false);
      }
    }

    fetchProfile();
  }, [reset]);

  const onUpdateProfile = async (data: ProfileFormData) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: data.username })
        .eq('id', user.id);

      if (error) throw error;
      toast.success('Perfil atualizado com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar perfil');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <AdminLayout title="Configurações" subtitle="Gerencie sua conta e preferências.">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout 
      title="Configurações" 
      subtitle="Gerencie sua conta e preferências."
    >
      <div className="max-w-4xl space-y-12">
        {/* Profile Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-xl text-primary">
              <User size={20} />
            </div>
            <h2 className="text-xl font-bold">Perfil do Administrador</h2>
          </div>

          <div className="bg-card border border-border rounded-[2.5rem] p-8 lg:p-10 shadow-sm">
            <form onSubmit={handleSubmit(onUpdateProfile)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-400 ml-1">Email (Não alterável)</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-4 text-zinc-600" size={20} />
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full bg-zinc-900/50 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm text-zinc-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-400 ml-1">Nome de Usuário</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-4 text-zinc-500" size={20} />
                    <input
                      {...register('username')}
                      placeholder="Seu nome de usuário"
                      className={cn(
                        "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                        errors.username && "border-red-500"
                      )}
                    />
                  </div>
                  {errors.username && <p className="text-red-500 text-xs mt-1 ml-1">{errors.username.message}</p>}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold px-8 py-4 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-primary/20"
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save size={20} />
                      Salvar Perfil
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Security Section */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-accent/10 rounded-xl text-accent">
              <Key size={20} />
            </div>
            <h2 className="text-xl font-bold">Segurança</h2>
          </div>

          <div className="bg-card border border-border rounded-[2.5rem] p-8 lg:p-10 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-bold mb-1">Alterar Senha</h3>
                <p className="text-sm text-zinc-500">Enviaremos um link de redefinição para o seu email.</p>
              </div>
              <button
                onClick={async () => {
                  try {
                    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
                      redirectTo: `${window.location.origin}/auth/reset-password`,
                    });
                    if (error) throw error;
                    toast.success('Email de redefinição enviado!');
                  } catch (error: any) {
                    toast.error(error.message || 'Erro ao enviar email');
                  }
                }}
                className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 py-3 rounded-xl border border-border transition-all"
              >
                Redefinir Senha
              </button>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
