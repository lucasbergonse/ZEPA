import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Users, Calendar, Clock, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Banca } from '../types';
import { cn, formatDate, formatTime } from '../lib/utils';
import InscriptionForm from '../components/InscriptionForm';

import BancaTimer from '../components/BancaTimer';

export default function Home() {
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [loading, setLoading] = useState(true);

  const handleBancaExpire = async (bancaId: string) => {
    // Update local state immediately for UI responsiveness
    setBancas(prev => prev.map(b => 
      b.id === bancaId ? { ...b, is_open: false } : b
    ));
    
    // Update database to ensure it's closed for everyone
    try {
      await supabase
        .from('bancas')
        .update({ is_open: false })
        .eq('id', bancaId);
    } catch (error) {
      console.error('Error auto-closing banca:', error);
    }
  };

  useEffect(() => {
    async function fetchBancas() {
      const { data, error } = await supabase
        .from('bancas')
        .select('*, inscricoes(count)')
        .eq('is_public', true)
        .order('date', { ascending: true });

      if (error) {
        console.error('Error fetching bancas:', error);
      } else {
        const formattedData = data.map((b: any) => ({
          ...b,
          participant_count: b.inscricoes[0].count
        }));
        setBancas(formattedData);
      }
      setLoading(false);
    }

    fetchBancas();
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Decorative Background Blobs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute top-[10%] right-[-5%] w-[30%] h-[30%] bg-accent/5 blur-[100px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
      <header className="text-center mb-16">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-primary/30 blur-3xl rounded-full" />
            <img 
              src="https://uploadimagem.com//uploads/img_69a746243c3ff.png" 
              alt="Zepa Logo" 
              className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-primary shadow-2xl shadow-primary/40 relative z-10 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
      <img 
        src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/BANCADOZEPA-ZU0XJQE7jGvLB3uoiDKq4n3DeJES4Q.png" 
        alt="Banca do Zepa" 
        className="
           h-40 
           md:h-60 
           w-auto 
           object-contain 
           relative 
           z-10 
           animate-pulseLogo
        "
        referrerPolicy="no-referrer"
    />
        </motion.div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-12">
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold flex items-center gap-3">
                <Trophy className="text-accent" size={28} />
                Bancas Disponíveis
              </h2>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6">
                {[1, 2].map((i) => (
                  <div key={i} className="h-48 bg-card animate-pulse rounded-[2rem] border border-border" />
                ))}
              </div>
            ) : bancas.length > 0 ? (
              <div className="grid grid-cols-1 gap-8">
                {bancas.map((banca, idx) => (
                  <motion.div
                    key={banca.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ y: -8 }}
                    className="bg-card border border-border rounded-[2rem] p-8 relative overflow-hidden group shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all"
                  >
                    <div className="absolute top-0 right-0 p-6 flex flex-col items-end gap-2">
                      <span className={cn(
                        "text-[11px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border",
                        banca.is_open 
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
                          : "bg-red-500/10 text-red-500 border-red-500/20"
                      )}>
                        {banca.is_open ? "Aberta" : "Fechada"}
                      </span>
                      {banca.is_open && (
                        <BancaTimer 
                          banca={banca} 
                          onExpire={() => handleBancaExpire(banca.id)} 
                        />
                      )}
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-6 pr-20 leading-tight">{banca.name}</h3>
                    
                    <div className="space-y-4 text-sm font-medium text-zinc-400">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-primary">
                          <Calendar size={16} />
                        </div>
                        {formatDate(banca.date)}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-primary">
                          <Clock size={16} />
                        </div>
                        {formatTime(banca.start_time)} - {formatTime(banca.end_time)}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-primary">
                          <Users size={16} />
                        </div>
                        {banca.participant_count} / {banca.max_participants} participantes
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-border">
                      <div className="flex items-center justify-between mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <span>Ocupação</span>
                        <span>{Math.round(((banca.participant_count || 0) / banca.max_participants) * 100)}%</span>
                      </div>
                      <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, ((banca.participant_count || 0) / banca.max_participants) * 100)}%` }}
                          className="bg-primary h-full transition-all duration-1000" 
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-32 bg-zinc-900/30 rounded-[3rem] border-2 border-dashed border-border">
                <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto mb-6 text-zinc-600">
                  <Trophy size={40} />
                </div>
                <h3 className="text-xl font-bold text-zinc-300 mb-2">Nenhuma banca disponível</h3>
                <p className="text-zinc-500">Fique atento às nossas redes sociais para novos sorteios.</p>
              </div>
            )}
          </section>
        </div>

        <div>
          <div className="sticky top-24">
            <InscriptionForm bancas={bancas.filter(b => b.is_open)} />
          </div>
        </div>
      </div>
    </div>
  </div>
);
}
