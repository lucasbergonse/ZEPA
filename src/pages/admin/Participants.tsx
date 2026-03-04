import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  Trash2, 
  Search, 
  Copy, 
  Check, 
  User, 
  MessageSquare,
  Users,
  Trophy,
  X,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { supabase } from '../../lib/supabase';
import { Inscricao, Banca } from '../../types';
import { cn } from '../../lib/utils';
import AdminLayout from '../../components/AdminLayout';

export default function Participants() {
  const [participants, setParticipants] = useState<Inscricao[]>([]);
  const [banca, setBanca] = useState<Banca | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [winner, setWinner] = useState<Inscricao | null>(null);
  const { id } = useParams();

  useEffect(() => {
    fetchData();
  }, [id]);

  async function fetchData() {
    setLoading(true);
    try {
      const [bancaRes, participantsRes] = await Promise.all([
        supabase.from('bancas').select('*').eq('id', id).single(),
        supabase.from('inscricoes').select('*').eq('banca_id', id).order('created_at', { ascending: false })
      ]);

      if (bancaRes.error) throw bancaRes.error;
      if (participantsRes.error) throw participantsRes.error;

      setBanca(bancaRes.data);
      setParticipants(participantsRes.data);
    } catch (error: any) {
      toast.error('Erro ao carregar participantes');
    } finally {
      setLoading(false);
    }
  }

  const deleteParticipant = async (participantId: string) => {
    if (!confirm('Remover este participante?')) return;

    try {
      const { error } = await supabase.from('inscricoes').delete().eq('id', participantId);
      if (error) throw error;
      
      setParticipants(prev => prev.filter(p => p.id !== participantId));
      toast.success('Participante removido');
    } catch (error) {
      toast.error('Erro ao remover participante');
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    toast.success('Copiado para o clipboard');
    setTimeout(() => setCopied(null), 2000);
  };

  const exportToCSV = () => {
    if (participants.length === 0) return;

    const headers = ['Twitch Nick', 'Discord Nick', 'Data de Inscrição'];
    const rows = participants.map(p => [
      `"${p.twitch_nick}"`,
      `"${p.discord_nick}"`,
      `"${new Date(p.created_at).toLocaleString('pt-BR')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `participantes_${banca?.name.replace(/\s+/g, '_').toLowerCase()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const performDraw = () => {
    if (participants.length === 0) {
      toast.error('Nenhum participante para sortear');
      return;
    }

    setIsDrawing(true);
    setWinner(null);

    // Simulate a "drawing" animation
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * participants.length);
      const selectedWinner = participants[randomIndex];
      setWinner(selectedWinner);
      setIsDrawing(false);
      
      // Confetti effect
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00FF00', '#FFFFFF', '#FFD700']
      });

      toast.success('Sorteio realizado!');
    }, 3000);
  };

  const copyAllTwitch = () => {
    if (participants.length === 0) return;
    const nicks = participants.map(p => p.twitch_nick).join(', ');
    navigator.clipboard.writeText(nicks);
    toast.success('Todos os nicks da Twitch copiados!');
  };

  const filteredParticipants = participants.filter(p => 
    p.twitch_nick.toLowerCase().includes(search.toLowerCase()) ||
    p.discord_nick.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout 
      title="Participantes" 
      subtitle={banca ? `${banca.name} • ${participants.length} inscritos` : 'Carregando...'}
      actions={
        <div className="flex items-center gap-3">
          <button 
            onClick={performDraw}
            disabled={participants.length === 0 || isDrawing}
            className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary/20 text-sm"
          >
            <Trophy size={18} />
            Realizar Sorteio
          </button>
          <button 
            onClick={copyAllTwitch}
            disabled={participants.length === 0}
            className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all border border-border text-sm"
          >
            <Copy size={18} />
            Copiar Todos (Twitch)
          </button>
          <button 
            onClick={exportToCSV}
            disabled={participants.length === 0}
            className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all border border-border text-sm"
          >
            <Download size={18} />
            Exportar CSV
          </button>
        </div>
      }
    >
      <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="p-8 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-6 bg-zinc-900/30">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-3.5 text-zinc-500" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por nick..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-border rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-3 text-sm text-zinc-400 bg-zinc-900 px-4 py-2 rounded-xl border border-border">
            <Users size={18} className="text-primary" />
            <span className="font-bold text-zinc-200">{filteredParticipants.length}</span> resultados
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-900/50">
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-zinc-500">Twitch Nick</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-zinc-500">Discord Nick</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-zinc-500">IP</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-zinc-500">Inscrito em</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-zinc-500 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-8 py-6"><div className="h-5 bg-zinc-800 rounded-lg w-full" /></td>
                  </tr>
                ))
              ) : filteredParticipants.length > 0 ? (
                filteredParticipants.map((p, idx) => (
                  <motion.tr 
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-zinc-800/30 transition-colors group"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <User size={16} />
                        </div>
                        <span className="font-bold text-zinc-200">{p.twitch_nick}</span>
                        <button 
                          onClick={() => copyToClipboard(p.twitch_nick, `${p.id}-twitch`)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-primary transition-all"
                          title="Copiar Nick"
                        >
                          {copied === `${p.id}-twitch` ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                          <MessageSquare size={16} />
                        </div>
                        <span className="font-bold text-zinc-200">{p.discord_nick}</span>
                        <button 
                          onClick={() => copyToClipboard(p.discord_nick, `${p.id}-discord`)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-accent transition-all"
                          title="Copiar Nick"
                        >
                          {copied === `${p.id}-discord` ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-sm text-zinc-500 font-mono">
                      {p.ip_address || 'N/A'}
                    </td>
                    <td className="px-8 py-5 text-sm text-zinc-500">
                      {new Date(p.created_at).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => deleteParticipant(p.id)}
                        className="p-2.5 rounded-xl text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-all"
                        title="Remover Participante"
                      >
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center">
                    <div className="bg-zinc-900 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-zinc-600">
                      <Users size={32} />
                    </div>
                    <p className="text-zinc-500 font-medium">Nenhum participante encontrado.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drawing Animation Overlay */}
      <AnimatePresence>
        {isDrawing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md"
          >
            <div className="text-center">
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 text-primary"
              >
                <Trophy size={64} />
              </motion.div>
              <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">Sorteando...</h2>
              <div className="flex gap-2 justify-center">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                    className="w-3 h-3 bg-primary rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Winner Modal */}
      <AnimatePresence>
        {winner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-xl p-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-xl w-full bg-card border-2 border-primary/30 rounded-[3rem] p-12 shadow-2xl shadow-primary/20 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8">
                <button 
                  onClick={() => setWinner(null)}
                  className="p-2 hover:bg-zinc-800 rounded-full text-zinc-500 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/10 blur-[100px] rounded-full" />
              <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-accent/10 blur-[100px] rounded-full" />

              <div className="text-center relative z-10">
                <motion.div
                  initial={{ rotate: -10, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: 'spring', damping: 12 }}
                  className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-primary/40 text-white"
                >
                  <Trophy size={48} />
                </motion.div>

                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-primary mb-4">Temos um vencedor!</h2>
                
                <div className="space-y-6 mb-12">
                  <div>
                    <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-2">Twitch Nick</p>
                    <p className="text-5xl font-black tracking-tighter text-white">{winner.twitch_nick}</p>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 text-zinc-400 font-medium">
                    <MessageSquare size={18} className="text-accent" />
                    <span>Discord: {winner.discord_nick}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => copyToClipboard(winner.twitch_nick, 'winner-copy')}
                    className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all border border-border"
                  >
                    <Copy size={18} />
                    Copiar Nick
                  </button>
                  <button 
                    onClick={performDraw}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
                  >
                    <Sparkles size={18} />
                    Sortear Outro
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
