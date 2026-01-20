
import React, { useState, useEffect, useCallback, useRef } from 'react';

interface SlotMachineProps {
  isSpinning: boolean;
  digitsCount: number;
  maxDigits: number;
  totalTickets: number;
  onFinish: (result: string) => void;
  duration: number;
}

const SlotMachine: React.FC<SlotMachineProps> = ({ isSpinning, digitsCount, maxDigits, totalTickets, onFinish, duration }) => {
  const [displayDigits, setDisplayDigits] = useState<string[]>(Array(maxDigits).fill('0'));
  const timeouts = useRef<number[]>([]);

  useEffect(() => {
    setDisplayDigits(prev => {
      const next = Array(maxDigits).fill('0');
      for (let i = 0; i < Math.min(prev.length, maxDigits); i++) {
        next[next.length - 1 - i] = prev[prev.length - 1 - i];
      }
      return next;
    });
  }, [maxDigits]);
  
  const generateRandomInRange = useCallback(() => {
    if (digitsCount === maxDigits) {
      const val = Math.floor(Math.random() * totalTickets) + 1;
      return val.toString().padStart(maxDigits, '0');
    } else {
      const max = Math.pow(10, digitsCount);
      const val = Math.floor(Math.random() * max);
      return val.toString().padStart(digitsCount, '0');
    }
  }, [digitsCount, totalTickets, maxDigits]);

  const updateDigit = useCallback((idx: number, speed: number, startTime: number) => {
    const elapsed = Date.now() - startTime;
    let nextSpeed = speed;
    
    if (elapsed > duration * 0.6) nextSpeed = 100;
    if (elapsed > duration * 0.8) nextSpeed = 200;
    if (elapsed > duration * 0.9) nextSpeed = 400;

    setDisplayDigits(prev => {
      if (idx >= prev.length) return prev;
      const next = [...prev];
      next[idx] = Math.floor(Math.random() * 10).toString();
      return next;
    });

    if (elapsed < duration - 100) {
      timeouts.current[idx] = window.setTimeout(() => updateDigit(idx, nextSpeed, startTime), nextSpeed);
    }
  }, [duration]);

  useEffect(() => {
    if (isSpinning) {
      const startTime = Date.now();
      timeouts.current.forEach(clearTimeout);
      
      for (let i = 0; i < maxDigits; i++) {
        const isActive = i >= (maxDigits - digitsCount);
        if (isActive) {
          updateDigit(i, 50, startTime);
        } else {
          setDisplayDigits(prev => {
            const next = [...prev];
            if (i < next.length) next[i] = '0';
            return next;
          });
        }
      }

      const finishTimeout = window.setTimeout(() => {
        timeouts.current.forEach(clearTimeout);
        const final = generateRandomInRange();
        const finalPadded = final.padStart(maxDigits, '0');
        setDisplayDigits(finalPadded.split(''));
        onFinish(final);
      }, duration);

      return () => { 
        clearTimeout(finishTimeout); 
        timeouts.current.forEach(clearTimeout); 
      };
    }
  }, [isSpinning, digitsCount, maxDigits, duration, generateRandomInRange, onFinish, updateDigit]);

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="flex flex-row justify-center items-center gap-2 md:gap-4 w-full h-full px-2">
        {displayDigits.map((digit, idx) => {
          const isActive = idx >= (maxDigits - digitsCount);
          return (
            <div 
              key={`${idx}-${maxDigits}`}
              className={`
                relative flex-1 min-w-0 max-w-[140px] h-full max-h-[400px]
                flex items-center justify-center rounded-[15px] md:rounded-[30px]
                transition-all duration-700 overflow-hidden
                ${isActive 
                  ? 'bg-white text-[#8B0000] border-[4px] md:border-[10px] border-[#B8860B] shadow-[0_10px_30px_rgba(184,134,11,0.2)]' 
                  : 'bg-gray-100 text-gray-300 border-[2px] border-gray-200 opacity-60'}
              `}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/5 pointer-events-none"></div>
              <div className="absolute top-1/2 left-0 w-full h-[1px] bg-[#B8860B]/15 -translate-y-1/2"></div>
              
              <span className={`
                ${isSpinning && isActive ? 'animate-digit-spin' : ''} 
                font-header font-black leading-none select-none z-10
                text-[clamp(2.5rem,15vh,10rem)] md:text-[clamp(3rem,20vh,12rem)]
                drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]
              `}>
                {digit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SlotMachine;
