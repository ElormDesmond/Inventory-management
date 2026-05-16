import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import type { Item } from '../../api/client';
import { 
  Search, Filter, 
  Trash2, Edit3, X, Check,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BulkOperations from './BulkOperations';
import EditItemModal from './EditItemModal';

interface InventoryListProps {
  onClose: () => void;
}

const InventoryList: React.FC<InventoryListProps> = ({ onClose }) => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchParams] = useState('');
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  const { data: items } = useQuery<Item[]>({
    queryKey: ['items'],
    queryFn: async () => {
      const res = await api.get('/inventory');
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['logs'] });
    },
  });

  const filteredItems = items?.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <AnimatePresence>
        {editingItem && (
          <EditItemModal 
            item={editingItem} 
            onClose={() => setEditingItem(null)} 
          />
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
      >
        <motion.div 
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-background border border-border w-full max-w-6xl h-full max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Modal Header */}
          <div className="p-8 border-b border-border flex justify-between items-center bg-white/5">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tighter italic text-primary">System Inventory</h2>
              <p className="text-[10px] text-secondary font-bold uppercase tracking-widest mt-1">Full SKU Database Control</p>
            </div>
            <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Toolbar */}
          <div className="p-6 border-b border-border flex justify-between items-center bg-white/[0.02] gap-8">
            <div className="flex gap-4 flex-grow max-w-2xl">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary" size={16} />
                <input 
                  type="text" 
                  placeholder="Search by SKU or Item Name..."
                  className="w-full bg-white/5 border border-border rounded-lg py-3 pl-12 pr-4 text-sm focus:ring-1 focus:ring-primary outline-none transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchParams(e.target.value)}
                />
              </div>
              <button className="px-6 py-3 border border-border flex items-center gap-2 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all rounded-lg">
                <Filter size={14} /> Filter
              </button>
            </div>
            <BulkOperations />
          </div>

          {/* Table */}
          <div className="flex-grow overflow-auto p-6">
            <table className="w-full text-left">
              <thead className="text-[10px] font-black uppercase tracking-[0.2em] text-secondary sticky top-0 bg-background pb-4 z-10">
                <tr>
                  <th className="px-4 py-4 border-b border-border">SKU / ID</th>
                  <th className="px-4 py-4 border-b border-border">Item Name</th>
                  <th className="px-4 py-4 border-b border-border">Category</th>
                  <th className="px-4 py-4 border-b border-border text-right">Stock</th>
                  <th className="px-4 py-4 border-b border-border text-right">Price</th>
                  <th className="px-4 py-4 border-b border-border text-center">Status</th>
                  <th className="px-4 py-4 border-b border-border text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems?.map((item) => (
                  <tr key={item.id} className="text-sm group hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-6">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[10px] text-primary">{item.sku}</span>
                        <div className="flex gap-[1px] h-3 opacity-30 group-hover:opacity-60 transition-opacity">
                          {item.sku.split('').map((char, i) => (
                            <div key={i} className="bg-primary w-[2px]" style={{ height: `${(char.charCodeAt(0) % 5) + 5}px` }} />
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-6 font-bold">{item.name}</td>
                    <td className="px-4 py-6 text-xs text-secondary uppercase font-bold tracking-widest">{item.category}</td>
                    <td className="px-4 py-6 text-right font-black">{item.quantity}</td>
                    <td className="px-4 py-6 text-right font-mono text-primary">${item.price}</td>
                    <td className="px-4 py-6 text-center">
                      {item.quantity <= item.threshold ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 text-[10px] font-black uppercase rounded-full">
                          <AlertCircle size={10} /> Low
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-full">
                          <Check size={10} /> Healthy
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setEditingItem(item)}
                          className="p-2 hover:text-primary transition-colors"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button 
                          onClick={() => deleteMutation.mutate(item.id)}
                          className="p-2 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default InventoryList;
