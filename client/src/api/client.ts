import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:9999/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  price: string;
  threshold: number;
  created_at: string;
  updated_at: string;
}

export interface Log {
  id: string;
  action: string;
  item_id?: string;
  admin_user: string;
  details: {
    String: string;
    Valid: boolean;
  };
  timestamp: string;
}

export interface Analytics {
  total_items: number;
  total_stock: number;
  low_stock_alerts: number;
}

export interface Note {
  id: string;
  content: string;
  is_completed: {
    Bool: boolean;
    Valid: boolean;
  };
  created_at: string;
  updated_at: string;
}
