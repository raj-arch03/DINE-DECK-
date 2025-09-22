import React, { useState } from 'react';
import { Flower, Users } from 'lucide-react';

interface TableInputProps {
  onTableSubmit: (tableNumber: number) => void;
}

export const TableInput: React.FC<TableInputProps> = ({ onTableSubmit }) => {
  const [tableNumber, setTableNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(tableNumber, 10);
    
    if (isNaN(num) || num < 1 || num > 50) {
      setError('Please enter a valid table number (1-50)');
      return;
    }
    
    setError('');
    onTableSubmit(num);
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 bg-[#0a0d1f]"
      style={{
        backgroundImage: `
          radial-gradient(circle at top left, rgba(255, 193, 7, 0.05), transparent 40%),
          radial-gradient(circle at bottom right, rgba(255, 193, 7, 0.05), transparent 40%),
          url("data:image/svg+xml,%3csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='%23FFC107' fill-opacity='0.06'%3e%3cpath d='M50 25 C 25 25 25 65 50 65 C 75 65 75 45 50 25 Z M50 30 C 69 30 69 60 50 60 C 31 60 31 30 50 30' /%3e%3cpath d='M5 5 C -20 5 -20 45 5 45 C 30 45 30 25 5 5 Z M5 10 C 24 10 24 40 5 40 C -14 40 -14 10 5 10' /%3e%3cpath d='M95 55 C 70 55 70 95 95 95 C 120 95 120 75 95 55 Z M95 60 C 114 60 114 90 95 90 C 76 90 76 60 95 60' /%3e%3ccircle cx='20' cy='80' r='3'/%3e%3ccircle cx='80' cy='20' r='3'/%3e%3ccircle cx='80' cy='80' r='2'/%3e%3ccircle cx='20' cy='20' r='2'/%3e%3cg fill-opacity='0.07'%3e%3cpath d='M50 10 C 65 5 75 15 70 25 C 65 35 55 30 50 20 C 45 10 40 5 50 10 Z' /%3e%3cpath d='M15 75 L25 60 L35 75 Z' transform='rotate(10 25 67.5)' /%3e%3cpath d='M80 60 C 90 60 95 50 90 45 C 85 40 80 45 80 50 Z' transform='rotate(-15 85 50)' /%3e%3cpath d='M90 45 C 92 42 95 40 93 38 Z' transform='rotate(-15 85 50)' /%3e%3c/g%3e%3c/g%3e%3c/svg%3e")
      `
      }}>
      <div className="bg-slate-900/50 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md border border-amber-500/20 shadow-2xl shadow-black/50">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Flower className="w-12 h-12 text-amber-400 mr-3" />
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              DineDeck
            </h1>
          </div>
          <p className="text-amber-100/70 text-lg">Welcome to our kitchen</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="table" className="block text-white font-medium mb-3 flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Table Number
            </label>
            <input
              type="number"
              id="table"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="Enter your table number"
              className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-amber-500/30 text-white placeholder-amber-100/40 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all duration-300 text-center text-lg"
              min="1"
              max="50"
              required
            />
            {error && (
              <p className="text-red-300 text-sm mt-2 animate-pulse">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-amber-500/30"
          >
            View Menu
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-amber-100/50 text-sm">
            Enter table number to get started
          </p>
        </div>
      </div>
    </div>
  );
};