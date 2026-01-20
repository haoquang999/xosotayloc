
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { PrizeType, PrizeConfig, WinningResult } from './types';
import SlotMachine from './components/SlotMachine';
import PrizeSelector from './components/PrizeSelector';
import ResultHistory from './components/ResultHistory';
import ConfigPanel from './components/ConfigPanel';

const DEFAULT_PRIZES: PrizeConfig[] = [
  { id: '1', name: 'GIẢI KHUYẾN KHÍCH', type: 2, quantity: 5 },
  { id: '2', name: 'GIẢI BA', type: 3, quantity: 3 },
  { id: '3', name: 'GIẢI ĐẶC BIỆT', type: -1, quantity: 1 },
];

const WIN_MUSIC = 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3';
const SPIN_DURATION = 12000;

const App: React.FC = () => {
  const [totalTickets, setTotalTickets] = useState<number>(5000);
  const [prizes, setPrizes] = useState<PrizeConfig[]>(DEFAULT_PRIZES);
  const [currentPrizeId, setCurrentPrizeId] = useState<string>(DEFAULT_PRIZES[0].id);
  const [results, setResults] = useState<WinningResult[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [bgMusicUrl, setBgMusicUrl] = useState<string>('');
  const [isConfigExpanded, setIsConfigExpanded] = useState(false);
  
  const winsCount = useMemo(() => {
    const counts: Record<string, number> = {};
    prizes.forEach(p => {
      counts[p.id] = results.filter(r => r.prizeId === p.id).length;
    });
    return counts;
  }, [results, prizes]);

  const lotteryAudioRef = useRef<HTMLAudioElement | null>(null);
  const winAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  const maxDigits = useMemo(() => totalTickets.toString().length, [totalTickets]);

  const currentPrize = useMemo(() => {
    const prize = prizes.find(p => p.id === currentPrizeId) || prizes[0];
    if (!prize) return { id: 'default', name: 'CHƯA CHỌN GIẢI', type: 2, quantity: 0, actualDigits: 2 };
    return {
      ...prize,
      actualDigits: prize.type === -1 ? maxDigits : Math.min(prize.type, maxDigits)
    };
  }, [prizes, currentPrizeId, maxDigits]);

  const isCurrentPrizeFull = useMemo(() => {
    if (!currentPrize.id) return true;
    return (winsCount[currentPrizeId] || 0) >= currentPrize.quantity;
  }, [winsCount, currentPrizeId, currentPrize]);

  useEffect(() => {
    if (lotteryAudioRef.current) { 
      lotteryAudioRef.current.pause(); 
      lotteryAudioRef.current = null; 
    }
    if (bgMusicUrl) {
      lotteryAudioRef.current = new Audio(bgMusicUrl);
      lotteryAudioRef.current.loop = true;
    }
    if (!winAudioRef.current) winAudioRef.current = new Audio(WIN_MUSIC);
    
    return () => {
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    };
  }, [bgMusicUrl]);

  const handleStartSpin = () => {
    if (isSpinning || isCurrentPrizeFull) return;
    setIsSpinning(true);
    
    if (lotteryAudioRef.current) {
      lotteryAudioRef.current.volume = 1.0;
      lotteryAudioRef.current.play().catch(() => {});

      const startTime = Date.now();
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      
      fadeIntervalRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        if (elapsed > SPIN_DURATION * 0.7 && lotteryAudioRef.current) {
          const progress = (elapsed - SPIN_DURATION * 0.7) / (SPIN_DURATION * 0.3);
          const newVolume = Math.max(0.1, 1.0 - progress);
          lotteryAudioRef.current.volume = newVolume;
        }
        if (elapsed >= SPIN_DURATION) {
          if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
        }
      }, 100);
    }
  };

  const handleFinishSpin = (winningNumber: string) => {
    setIsSpinning(false);
    if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    if (lotteryAudioRef.current) lotteryAudioRef.current.pause();
    if (winAudioRef.current) { 
      winAudioRef.current.currentTime = 0; 
      winAudioRef.current.play().catch(() => {}); 
    }

    const newResult: WinningResult = {
      id: Math.random().toString(36).substr(2, 9),
      prizeId: currentPrize.id,
      prizeName: currentPrize.name,
      winningNumber,
      timestamp: Date.now(),
    };
    setResults(prev => [newResult, ...prev]);
  };

  const handleApplyConfig = (newTotal: number, newPrizes: PrizeConfig[], newMusic: string) => {
    setTotalTickets(newTotal);
    setPrizes(newPrizes);
    setBgMusicUrl(newMusic);
    if (!newPrizes.find(p => p.id === currentPrizeId)) {
      if (newPrizes.length > 0) setCurrentPrizeId(newPrizes[0].id);
    }
    setIsConfigExpanded(false);
  };

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden p-2 md:p-4 bg-transparent">
      <header className="text-center mb-2 flex-shrink-0 relative z-10">
        <h1 className="text-3xl md:text-6xl font-header text-[#8B0000] uppercase tracking-[0.2em] drop-shadow-sm leading-tight">
          GIÁO XỨ TÂY LỘC
        </h1>
        <div className="flex items-center justify-center gap-4 mt-1">
           <div className="h-[1px] w-12 md:w-24 bg-[#B8860B]/40"></div>
           <p className="text-[#8B0000] font-classic text-sm md:text-xl tracking-[0.3em] uppercase font-bold italic opacity-95">
             XỔ SỐ MỪNG XUÂN
           </p>
           <div className="h-[1px] w-12 md:w-24 bg-[#B8860B]/40"></div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 relative z-10">
        <section className={`lg:col-span-9 flex flex-col gap-4 min-h-0 pr-1 custom-scrollbar ${isConfigExpanded ? 'overflow-y-auto' : 'overflow-hidden'}`}>
          <div className={`flex-shrink-0 ${isConfigExpanded ? 'h-[350px]' : 'flex-1'} card-panel rounded-[30px] gold-border-double flex flex-col items-center p-4 min-h-[400px] transition-all duration-500`}>
            <div className="text-center mb-2 flex-shrink-0">
              <div className={`inline-block px-10 py-2 rounded-full mb-2 transition-all duration-700 ${isCurrentPrizeFull ? 'bg-gray-200 shadow-inner' : 'bg-[#8B0000] shadow-xl'}`}>
                <h2 className="text-xl md:text-3xl font-header uppercase text-white leading-none tracking-wider">
                   {currentPrize.name} {isCurrentPrizeFull && "✓"}
                </h2>
              </div>
              <div className="text-xs md:text-lg font-bold text-gray-500 uppercase tracking-[0.25em] block font-classic">
                LẤY <span className="text-[#8B0000] font-black">{currentPrize.actualDigits}</span> SỐ CUỐI • ĐÃ QUAY: <span className="text-[#8B0000] font-black">{winsCount[currentPrizeId] || 0}</span>/{currentPrize.quantity}
              </div>
            </div>

            <div className="flex-1 w-full flex items-center justify-center min-h-0 overflow-hidden py-2">
              <SlotMachine 
                  isSpinning={isSpinning}
                  digitsCount={currentPrize.actualDigits}
                  maxDigits={maxDigits}
                  totalTickets={totalTickets}
                  onFinish={handleFinishSpin}
                  duration={SPIN_DURATION} 
              />
            </div>

            <div className="mt-2 flex flex-col items-center gap-2 w-full flex-shrink-0 mb-2">
              <button
                onClick={handleStartSpin}
                disabled={isSpinning || isCurrentPrizeFull}
                className={`
                  church-btn-primary px-12 py-3 md:px-24 md:py-4 rounded-full text-xl md:text-3xl font-header uppercase tracking-[0.1em]
                  ${(isSpinning || isCurrentPrizeFull) ? 'opacity-30 cursor-not-allowed grayscale' : 'hover:scale-105 active:scale-95'}
                `}
              >
                {isSpinning ? 'ĐANG QUAY...' : isCurrentPrizeFull ? 'ĐÃ ĐỦ SỐ' : 'QUAY SỐ'}
              </button>
            </div>
          </div>

          <div className="flex-shrink-0 pb-10">
            <ConfigPanel 
              currentTotalTickets={totalTickets} 
              currentPrizes={prizes} 
              currentBgMusic={bgMusicUrl} 
              onApply={handleApplyConfig}
              isExpanded={isConfigExpanded}
              setIsExpanded={setIsConfigExpanded}
            />
          </div>
        </section>

        <aside className="lg:col-span-3 flex flex-col gap-4 min-h-0 overflow-hidden">
          <div className="flex-[0.4] min-h-0 shadow-sm">
            {/* FIX: Use setCurrentPrizeId directly. The conditional (isSpinning ? currentPrizeId : setCurrentPrizeId) was causing a type mismatch between string and function. */}
            <PrizeSelector winsCount={winsCount} prizes={prizes} maxDigits={maxDigits} currentPrizeId={currentPrizeId} setCurrentPrizeId={setCurrentPrizeId} disabled={isSpinning} />
          </div>
          <div className="flex-[0.6] min-h-0 shadow-sm">
            <ResultHistory results={results} />
          </div>
        </aside>
      </main>
    </div>
  );
};

export default App;
