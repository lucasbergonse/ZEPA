import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-zinc-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold graffiti-text text-zinc-500">
              BANCA DO ZEPA
            </span>
          </div>
          
          <div className="flex gap-8 text-sm text-zinc-500">
            <a href="#" className="hover:text-primary transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-primary transition-colors">Privacidade</a>
            <a href="#" className="hover:text-primary transition-colors">Contato</a>
          </div>

          <p className="text-zinc-600 text-xs">
            &copy; {new Date().getFullYear()} Banca do Zepa. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
