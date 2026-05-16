import React, { useRef } from 'react';
import { Upload, Download } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/client';
import type { Item } from '../../api/client';

const BulkOperations: React.FC = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportMutation = useMutation({
    mutationFn: async () => {
      const res = await api.get('/inventory');
      const items: Item[] = res.data;
      
      const headers = ['SKU', 'Name', 'Category', 'Quantity', 'Price', 'Threshold'];
      const csvContent = [
        headers.join(','),
        ...items.map(i => `${i.sku},${i.name},${i.category},${i.quantity},${i.price},${i.threshold}`)
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
  });

  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      const reader = new FileReader();
      return new Promise((resolve, reject) => {
        reader.onload = async (e) => {
          try {
            const text = e.target?.result as string;
            const rows = text.split('\n').slice(1); // Skip header
            
            for (const row of rows) {
              if (!row.trim()) continue;
              const [sku, name, category, quantity, price, threshold] = row.split(',');
              await api.post('/inventory', {
                sku: sku.trim(),
                name: name.trim(),
                category: category.trim(),
                quantity: parseInt(quantity),
                price: parseFloat(price),
                threshold: parseInt(threshold),
              });
            }
            resolve(true);
          } catch (err) {
            reject(err);
          }
        };
        reader.readAsText(file);
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['logs'] });
      alert('Bulk import complete');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importMutation.mutate(file);
    }
  };

  return (
    <div className="flex gap-4">
      <input 
        type="file" 
        accept=".csv" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />
      <button 
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-border text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all rounded-lg"
      >
        <Upload size={14} /> Import CSV
      </button>
      <button 
        onClick={() => exportMutation.mutate()}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-border text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all rounded-lg"
      >
        <Download size={14} /> Export CSV
      </button>
    </div>
  );
};

export default BulkOperations;
