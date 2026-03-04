import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { supabase } from './lib/supabase';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SetupGuide from './components/SetupGuide';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/admin/Dashboard';
import CreateBanca from './pages/admin/CreateBanca';
import EditBanca from './pages/admin/EditBanca';
import Participants from './pages/admin/Participants';
import Settings from './pages/admin/Settings';

import { Profile } from './types';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isConfigured, setIsConfigured] = useState(true);

  useEffect(() => {
    const fetchProfile = async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (!error && data) {
        setProfile(data);
      } else {
        setProfile(null);
      }
    };

    // Check if Supabase is configured
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!url || !key || url === "" || key === "") {
      setIsConfigured(false);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
      </div>
    );
  }

  if (!isConfigured) {
    return <SetupGuide />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground font-sans flex flex-col">
        <Navbar session={session} profile={profile} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/auth/login" 
              element={!session ? <Login /> : (profile?.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/" />)} 
            />
            <Route 
              path="/auth/sign-up" 
              element={!session ? <SignUp /> : (profile?.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/" />)} 
            />
            <Route path="/auth/forgot-password" element={<ForgotPassword />} />
            <Route path="/auth/reset-password" element={<ResetPassword />} />
            
            {/* Protected Admin Routes */}
            <Route 
              path="/admin/dashboard" 
              element={session && profile?.role === 'admin' ? <Dashboard /> : <Navigate to={session ? "/" : "/auth/login"} />} 
            />
            <Route 
              path="/admin/bancas/novo" 
              element={session && profile?.role === 'admin' ? <CreateBanca /> : <Navigate to={session ? "/" : "/auth/login"} />} 
            />
            <Route 
              path="/admin/bancas/:id/editar" 
              element={session && profile?.role === 'admin' ? <EditBanca /> : <Navigate to={session ? "/" : "/auth/login"} />} 
            />
            <Route 
              path="/admin/bancas/:id/participantes" 
              element={session && profile?.role === 'admin' ? <Participants /> : <Navigate to={session ? "/" : "/auth/login"} />} 
            />
            <Route 
              path="/admin/settings" 
              element={session && profile?.role === 'admin' ? <Settings /> : <Navigate to={session ? "/" : "/auth/login"} />} 
            />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-right" theme="dark" richColors />
      </div>
    </BrowserRouter>
  );
}
