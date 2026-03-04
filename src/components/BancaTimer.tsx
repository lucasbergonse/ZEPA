import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { Banca } from '../types';
import { supabase } from '../lib/supabase';

interface Props {
  banca: Banca;
  onExpire?: () => void;
}

export default function BancaTimer({ banca, onExpire }: Props) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      
      // Combine date and end_time
      // banca.date is YYYY-MM-DD
      // banca.end_time is HH:MM:SS
      const endDateTime = new Date(`${banca.date}T${banca.end_time}`);
      const startDateTime = new Date(`${banca.date}T${banca.start_time}`);

      if (now < startDateTime) {
        const diff = startDateTime.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`Inicia em: ${hours}h ${minutes}m ${seconds}s`);
        return;
      }

      const diff = endDateTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Encerrada');
        setIsExpired(true);
        if (!isExpired && onExpire) {
          onExpire();
        }
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
    };

    const timer = setInterval(calculateTimeLeft, 1000);
    calculateTimeLeft();

    return () => clearInterval(timer);
  }, [banca, isExpired, onExpire]);

  return (
    <div className={`flex items-center gap-2 text-sm font-bold ${isExpired ? 'text-red-500' : 'text-accent'}`}>
      <Clock size={16} />
      <span>{timeLeft}</span>
    </div>
  );
}
