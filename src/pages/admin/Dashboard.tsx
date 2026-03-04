import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Plus, 
  Users, 
  Calendar, 
  Clock, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Edit, 
  Trash2, 
  BarChart3,
  Search
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';
import { Banca } from '../../types';
import { cn, formatDate, formatTime } from '../../lib/utils';
import AdminLayout from '../../components/AdminLayout';
import BancaTimer from '../../components/BancaTimer';

export default function Dashboard() {
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, open: 0, participants: 0 });
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('bancas')
        .select('*, inscricoes(count)')
        .eq('admin_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData = data.map((b: any) => ({
        ...b,
        participant_count: b.inscricoes[0].count
      }));

      setBancas(formattedData);
      
      const totalParticipants = formattedData.reduce((acc, curr) => acc + (curr.participant_count || 0), 0);
      setStats({
        total: formattedData.length,
        open: formattedData.filter(b => b.is_open).length,
        participants: totalParticipants
      });
    } catch (error: any) {
      toast.error('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }

  const toggleStatus = async (id: string, field: 'is_open' | 'is_public', currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('bancas')
        .update({ [field]: !currentValue })
        .eq('id', id);

      if (error) throw error;
      
      setBancas(prev => prev.map(b => b.id === id ? { ...b, [field]: !currentValue } : b));
      toast.success('Status atualizado');
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const deleteBanca = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta banca? Todas as inscrições serão perdidas.')) return;

    try {
      const { error } = await supabase.from('bancas').delete().eq('id', id);
      if (error) throw error;
      
      setBancas(prev => prev.filter(b => b.id !== id));
      toast.success('Banca excluída');
    } catch (error) {
      toast.error('Erro ao excluir banca');
    }
  };

  const handleBancaExpire = async (bancaId: string) => {
    setBancas(prev => prev.map(b => 
      b.id === bancaId ? { ...b, is_open: false } : b
    ));
    
    try {
      await supabase
        .from('bancas')
        .update({ is_open: false })
        .eq('id', bancaId);
    } catch (error) {
      console.error('Error auto-closing banca:', error);
    }
  };

  const filteredBancas = bancas.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout 
      title="Dashboard" 
      subtitle="Gerencie suas bancas e acompanhe as inscrições."
      actions={
        <Link 
          to="/admin/bancas/novo" 
          className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all text-sm"
        >
          <Plus size={18} />
          Nova Banca
        </Link>
      }
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        {[
          { label: 'Total de Bancas', value: stats.total, icon: Calendar, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Bancas Abertas', value: stats.open, icon: Unlock, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Total Inscritos', value: stats.participants, icon: Users, color: 'text-accent', bg: 'bg-accent/10' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border p-6 rounded-3xl flex items-center gap-6 shadow-sm"
          >
            <div className={cn("p-4 rounded-2xl", stat.bg)}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <div>
              <p className="text-sm text-zinc-500 font-medium">{stat.label}</p>
              <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bancas Section */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="text-primary" size={20} />
            Suas Bancas
          </h2>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 text-zinc-500" size={18} />
            <input 
              type="text" 
              placeholder="Buscar banca pelo nome..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-border rounded-xl pl-11 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-28 bg-card animate-pulse rounded-3xl border border-border" />)}
          </div>
        ) : filteredBancas.length > 0 ? (
          <div className="space-y-4">
            {filteredBancas.map((banca, idx) => (
              <motion.div
                key={banca.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-card border border-border p-6 rounded-3xl flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-primary/40 transition-all group shadow-sm"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{banca.name}</h3>
                    <div className="flex gap-2">
                      <span className={cn(
                        "text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider",
                        banca.is_open ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                      )}>
                        {banca.is_open ? "Aberta" : "Fechada"}
                      </span>
                      {banca.is_open && (
                        <BancaTimer 
                          banca={banca} 
                          onExpire={() => handleBancaExpire(banca.id)} 
                        />
                      )}
                      <span className={cn(
                        "text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider",
                        banca.is_public ? "bg-blue-500/10 text-blue-500" : "bg-zinc-500/10 text-zinc-500"
                      )}>
                        {banca.is_public ? "Pública" : "Privada"}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 text-sm text-zinc-500">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-zinc-600" />
                      {formatDate(banca.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-zinc-600" />
                      {formatTime(banca.start_time)} - {formatTime(banca.end_time)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-zinc-600" />
                      <span className="font-bold text-zinc-300">{banca.participant_count}</span> / {banca.max_participants} inscritos
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button 
                    onClick={() => toggleStatus(banca.id, 'is_open', banca.is_open)}
                    title={banca.is_open ? "Fechar Inscrições" : "Abrir Inscrições"}
                    className={cn(
                      "p-3 rounded-2xl border transition-all",
                      banca.is_open ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20" : "bg-zinc-800 border-border text-zinc-400 hover:bg-zinc-700"
                    )}
                  >
                    {banca.is_open ? <Unlock size={20} /> : <Lock size={20} />}
                  </button>
                  <button 
                    onClick={() => toggleStatus(banca.id, 'is_public', banca.is_public)}
                    title={banca.is_public ? "Tornar Privada" : "Tornar Pública"}
                    className={cn(
                      "p-3 rounded-2xl border transition-all",
                      banca.is_public ? "bg-blue-500/10 border-blue-500/20 text-blue-500 hover:bg-blue-500/20" : "bg-zinc-800 border-border text-zinc-400 hover:bg-zinc-700"
                    )}
                  >
                    {banca.is_public ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                  <div className="h-10 w-px bg-border mx-1 hidden lg:block" />
                  <Link 
                    to={`/admin/bancas/${banca.id}/participantes`}
                    className="p-3 rounded-2xl bg-zinc-800 border border-border text-zinc-400 hover:bg-zinc-700 hover:text-white transition-all"
                    title="Ver Participantes"
                  >
                    <Users size={20} />
                  </Link>
                  <Link 
                    to={`/admin/bancas/${banca.id}/editar`}
                    className="p-3 rounded-2xl bg-zinc-800 border border-border text-zinc-400 hover:bg-zinc-700 hover:text-white transition-all"
                    title="Editar"
                  >
                    <Edit size={20} />
                  </Link>
                  <button 
                    onClick={() => deleteBanca(banca.id)}
                    className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 transition-all"
                    title="Excluir"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-card/30 rounded-[2.5rem] border border-dashed border-border">
            <div className="bg-zinc-900 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-zinc-600">
              <Calendar size={40} />
            </div>
            <h3 className="text-xl font-bold mb-2">Nenhuma banca encontrada</h3>
            <p className="text-zinc-500 mb-8">Você ainda não criou nenhuma banca para gerenciar.</p>
            <Link 
              to="/admin/bancas/novo" 
              className="bg-primary hover:bg-primary/90 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 transition-all inline-flex items-center gap-2"
            >
              <Plus size={20} />
              Criar minha primeira banca
            </Link>
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
