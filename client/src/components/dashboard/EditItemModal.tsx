import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import type { Item } from '../../api/client';
import { X, Save, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

interface EditItemModalProps {
  item: Item;
  onClose: () => void;
}

const EditItemModal: React.FC<EditItemModalProps> = ({ item, onClose }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    sku: item.sku,
    name: item.name,
    category: item.category,
    quantity: item.quantity,
    price: parseFloat(item.price),
    threshold: item.threshold,
  });

  const mutation = useMutation({
    mutationFn: (data: typeof formData) => api.put(`/inventory/${item.id}`, data),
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
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-[#0f172a] border border-[#1e293b] w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-[#1e293b] flex justify-between items-center bg-white/5">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tighter italic text-primary">Modify Record</h2>
            <p className="text-[10px] text-secondary font-bold uppercase tracking-widest mt-1">Editing: {item.sku}</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Item Name</label>
            <input 
              required
              className="w-full bg-white/5 border border-[#1e293b] rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Category</label>
              <select 
                className="w-full bg-[#0f172a] border border-[#1e293b] rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              >
                <option>General</option>
                <option>Electronics</option>
                <option>Hardware</option>
                <option>Software</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Current SKU</label>
              <input 
                className="w-full bg-white/5 border border-[#1e293b] rounded-lg py-3 px-4 text-sm font-mono text-secondary outline-none opacity-50"
                value={formData.sku}
                readOnly
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">In Stock</label>
              <input 
                type="number"
                required
                className="w-full bg-white/5 border border-[#1e293b] rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Price ($)</label>
              <input 
                type="number"
                step="0.01"
                required
                className="w-full bg-white/5 border border-[#1e293b] rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all text-primary"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-secondary">Alert At</label>
              <input 
                type="number"
                required
                className="w-full bg-white/5 border border-[#1e293b] rounded-lg py-3 px-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all text-red-400"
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
              {mutation.isPending ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} strokeWidth={3} />}
              Update Record
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default EditItemModal;
