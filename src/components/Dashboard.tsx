import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Expense } from '../types';
import { isToday, isThisMonth, isThisYear, parseISO } from 'date-fns';
import { Edit2, Check } from 'lucide-react';
import clsx from 'clsx';

interface DashboardProps {
  expenses: Expense[];
  initialBalance: number;
  setInitialBalance: (balance: number) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

type FilterType = 'daily' | 'monthly' | 'yearly' | 'all';

export default function Dashboard({ expenses, initialBalance, setInitialBalance }: DashboardProps) {
  const [filter, setFilter] = useState<FilterType>('monthly');
  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState(initialBalance.toString());

  const handleSaveBalance = () => {
    const newBalance = parseFloat(balanceInput);
    if (!isNaN(newBalance)) {
      setInitialBalance(newBalance);
    }
    setIsEditingBalance(false);
  };

  const filteredExpenses = expenses.filter(expense => {
    try {
      const date = parseISO(expense.date);
      if (filter === 'daily') return isToday(date);
      if (filter === 'monthly') return isThisMonth(date);
      if (filter === 'yearly') return isThisYear(date);
      return true;
    } catch (e) {
      return true;
    }
  });

  const periodTotal = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  const allTimeTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const currentBalance = initialBalance - allTimeTotal;

  const categoryData = filteredExpenses.reduce((acc, expense) => {
    const existing = acc.find(item => item.name === expense.category);
    if (existing) {
      existing.value += expense.amount;
    } else {
      acc.push({ name: expense.category, value: expense.amount });
    }
    return acc;
  }, [] as { name: string, value: number }[]);

  const filterLabels = {
    daily: 'Кунлик',
    monthly: 'Ойлик',
    yearly: 'Йиллик',
    all: 'Барчаси'
  };

  return (
    <div>
      {/* Balance Card */}
      <div className="bg-indigo-600 text-white rounded-2xl p-6 mb-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-indigo-100 font-medium">Жорий баланс</h2>
            <button 
              onClick={() => {
                if (isEditingBalance) {
                  handleSaveBalance();
                } else {
                  setBalanceInput(initialBalance.toString());
                  setIsEditingBalance(true);
                }
              }}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              {isEditingBalance ? <Check className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            </button>
          </div>
          
          {isEditingBalance ? (
            <div className="flex items-center space-x-2">
              <input 
                type="number" 
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveBalance()}
                className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-2xl font-bold text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 w-full max-w-[200px]"
                autoFocus
              />
              <span className="text-xl">сўм</span>
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="text-4xl font-bold tracking-tight">
                {currentBalance.toLocaleString('uz-UZ')} сўм
              </div>
              <div className="text-indigo-200 text-sm mt-1">
                Бошланғич маблағ: {initialBalance.toLocaleString('uz-UZ')} сўм
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
        <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
          {(Object.keys(filterLabels) as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                filter === f 
                  ? "bg-indigo-100 text-indigo-700" 
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              )}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-500 mb-1">
            {filterLabels[filter]} харажатлар
          </h3>
          <div className="text-3xl font-bold text-slate-800">
            {periodTotal.toLocaleString('uz-UZ')} сўм
          </div>
        </div>

        {filteredExpenses.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value.toLocaleString('uz-UZ')} сўм`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-center text-slate-500 py-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Ушбу давр учун харажатлар йўқ.
          </div>
        )}
      </div>
    </div>
  );
}
