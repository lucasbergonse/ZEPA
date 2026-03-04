export interface Profile {
  id: string;
  username: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface Banca {
  id: string;
  admin_id: string;
  name: string;
  date: string;
  start_time: string;
  end_time: string;
  max_participants: number;
  is_open: boolean;
  is_public: boolean;
  created_at: string;
  participant_count?: number;
}

export interface Inscricao {
  id: string;
  banca_id: string;
  twitch_nick: string;
  discord_nick: string;
  ip_address?: string;
  created_at: string;
}
