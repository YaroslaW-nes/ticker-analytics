import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, TrendingUp, AlertTriangle, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type GameStatus = 'idle' | 'flying' | 'crashed' | 'cashed_out';

const FLAVOR_TEXT = [
  "JACKED TO THE TITS!",
  "SHORT SQUEEZE INCOMING",
  "THIS IS A BUBBLE",
  "GUH",
  "MARGIN CALL AVERTED",
  "DIAMOND HANDS ONLY",
  "I'M NOT LEAVING!",
  "THEY'RE FEELING THE PAIN"
];

export function RocketMinigame() {
  const [status, setStatus] = useState<GameStatus>('idle');
  const [multiplier, setMultiplier] = useState(1.00);
  const [crashPoint, setCrashPoint] = useState(0);
  const [cashOutValue, setCashOutValue] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [flavor, setFlavor] = useState("");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startLevel = () => {
    setStatus('flying');
    setMultiplier(1.00);
    setCashOutValue(0);
    setFlavor(FLAVOR_TEXT[Math.floor(Math.random() * FLAVOR_TEXT.length)]);
    
    // Random crash point between 1.1 and 10.0 (skewed towards lower values like real crash games)
    const random = Math.random();
    const point = 1 + Math.pow(random, 2) * 9;
    setCrashPoint(point);
  };

  useEffect(() => {
    if (status === 'flying') {
      timerRef.current = setInterval(() => {
        setMultiplier((prev) => {
          const next = prev + 0.01 * (1 + prev * 0.1); // Acceleration
          if (next >= crashPoint) {
            setStatus('crashed');
            clearInterval(timerRef.current!);
            return prev;
          }
          return next;
        });
      }, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, crashPoint]);

  const handleCashOut = () => {
    if (status === 'flying') {
      setStatus('cashed_out');
      setCashOutValue(multiplier);
      if (multiplier > highScore) setHighScore(multiplier);
      clearInterval(timerRef.current!);
    }
  };

  return (
    <div className="w-full border-2 border-primary bg-black p-6 relative overflow-hidden mt-12 mb-12 shadow-[0_0_30px_rgba(0,255,0,0.1)]">
      <div className="flex justify-between items-center mb-6 border-b border-primary/30 pb-2">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Rocket className="w-5 h-5 text-primary" />
          TERMINAL_RACE: TO_THE_MOON
        </h3>
        <div className="text-primary/60 flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Trophy className="w-4 h-4" />
            BEST: {highScore.toFixed(2)}x
          </span>
        </div>
      </div>

      <div className="relative h-64 bg-primary/5 border border-primary/20 flex flex-col items-center justify-center overflow-hidden">
        {/* Sky/Space elements */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={status === 'flying' ? { y: [0, 500] } : {}}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <Rocket className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
              <Button 
                onClick={startLevel}
                className="font-bold text-xl px-12 py-6 bg-primary text-black hover:bg-primary/90 rounded-none border-b-4 border-primary/70"
              >
                LAUNCH_LIQUIDITY
              </Button>
              <p className="mt-4 text-xs opacity-50">WARNING: HIGH VOLATILITY AREA</p>
            </motion.div>
          )}

          {status === 'flying' && (
            <motion.div
              key="flying"
              className="text-center"
            >
              <motion.div
                animate={{ 
                  y: [0, -5, 0],
                  rotate: multiplier > 5 ? [-1, 1, -1] : 0
                }}
                transition={{ duration: 0.1, repeat: Infinity }}
                className="relative mb-4"
              >
                <Rocket className="w-20 h-20 text-primary mx-auto" />
                <motion.div 
                  className="absolute top-full left-1/2 -translate-x-1/2 w-4 h-12 bg-gradient-to-b from-orange-500 to-transparent blur-sm"
                  animate={{ scaleY: [1, 1.5, 1] }}
                />
              </motion.div>
              <div className="text-6xl font-black text-primary drop-shadow-[0_0_10px_rgba(0,255,0,0.5)]">
                {multiplier.toFixed(2)}x
              </div>
              <p className="text-primary animate-pulse font-bold mt-2">{flavor}</p>
              <Button 
                onClick={handleCashOut}
                variant="outline"
                className="mt-6 border-2 border-primary text-primary hover:bg-primary hover:text-black rounded-none transition-all px-8 py-4 font-bold"
              >
                CASH_OUT_NOW
              </Button>
            </motion.div>
          )}

          {status === 'crashed' && (
            <motion.div
              key="crashed"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <div className="relative inline-block mb-4">
                <AlertTriangle className="w-24 h-24 text-red-500 animate-bounce" />
                <div className="absolute inset-0 bg-red-500 blur-2xl opacity-20" />
              </div>
              <h4 className="text-4xl font-black text-red-500 mb-2 italic">LIQUIDATED_!!</h4>
              <p className="text-xl mb-6 font-bold">MULT_FROZEN_AT: {multiplier.toFixed(2)}x</p>
              <Button 
                onClick={startLevel}
                className="bg-red-500 text-white hover:bg-red-600 rounded-none px-8"
              >
                TRY_REVENGE_TRADE
              </Button>
            </motion.div>
          )}

          {status === 'cashed_out' && (
            <motion.div
              key="cashed_out"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-center"
            >
              <TrendingUp className="w-20 h-20 text-green-500 mx-auto mb-4" />
              <h4 className="text-4xl font-black text-green-500 mb-2">PROFIT_SECURED</h4>
              <p className="text-2xl mb-6 font-bold">EXIT_VALUE: {cashOutValue.toFixed(2)}x</p>
              <Button 
                onClick={startLevel}
                className="bg-green-500 text-white hover:bg-green-600 rounded-none px-8"
              >
                GO_AGAIN
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex gap-4 text-[10px] opacity-30 font-mono">
        <span>STOCHASTIC_OSCILLATOR: 0.84</span>
        <span>RSI: 72 (OVERBOUGHT)</span>
        <span>MACD: POSITIVE_CROSS</span>
      </div>
    </div>
  );
}
