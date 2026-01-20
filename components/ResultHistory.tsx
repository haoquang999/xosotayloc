
import React from 'react';
import { WinningResult } from '../types';

interface ResultHistoryProps {
  results: WinningResult[];
}

const ResultHistory: React.FC<ResultHistoryProps> = ({ results }) => {
  return (
    <div className="card-panel rounded-[30px] p-6 border border-gray-200 h-full flex flex-col overflow-hidden">
      <h3 className="text-lg md:text-xl font-classic mb-4 text-[#8B0000] flex items-center gap-2 uppercase tracking-widest flex-shrink-0 border-b border-gray-100 pb-2">
        🕊️ DANH SÁCH TRÚNG
      </h3>
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
        {results.length === 0 ? (
          <div className="text-gray-400 text-center py-10 italic text-sm font-serif">Chưa có kết quả quay thưởng...</div>
        ) : (
          results.map((res) => (
            <div 
              key={res.id} 
              className="bg-white border-l-8 border-[#8B0000] p-4 rounded-2xl flex justify-between items-center animate-fadeIn shadow-sm hover:shadow-md transition-all border-r border-t border-b border-gray-200"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-[#8B0000] font-bold uppercase tracking-widest mb-1 font-cambria bg-[#8B0000]/5 px-2 py-0.5 rounded inline-block">
                  {res.prizeName}
                </div>
                <div className="text-4xl font-bold text-gray-900 leading-none tracking-normal font-cambria mt-1">
                  {res.winningNumber}
                </div>
              </div>
              <div className="text-right ml-2">
                <div className="text-[10px] text-gray-500 font-bold px-2 py-1 rounded-full bg-gray-50 border border-gray-100 font-cambria">
                  {new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResultHistory;
