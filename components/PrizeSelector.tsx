
import React from 'react';
import { PrizeConfig, PrizeType } from '../types';

interface PrizeSelectorProps {
  winsCount: Record<string, number>;
  prizes: PrizeConfig[];
  maxDigits: number;
  currentPrizeId: string;
  setCurrentPrizeId: (id: string) => void;
  disabled: boolean;
}

const PrizeSelector: React.FC<PrizeSelectorProps> = ({ winsCount, prizes, maxDigits, currentPrizeId, setCurrentPrizeId, disabled }) => {
  return (
    <div className="card-panel rounded-[30px] p-6 border border-gray-200 h-full flex flex-col overflow-hidden">
      <h3 className="text-lg md:text-xl font-classic mb-4 text-[#8B0000] flex items-center gap-2 uppercase tracking-widest flex-shrink-0 border-b border-gray-100 pb-2">
        ⚜️ CHỌN GIẢI QUAY
      </h3>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
        {prizes.map((prize) => {
          const actualDigits = prize.type === PrizeType.ALL_DIGITS ? maxDigits : prize.type;
          const currentWins = winsCount[prize.id] || 0;
          const isFull = currentWins >= prize.quantity;
          
          return (
            <button
              key={prize.id}
              disabled={disabled}
              onClick={() => setCurrentPrizeId(prize.id)}
              className={`
                w-full p-4 rounded-[20px] text-left transition-all duration-300 flex justify-between items-center border
                ${currentPrizeId === prize.id 
                  ? 'bg-[#FDFBF7] border-[#B8860B] shadow-md scale-[1.02]' 
                  : isFull 
                    ? 'bg-gray-50 border-gray-100 text-gray-400' 
                    : 'bg-white border-gray-100 text-gray-700 hover:border-gray-300'}
                ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer active:scale-95'}
              `}
            >
              <div className="min-w-0">
                <div className={`text-sm font-bold truncate uppercase font-classic ${currentPrizeId === prize.id ? 'text-[#8B0000]' : ''}`}>
                   {prize.name}
                </div>
                <div className="text-[10px] font-bold opacity-60 uppercase mt-1 font-serif">
                  {actualDigits} số • Đã có: {currentWins}/{prize.quantity}
                </div>
              </div>
              {isFull ? (
                 <span className="text-lg">✓</span>
              ) : currentPrizeId === prize.id && (
                <div className="w-6 h-6 bg-[#B8860B]/10 rounded-full flex items-center justify-center animate-pulse border border-[#B8860B]/30">
                  <div className="w-2 h-2 bg-[#B8860B] rounded-full"></div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PrizeSelector;
