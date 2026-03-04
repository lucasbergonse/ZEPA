import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Save, Calendar, Clock, Users, Type } from 'lucide-react';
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
});

type FormData = z.infer<typeof schema>;

export default function CreateBanca() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      max_participants: 50,
      is_public: true,
    }
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('bancas')
        .insert([
          { ...data, admin_id: user.id, is_open: true }
        ]);

      if (error) throw error;

      toast.success('Banca criada com sucesso!');
      navigate('/admin/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar banca');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout 
      title="Nova Banca" 
      subtitle="Preencha os detalhes para criar um novo sorteio."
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
                  placeholder="Ex: Sorteio Especial de Domingo"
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
                <label className="text-sm font-bold text-zinc-400 ml-1">Data do Evento</label>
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
                    placeholder="50"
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

            <div className="flex items-center gap-4 p-6 bg-zinc-900/50 rounded-2xl border border-border">
              <input
                {...register('is_public')}
                type="checkbox"
                id="is_public"
                className="w-6 h-6 rounded-lg border-border text-primary focus:ring-primary bg-zinc-900 cursor-pointer"
              />
              <label htmlFor="is_public" className="text-sm font-medium text-zinc-300 cursor-pointer select-none">
                Tornar esta banca pública (visível para todos na página inicial)
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white font-bold py-5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20 text-lg"
            >
              {loading ? (
                <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={22} />
                  Criar Banca Agora
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
