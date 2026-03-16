import React, { useState, useEffect } from 'react';
import { Expense } from './types';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import VoiceInput from './components/VoiceInput';
import ManualEntry from './components/ManualEntry';
import { Mic, Wallet, WifiOff, Plus } from 'lucide-react';

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showManual, setShowManual] = useState(false);
  const [initialBalance, setInitialBalance] = useState<number>(() => {
    const saved = localStorage.getItem('initialBalance');
    return saved ? parseFloat(saved) : 0;
  });

  useEffect(() => {
    const saved = localStorage.getItem('expenses');
    if (saved) {
      try {
        setExpenses(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved expenses", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('initialBalance', initialBalance.toString());
  }, [initialBalance]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleAddExpense = (newExpense: Omit<Expense, 'id'>) => {
    const expense: Expense = {
      ...newExpense,
      id: crypto.randomUUID(),
    };
    setExpenses(prev => [expense, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Овозли Харажатлар</h1>
          </div>
          <button 
            onClick={() => setShowManual(true)}
            className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Қўлда қўшиш</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {isOffline && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3">
            <WifiOff className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-amber-800">Интернет алоқаси йўқ</h3>
              <p className="text-sm text-amber-700 mt-1">
                Овозли киритиш учун интернет керак. Офлайн режимда харажатларни "Қўлда қўшиш" тугмаси орқали киритишингиз мумкин.
              </p>
            </div>
          </div>
        )}

        <div className="mb-8 text-center bg-indigo-50 rounded-xl p-6 border border-indigo-100">
          <h2 className="text-lg font-medium text-indigo-900 mb-2">Қандай ишлайди?</h2>
          <p className="text-indigo-700 text-sm">
            Пастдаги микрофон тугмасини босинг ва харажатингизни айтинг. <br/>
            Масалан: <strong>"Бугун бозордан 50 минг сўмга гўшт олдим"</strong> ёки <strong>"Кеча таксига 20000 сўм тўладим"</strong>.
          </p>
        </div>

        <Dashboard 
          expenses={expenses} 
          initialBalance={initialBalance} 
          setInitialBalance={setInitialBalance} 
        />
        <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} />
      </main>

      {!isOffline && <VoiceInput onExpenseAdded={handleAddExpense} />}
      
      {showManual && (
        <ManualEntry 
          onAdd={handleAddExpense} 
          onClose={() => setShowManual(false)} 
        />
      )}
    </div>
  );
}
