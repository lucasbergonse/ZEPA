import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Save, Calendar, Clock, Users, Type, Trash2, UserMinus, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';
import AdminLayout from '../../components/AdminLayout';

const schema = z.object({
  name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
  date: z.string().min(1, 'Data é obrigatória'),
  start_time: z.string().min(1, 'Horário de início é obrigatório'),
  end_time: z.string().min(1, 'Horário de término é obrigatório'),
  max_participants: z.number().min(1, 'Mínimo 1 participante').max(1000, 'Máximo 1000 participantes'),
  is_public: z.boolean(),
  is_open: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function EditBanca() {
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  useEffect(() => {
    async function fetchBanca() {
      try {
        const { data, error } = await supabase
          .from('bancas')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        reset(data);
      } catch (error: any) {
        toast.error('Erro ao carregar banca');
        navigate('/admin/dashboard');
      } finally {
        setFetching(false);
      }
    }

    fetchBanca();
  }, [id, reset, navigate]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('bancas')
        .update(data)
        .eq('id', id);

      if (error) throw error;

      toast.success('Banca atualizada com sucesso!');
      navigate('/admin/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar banca');
    } finally {
      setLoading(false);
    }
  };

  const deleteBanca = async () => {
    if (!confirm('Tem certeza que deseja excluir esta banca? Todos os dados e inscrições serão perdidos permanentemente.')) return;
    
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('bancas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Banca excluída com sucesso!');
      navigate('/admin/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir banca');
    } finally {
      setDeleting(false);
    }
  };

  const clearParticipants = async () => {
    if (!confirm('Tem certeza que deseja remover TODOS os participantes desta banca? Esta ação não pode ser desfeita.')) return;
    
    setClearing(true);
    try {
      const { error } = await supabase
        .from('inscricoes')
        .delete()
        .eq('banca_id', id);

      if (error) throw error;

      toast.success('Todos os participantes foram removidos!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao remover participantes');
    } finally {
      setClearing(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  return (
    <AdminLayout 
      title="Editar Banca" 
      subtitle={`Editando: ${id}`}
    >
      <div className="max-w-3xl">
        <div className="bg-card border border-border rounded-[2.5rem] p-8 lg:p-12 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-400 ml-1">Nome da Banca</label>
              <div className="relative">
                <Type className="absolute left-4 top-4 text-zinc-500" size={20} />
                <input
                  {...register('name')}
                  placeholder="Ex: Sorteio Especial"
                  className={cn(
                    "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                    errors.name && "border-red-500"
                  )}
                />
              </div>
              {errors.name && <p className="text-red-500 text-xs mt-1 ml-1">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 ml-1">Data</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-4 text-zinc-500" size={20} />
                  <input
                    {...register('date')}
                    type="date"
                    className={cn(
                      "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                      errors.date && "border-red-500"
                    )}
                  />
                </div>
                {errors.date && <p className="text-red-500 text-xs mt-1 ml-1">{errors.date.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 ml-1">Limite de Participantes</label>
                <div className="relative">
                  <Users className="absolute left-4 top-4 text-zinc-500" size={20} />
                  <input
                    {...register('max_participants', { valueAsNumber: true })}
                    type="number"
                    className={cn(
                      "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                      errors.max_participants && "border-red-500"
                    )}
                  />
                </div>
                {errors.max_participants && <p className="text-red-500 text-xs mt-1 ml-1">{errors.max_participants.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 ml-1">Horário de Início</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-4 text-zinc-500" size={20} />
                  <input
                    {...register('start_time')}
                    type="time"
                    className={cn(
                      "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                      errors.start_time && "border-red-500"
                    )}
                  />
                </div>
                {errors.start_time && <p className="text-red-500 text-xs mt-1 ml-1">{errors.start_time.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 ml-1">Horário de Término</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-4 text-zinc-500" size={20} />
                  <input
                    {...register('end_time')}
                    type="time"
                    className={cn(
                      "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                      errors.end_time && "border-red-500"
                    )}
                  />
                </div>
                {errors.end_time && <p className="text-red-500 text-xs mt-1 ml-1">{errors.end_time.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 p-6 bg-zinc-900/50 rounded-2xl border border-border">
                <input
                  {...register('is_public')}
                  type="checkbox"
                  id="is_public"
                  className="w-6 h-6 rounded-lg border-border text-primary focus:ring-primary bg-zinc-900 cursor-pointer"
                />
                <label htmlFor="is_public" className="text-sm font-medium text-zinc-300 cursor-pointer select-none">
                  Banca Pública
                </label>
              </div>

              <div className="flex items-center gap-4 p-6 bg-zinc-900/50 rounded-2xl border border-border">
                <input
                  {...register('is_open')}
                  type="checkbox"
                  id="is_open"
                  className="w-6 h-6 rounded-lg border-border text-primary focus:ring-primary bg-zinc-900 cursor-pointer"
                />
                <label htmlFor="is_open" className="text-sm font-medium text-zinc-300 cursor-pointer select-none">
                  Inscrições Abertas
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || deleting || clearing}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 text-lg"
            >
              {loading ? (
                <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={22} />
                  Salvar Alterações
                </>
              )}
            </button>
          </form>

          <div className="mt-12 bg-red-500/5 border border-red-500/20 rounded-[2.5rem] p-8 lg:p-12 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="text-red-500" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-500">Zona de Perigo</h3>
                <p className="text-sm text-zinc-500">Ações irreversíveis que afetam os dados da banca.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <button
                  onClick={clearParticipants}
                  disabled={loading || deleting || clearing}
                  className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold py-4 rounded-2xl transition-all border border-border disabled:opacity-50"
                >
                  {clearing ? (
                    <div className="h-5 w-5 border-2 border-zinc-500/30 border-t-zinc-500 rounded-full animate-spin" />
                  ) : (
                    <>
                      <UserMinus size={20} />
                      Limpar Participantes
                    </>
                  )}
                </button>
                <p className="text-[10px] text-zinc-600 text-center px-4 uppercase tracking-widest font-bold">Remove todos os inscritos</p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={deleteBanca}
                  disabled={loading || deleting || clearing}
                  className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold py-4 rounded-2xl transition-all border border-red-500/20 disabled:opacity-50"
                >
                  {deleting ? (
                    <div className="h-5 w-5 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                  ) : (
                    <>
                      <Trash2 size={20} />
                      Excluir Banca
                    </>
                  )}
                </button>
                <p className="text-[10px] text-red-500/50 text-center px-4 uppercase tracking-widest font-bold">Apaga a banca permanentemente</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
