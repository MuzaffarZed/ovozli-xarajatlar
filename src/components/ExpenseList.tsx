import React from 'react';
import { Expense } from '../types';
import { format } from 'date-fns';
import { ShoppingBag, Coffee, Car, Home, HeartPulse, MoreHorizontal, FileText } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  Food: <Coffee className="w-5 h-5 text-orange-500" />,
  Transport: <Car className="w-5 h-5 text-blue-500" />,
  Shopping: <ShoppingBag className="w-5 h-5 text-pink-500" />,
  Bills: <Home className="w-5 h-5 text-indigo-500" />,
  Health: <HeartPulse className="w-5 h-5 text-red-500" />,
  Entertainment: <FileText className="w-5 h-5 text-purple-500" />,
  Other: <MoreHorizontal className="w-5 h-5 text-slate-500" />,
};

export default function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">Сўнгги харажатлар</h2>
      
      {expenses.length === 0 ? (
        <p className="text-slate-500 text-center py-4">Харажатлар рўйхати бўш.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {expenses.map((expense) => (
            <li key={expense.id} className="py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-slate-50 rounded-full">
                  {categoryIcons[expense.category] || categoryIcons.Other}
                </div>
                <div>
                  <p className="font-medium text-slate-800">{expense.product}</p>
                  <div className="flex items-center space-x-2 text-sm text-slate-500">
                    <span>{format(new Date(expense.date), 'dd.MM.yyyy')}</span>
                    {expense.comment && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-[120px]">{expense.comment}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-semibold text-slate-800">
                  -{expense.amount.toLocaleString('uz-UZ')} сўм
                </span>
                <button 
                  onClick={() => onDelete(expense.id)}
                  className="text-xs text-red-500 hover:underline mt-1"
                >
                  Ўчириш
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
