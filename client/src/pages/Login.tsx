import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, User, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(username, password)) {
      setError('Invalid system credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white/5 border border-border p-10 rounded-2xl shadow-2xl backdrop-blur-xl"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary/10 text-primary flex items-center justify-center rounded-2xl mx-auto mb-6 border border-primary/20">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">System Access</h1>
          <p className="text-[10px] text-secondary font-bold uppercase tracking-[0.3em] mt-2">
            Secure Inventory Management // Node Auth
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-secondary flex items-center gap-2">
              <User size={12} /> Username
            </label>
            <input 
              required
              className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="Enter ID"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-secondary flex items-center gap-2">
              <Lock size={12} /> Password
            </label>
            <input 
              type="password"
              required
              className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-lg text-[10px] font-black uppercase tracking-widest"
            >
              <AlertCircle size={14} /> {error}
            </motion.div>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-primary text-black text-xs font-black uppercase tracking-[0.2em] hover:brightness-110 transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/20 mt-8"
          >
            Authenticate Node
          </button>
        </form>

        <div className="mt-10 text-center border-t border-border pt-8">
           <p className="text-[9px] text-secondary font-bold uppercase tracking-widest leading-loose">
             Authorized Personnel Only <br />
             All access attempts are logged to activity stream
           </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
