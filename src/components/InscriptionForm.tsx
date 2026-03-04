import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { Send, User, MessageSquare, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Banca } from '../types';
import { cn } from '../lib/utils';

const schema = z.object({
  banca_id: z.string().min(1, 'Selecione uma banca'),
  twitch_nick: z.string().min(2, 'Nick Twitch é obrigatório'),
  discord_nick: z.string().min(2, 'Nick Discord é obrigatório'),
});

type FormData = z.infer<typeof schema>;

interface Props {
  bancas: Banca[];
}

import { Trophy } from 'lucide-react';

export default function InscriptionForm({ bancas }: Props) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      // Fetch IP address for security
      let ipAddress = 'unknown';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipRes.json();
        ipAddress = ipData.ip;
      } catch (e) {
        console.error('Failed to fetch IP:', e);
      }

      // Use RPC for atomic registration (handles concurrency and checks)
      const { error } = await supabase.rpc('register_participant', {
        p_banca_id: data.banca_id,
        p_twitch_nick: data.twitch_nick,
        p_discord_nick: data.discord_nick,
        p_ip_address: ipAddress
      });

      if (error) throw error;

      toast.success('Inscrição realizada com sucesso!');
      setSuccess(true);
      reset();
      setTimeout(() => setSuccess(false), 5000);
    } catch (error: any) {
      const errorMessage = error.message || '';
      // Map specific errors (already registered or schema cache issues) to a friendly message
      if (
        errorMessage.includes('já está inscrito') || 
        errorMessage.includes('inscricoes_banca_id_ip_address_key') || 
        errorMessage.includes('inscricoes_banca_id_twitch_nick_key') || 
        errorMessage.includes('inscricoes_banca_id_discord_nick_key') || 
        errorMessage.includes('cache') ||
        errorMessage.includes('register_participant')
      ) {
        toast.error('Você já está participando da banca, aguarda.');
      } else {
        toast.error(errorMessage || 'Erro ao realizar inscrição');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-[2.5rem] p-10 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16" />
      
      <div className="mb-10 relative z-10">
        <h2 className="text-3xl font-bold mb-2">Inscrever-se</h2>
        <p className="text-zinc-400 text-sm font-medium">Preencha seus dados para participar do sorteio.</p>
      </div>

      {success ? (
        <div className="py-16 text-center space-y-6 relative z-10">
          <motion.div 
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-emerald-500/10 text-emerald-500 mb-4"
          >
            <CheckCircle2 size={40} />
          </motion.div>
          <h3 className="text-2xl font-bold">Inscrição Confirmada!</h3>
          <p className="text-zinc-400 font-medium">Boa sorte no sorteio. Fique atento aos horários da banca.</p>
          <button 
            onClick={() => setSuccess(false)}
            className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold py-4 rounded-2xl transition-all border border-border"
          >
            Fazer outra inscrição
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-400 ml-1">Selecione a Banca</label>
            <div className="relative">
              <Trophy className="absolute left-4 top-4 text-zinc-500" size={20} />
              <select
                {...register('banca_id')}
                className={cn(
                  "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all appearance-none",
                  errors.banca_id && "border-red-500"
                )}
              >
                <option value="">Escolha uma banca aberta...</option>
                {bancas.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            {errors.banca_id && <p className="text-red-500 text-xs mt-1 ml-1">{errors.banca_id.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-400 ml-1">Nick Twitch</label>
            <div className="relative">
              <User className="absolute left-4 top-4 text-zinc-500" size={20} />
              <input
                {...register('twitch_nick')}
                placeholder="Seu nick na Twitch"
                className={cn(
                  "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                  errors.twitch_nick && "border-red-500"
                )}
              />
            </div>
            {errors.twitch_nick && <p className="text-red-500 text-xs mt-1 ml-1">{errors.twitch_nick.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-400 ml-1">Nick Discord</label>
            <div className="relative">
              <MessageSquare className="absolute left-4 top-4 text-zinc-500" size={20} />
              <input
                {...register('discord_nick')}
                placeholder="Seu nick no Discord"
                className={cn(
                  "w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-primary outline-none transition-all",
                  errors.discord_nick && "border-red-500"
                )}
              />
            </div>
            {errors.discord_nick && <p className="text-red-500 text-xs mt-1 ml-1">{errors.discord_nick.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading || bancas.length === 0}
            className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-xl shadow-primary/30 text-lg uppercase tracking-widest"
          >
            {loading ? (
              <div className="h-6 w-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send size={22} />
                Inscrever-se Agora
              </>
            )}
          </button>
          
          {bancas.length === 0 && (
            <p className="text-center text-xs text-zinc-500 font-bold uppercase tracking-widest">
              Não há bancas abertas no momento.
            </p>
          )}
        </form>
      )}
    </div>
  );
}
