import React, { useState } from 'react';
import { Expense } from '../types';
import { X } from 'lucide-react';

interface ManualEntryProps {
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onClose: () => void;
}

export default function ManualEntry({ onAdd, onClose }: ManualEntryProps) {
  const [product, setProduct] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Other');
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !amount) return;

    onAdd({
      product,
      amount: parseFloat(amount),
      category,
      comment,
      date: new Date().toISOString().split('T')[0]
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-800">Қўлда киритиш</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Нима олдингиз?</label>
            <input 
              type="text" 
              required 
              value={product} 
              onChange={e => setProduct(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" 
              placeholder="Масалан: Нон" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Сумма (сўм)</label>
            <input 
              type="number" 
              required 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" 
              placeholder="5000" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Категория</label>
            <select 
              value={category} 
              onChange={e => setCategory(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            >
              <option value="Food">Озиқ-овқат</option>
              <option value="Transport">Транспорт</option>
              <option value="Shopping">Харидлар</option>
              <option value="Bills">Тўловлар</option>
              <option value="Health">Соғлиқ</option>
              <option value="Entertainment">Кўнгилочар</option>
              <option value="Other">Бошқа</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Изоҳ (ихтиёрий)</label>
            <input 
              type="text" 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" 
              placeholder="Қўшимча маълумот..."
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-indigo-600 text-white rounded-lg py-3 font-medium hover:bg-indigo-700 transition-colors mt-2"
          >
            Қўшиш
          </button>
        </form>
      </div>
    </div>
  );
}
