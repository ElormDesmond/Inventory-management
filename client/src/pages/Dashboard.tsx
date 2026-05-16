import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import type { Analytics, Log, Note } from '../api/client';
import { 
  BarChart3, Box, AlertTriangle, 
  History, ClipboardList, PackagePlus,
  ArrowUpRight, LayoutGrid, Save, LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import InventoryList from '../components/dashboard/InventoryList';
import NewEntryModal from '../components/dashboard/NewEntryModal';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [showInventory, setShowInventory] = useState(false);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [noteContent, setNoteContent] = useState('');

  // Fetch Analytics
  const { data: analytics } = useQuery<Analytics>({
    queryKey: ['analytics'],
    queryFn: async () => {
      const res = await api.get('/analytics');
      return res.data;
    },
    refetchInterval: 5000,
  });

  // Fetch Logs
  const { data: logs } = useQuery<Log[]>({
    queryKey: ['logs'],
    queryFn: async () => {
      const res = await api.get('/logs?limit=10');
      return Array.isArray(res.data) ? res.data : [];
    },
    refetchInterval: 5000,
  });

  // Fetch Notes
  const { data: notes } = useQuery<Note[]>({
    queryKey: ['notes'],
    queryFn: async () => {
      const res = await api.get('/notes');
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  // Note Mutation
  const noteMutation = useMutation({
    mutationFn: (content: string) => api.post('/notes', { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setNoteContent('');
    },
  });

  const handleSaveNote = () => {
    if (noteContent.trim()) {
      noteMutation.mutate(noteContent);
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8">
      <AnimatePresence>
        {showInventory && <InventoryList onClose={() => setShowInventory(false)} />}
        {showNewEntry && <NewEntryModal onClose={() => setShowNewEntry(false)} />}
      </AnimatePresence>

      {/* Header */}
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-black tracking-tighter uppercase italic flex items-center gap-3 text-primary">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center text-black not-italic">I</div>
            Command Center
          </h1>
          <p className="text-secondary text-[10px] font-bold uppercase tracking-[0.3em] mt-2">
            Robust Inventory Management System // v1.0
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowInventory(true)}
            className="px-6 py-3 bg-white/5 border border-border text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-2 rounded-lg"
          >
            <LayoutGrid size={14} /> View Inventory
          </button>
          <button 
            onClick={() => setShowNewEntry(true)}
            className="px-6 py-3 bg-primary text-black text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-primary/20 rounded-lg"
          >
            <PackagePlus size={14} strokeWidth={3} /> New Entry
          </button>
          <button 
            onClick={logout}
            className="px-4 py-3 bg-white/5 border border-border text-secondary hover:text-red-500 hover:border-red-500/50 transition-all rounded-lg"
            title="Secure Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 auto-rows-[minmax(180px,auto)]">
        
        {/* Main Stats */}
        <div className="lg:col-span-2 lg:row-span-1 bg-white/5 border border-border p-8 rounded-xl flex flex-col justify-between group hover:border-primary/50 transition-all shadow-inner">
          <div className="flex justify-between items-start">
            <div className="w-12 h-12 bg-primary/10 text-primary flex items-center justify-center rounded-lg border border-primary/20">
              <BarChart3 size={24} />
            </div>
            <span className="text-[10px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-widest border border-primary/20">LIVE DATA</span>
          </div>
          <div>
            <h3 className="text-secondary text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total System Assets</h3>
            <p className="text-4xl font-black tracking-tighter text-foreground/90">System Operational</p>
          </div>
        </div>

        {/* Total Stock */}
        <div className="bg-white/5 border border-border p-8 rounded-xl group hover:border-primary/50 transition-all">
          <div className="flex justify-between items-start mb-6">
            <div className="w-10 h-10 border border-border flex items-center justify-center rounded-lg text-secondary group-hover:text-primary transition-colors">
              <Box size={20} />
            </div>
          </div>
          <h3 className="text-secondary text-[10px] font-black uppercase tracking-[0.2em] mb-2">Total SKU Stock</h3>
          <p className="text-3xl font-black tracking-tighter text-primary">{analytics?.total_stock || 0}</p>
          <p className="text-[10px] text-secondary mt-2 font-bold uppercase tracking-widest">Across {analytics?.total_items || 0} categories</p>
        </div>

        {/* Low Stock Alert */}
        <div className={`bg-white/5 border p-8 rounded-xl group transition-all ${analytics?.low_stock_alerts ? 'border-red-500/50 shadow-lg shadow-red-500/5' : 'border-border'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className={`w-10 h-10 border border-border flex items-center justify-center rounded-lg ${analytics?.low_stock_alerts ? 'text-red-500 animate-pulse border-red-500/30' : 'text-secondary'}`}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <h3 className="text-secondary text-[10px] font-black uppercase tracking-[0.2em] mb-2">Critical Alerts</h3>
          <p className={`text-3xl font-black tracking-tighter ${analytics?.low_stock_alerts ? 'text-red-500' : 'text-foreground'}`}>
            {analytics?.low_stock_alerts || 0}
          </p>
          <p className="text-[10px] text-secondary mt-2 font-bold uppercase tracking-widest italic">Action required</p>
        </div>

        {/* Activity Logs */}
        <div className="lg:col-span-3 lg:row-span-2 bg-white/5 border border-border rounded-xl overflow-hidden flex flex-col shadow-2xl">
          <div className="p-8 border-b border-border flex justify-between items-center bg-white/[0.02]">
            <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-3 italic text-primary">
              <History size={16} /> System Logs
            </h3>
            <div className="flex gap-2">
               <div className="w-2 h-2 bg-primary rounded-full animate-ping" />
               <span className="text-[8px] font-black uppercase tracking-widest text-primary">Syncing...</span>
            </div>
          </div>
          <div className="flex-grow overflow-y-auto p-4 space-y-1 bg-black/20">
            {logs?.map((log) => (
              <div key={log.id} className="flex items-center gap-6 p-4 hover:bg-white/5 transition-colors group rounded-lg">
                <span className="text-[10px] font-mono text-secondary w-24 flex-shrink-0 opacity-50 italic">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className={`px-2 py-1 text-[8px] font-black rounded-sm uppercase tracking-tighter ${
                  log.action.includes('CREATE') ? 'bg-emerald-500/20 text-emerald-500' : 
                  log.action.includes('UPDATE') ? 'bg-blue-500/20 text-blue-500' : 
                  'bg-red-500/20 text-red-500'
                }`}>
                  {log.action}
                </span>
                <p className="text-xs font-medium flex-grow text-foreground/80">
                  {log.details?.String || 'System Event Recorded'}
                </p>
                <ArrowUpRight size={14} className="text-secondary opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
              </div>
            ))}
            {(!logs || logs.length === 0) && (
              <div className="h-full flex items-center justify-center text-secondary opacity-20 uppercase font-black text-xl italic tracking-tighter">
                No activity detected
              </div>
            )}
          </div>
        </div>

        {/* Admin Notebook */}
        <div className="lg:row-span-2 bg-[#1e293b]/20 border border-border rounded-xl p-8 flex flex-col backdrop-blur-sm shadow-inner">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-3 italic mb-8 text-primary">
            <ClipboardList size={16} /> Admin Notes
          </h3>
          <div className="flex-grow space-y-6 overflow-y-auto scrollbar-hide">
            {notes?.map(note => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                key={note.id} 
                className="space-y-2 group relative border-l-2 border-primary/20 pl-4 py-1"
              >
                <p className="text-xs text-foreground/70 leading-relaxed italic">
                  {note.content}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-black text-secondary uppercase tracking-widest">
                    {new Date(note.created_at).toLocaleDateString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-8 pt-8 border-t border-border/50">
            <textarea 
              placeholder="Record task for later..."
              className="w-full bg-white/5 border border-border rounded-lg p-4 text-xs focus:ring-1 focus:ring-primary outline-none transition-all resize-none h-24 text-foreground/80"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
            <button 
              onClick={handleSaveNote}
              disabled={noteMutation.isPending}
              className="w-full mt-4 py-3 bg-white/5 border border-border text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2 rounded-lg text-primary"
            >
              <Save size={12} /> {noteMutation.isPending ? 'Saving...' : 'Secure Entry'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
