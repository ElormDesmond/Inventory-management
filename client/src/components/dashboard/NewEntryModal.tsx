import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import { X, Save, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface NewEntryModalProps {
  onClose: () => void;
}

const NewEntryModal: React.FC<NewEntryModalProps> = ({ onClose }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    sku: `SKU-${Math.floor(Math.random() * 10000)}`,
    name: '',
    category: 'General',
    quantity: 0,
    price: 0,
    threshold: 10,
  });

  const mutation = useMutation({
    mutationFn: (data: typeof formData) => api.post('/inventory', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['logs'] });
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-background border border-border w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-border flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-black uppercase tracking-tighter italic">Register New Stock</h2>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Item Name</label>
            <input 
              required
              className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
              placeholder="e.g. Industrial Drill v2"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">SKU Code</label>
              <div className="flex gap-2">
                <input 
                  required
                  className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm font-mono text-primary outline-none"
                  value={formData.sku}
                  readOnly
                />
                <button type="button" onClick={() => setFormData({...formData, sku: `SKU-${Math.floor(Math.random() * 10000)}`})} className="p-3 bg-white/5 border border-border rounded-lg hover:bg-white/10 transition-all">
                  <Zap size={14} className="text-secondary" />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Category</label>
              <select 
                className="w-full bg-background border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option>General</option>
                <option>Electronics</option>
                <option>Hardware</option>
                <option>Software</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Initial Stock</label>
              <input 
                type="number"
                required
                className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Unit Price ($)</label>
              <input 
                type="number"
                step="0.01"
                required
                className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Low Alert</label>
              <input 
                type="number"
                required
                className="w-full bg-white/5 border border-border rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all text-red-400"
                value={formData.threshold}
                onChange={(e) => setFormData({...formData, threshold: parseInt(e.target.value) || 0})}
              />
            </div>
          </div>

          <div className="pt-8">
            <button 
              disabled={mutation.isPending}
              className="w-full py-4 bg-primary text-black text-xs font-black uppercase tracking-[0.2em] hover:brightness-110 transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/10 disabled:opacity-50"
            >
              {mutation.isPending ? 'Syncing...' : <><Save size={16} strokeWidth={3} /> Commit to Database</>}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default NewEntryModal;
