
import React, { useState, useEffect, useRef } from 'react';
import { PrizeConfig, PrizeType } from '../types';

interface ConfigPanelProps {
  currentTotalTickets: number;
  currentPrizes: PrizeConfig[];
  currentBgMusic: string;
  onApply: (total: number, prizes: PrizeConfig[], music: string) => void;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ 
  currentTotalTickets, 
  currentPrizes, 
  currentBgMusic, 
  onApply,
  isExpanded,
  setIsExpanded 
}) => {
  const [draftTotal, setDraftTotal] = useState(currentTotalTickets);
  const [draftPrizes, setDraftPrizes] = useState<PrizeConfig[]>(currentPrizes);
  const [draftMusic, setDraftMusic] = useState(currentBgMusic);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const maxDigits = draftTotal.toString().length;

  useEffect(() => {
    if (!isExpanded) {
      setDraftTotal(currentTotalTickets);
      setDraftPrizes([...currentPrizes]);
      setDraftMusic(currentBgMusic);
    }
  }, [currentTotalTickets, currentPrizes, currentBgMusic, isExpanded]);

  const handleSave = () => {
    onApply(draftTotal, draftPrizes, draftMusic);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setDraftMusic(url);
    }
  };

  const addPrize = () => {
    const newPrize: PrizeConfig = {
      id: Math.random().toString(36).substr(2, 9),
      name: `GIẢI MỚI ${draftPrizes.length + 1}`,
      type: 2,
      quantity: 1
    };
    setDraftPrizes([...draftPrizes, newPrize]);
  };

  const removePrize = (id: string) => {
    if (draftPrizes.length <= 1) return;
    setDraftPrizes(draftPrizes.filter(p => p.id !== id));
  };

  const movePrize = (index: number, direction: 'up' | 'down') => {
    const newPrizes = [...draftPrizes];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < newPrizes.length) {
      [newPrizes[index], newPrizes[newIndex]] = [newPrizes[newIndex], newPrizes[index]];
      setDraftPrizes(newPrizes);
    }
  };

  const updatePrize = (id: string, updates: Partial<PrizeConfig>) => {
    setDraftPrizes(draftPrizes.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  return (
    <div className="bg-white rounded-[25px] border border-[#B8860B]/20 shadow-lg overflow-hidden transition-all duration-300 relative z-50">
      <button 
        onClick={() => setIsExpanded(!isExpanded)} 
        className="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
      >
        <span className="font-bold text-gray-500 uppercase tracking-[0.1em] text-sm md:text-base flex items-center gap-2">
          <span className="text-lg">⚙️</span> Cấu hình hệ thống
        </span>
        <span className={`transition-transform text-[#B8860B] text-lg ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {isExpanded && (
        <div className="p-6 md:p-8 border-t border-gray-100 space-y-8 bg-gray-50/40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">SỐ LƯỢNG VÉ PHÁT HÀNH</label>
              <input 
                type="number" 
                value={draftTotal} 
                onChange={(e) => setDraftTotal(Math.max(1, parseInt(e.target.value) || 0))} 
                className="w-full bg-white border border-gray-300 rounded-xl p-4 font-bold text-3xl text-[#8B0000] focus:ring-4 focus:ring-[#B8860B]/10 outline-none transition-all" 
              />
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest">ÂM THANH NỀN (FILE TỪ MÁY)</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 bg-white border border-gray-300 rounded-xl p-4 text-base font-bold text-gray-600 hover:bg-gray-50 truncate transition-all shadow-sm"
                >
                  {draftMusic ? "🎵 NHẠC ĐÃ CHỌN" : "📁 CHỌN FILE NHẠC..."}
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="audio/*" className="hidden" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
             <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">DANH SÁCH GIẢI THƯỞNG</label>
                <button 
                  onClick={addPrize}
                  className="bg-green-600 text-white px-6 py-2 rounded-xl text-sm font-black uppercase hover:bg-green-700 transition-all shadow-md active:scale-95"
                >
                  + THÊM GIẢI
                </button>
             </div>
             <div className="space-y-4 max-h-[400px] overflow-y-auto pr-3 custom-scrollbar">
               {draftPrizes.map((prize, idx) => (
                  <div key={prize.id} className="grid grid-cols-12 gap-4 bg-white p-5 rounded-2xl border border-gray-200 items-center shadow-md hover:border-[#B8860B]/40 transition-all">
                    <div className="col-span-1 flex flex-col items-center gap-2">
                      <button onClick={() => movePrize(idx, 'up')} disabled={idx === 0} className="text-gray-300 hover:text-[#B8860B] disabled:opacity-0 text-xl">▲</button>
                      <button onClick={() => movePrize(idx, 'down')} disabled={idx === draftPrizes.length - 1} className="text-gray-300 hover:text-[#B8860B] disabled:opacity-0 text-xl">▼</button>
                    </div>
                    <div className="col-span-4">
                      <input 
                        type="text"
                        value={prize.name}
                        onChange={(e) => updatePrize(prize.id, { name: e.target.value.toUpperCase() })}
                        className="w-full bg-gray-50 border border-transparent focus:border-gray-200 rounded-xl p-4 text-base font-bold uppercase text-gray-800 outline-none"
                      />
                    </div>
                    <div className="col-span-3">
                      <select 
                        value={prize.type} 
                        onChange={(e) => updatePrize(prize.id, { type: parseInt(e.target.value) })}
                        className="w-full bg-gray-50 p-4 rounded-xl text-sm font-bold uppercase text-gray-600 border border-transparent outline-none cursor-pointer"
                      >
                        {Array.from({length: maxDigits}, (_, i) => i + 1).map(num => (
                          <option key={num} value={num} className="text-lg">{num} SỐ CUỐI</option>
                        ))}
                        <option value={-1} className="text-lg">TẤT CẢ ({maxDigits} SỐ)</option>
                      </select>
                    </div>
                    <div className="col-span-3 flex items-center justify-end gap-3">
                         <span className="text-xs font-black text-gray-400">SL:</span>
                         <input 
                          type="number" 
                          value={prize.quantity} 
                          onChange={(e) => updatePrize(prize.id, { quantity: Math.max(1, parseInt(e.target.value) || 0) })}
                          className="w-24 bg-gray-50 p-4 rounded-xl text-xl font-bold text-center text-[#8B0000] border border-transparent" 
                        />
                    </div>
                    <div className="col-span-1 text-right">
                       <button onClick={() => removePrize(prize.id)} className="text-gray-300 hover:text-red-500 text-3xl transition-colors p-2">✕</button>
                    </div>
                  </div>
               ))}
             </div>
          </div>
          
          <button 
            onClick={handleSave} 
            className="w-full py-6 bg-[#8B0000] hover:bg-[#A52A2A] text-white font-header text-xl font-bold rounded-2xl shadow-xl uppercase tracking-[0.1em] transition-all border-2 border-[#B8860B]/50 active:scale-[0.98]"
          >
            LƯU VÀ ÁP DỤNG CẤU HÌNH
          </button>
        </div>
      )}
    </div>
  );
};

export default ConfigPanel;
