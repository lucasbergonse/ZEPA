import React from 'react';
import { AlertCircle, ExternalLink } from 'lucide-react';

export default function SetupGuide() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-card border border-border rounded-3xl p-10 shadow-2xl">
        <div className="flex items-center gap-4 mb-8 text-amber-500">
          <div className="p-3 bg-amber-500/10 rounded-2xl">
            <AlertCircle size={32} />
          </div>
          <h1 className="text-3xl font-bold">Configuração Necessária</h1>
        </div>

        <div className="space-y-6 text-zinc-400">
          <p className="text-lg">
            Para que o aplicativo funcione, você precisa conectar seu banco de dados Supabase.
          </p>

          <div className="bg-zinc-950 rounded-2xl p-6 border border-border space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">1</span>
              Configurar Banco de Dados
            </h2>
            <p className="text-sm">
              Execute o script SQL encontrado em <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded">supabase_schema.sql</code> no Editor SQL do seu painel Supabase.
            </p>
          </div>

          <div className="bg-zinc-950 rounded-2xl p-6 border border-border space-y-4">
            <h2 className="text-white font-bold flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-white text-xs flex items-center justify-center">2</span>
              Adicionar Chaves de API
            </h2>
            <p className="text-sm">
              Adicione as seguintes variáveis de ambiente no painel de Segredos (Secrets) do AI Studio:
            </p>
            <ul className="space-y-2 text-xs font-mono">
              <li className="flex justify-between items-center bg-zinc-900 p-2 rounded border border-border">
                <span className="text-zinc-500">VITE_SUPABASE_URL</span>
                <span className="text-primary">Sua URL do Projeto</span>
              </li>
              <li className="flex justify-between items-center bg-zinc-900 p-2 rounded border border-border">
                <span className="text-zinc-500">VITE_SUPABASE_ANON_KEY</span>
                <span className="text-primary">Sua Chave Anônima</span>
              </li>
            </ul>
          </div>

          <div className="pt-4">
            <a 
              href="https://supabase.com/dashboard" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary hover:underline font-bold"
            >
              Ir para o Dashboard do Supabase
              <ExternalLink size={16} />
            </a>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-border">
          <p className="text-xs text-zinc-500 italic">
            Após configurar as chaves, a aplicação irá carregar automaticamente.
          </p>
        </div>
      </div>
    </div>
  );
}
