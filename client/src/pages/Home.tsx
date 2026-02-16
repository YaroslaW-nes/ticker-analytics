import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalInput } from '@/components/TerminalInput';
import { StockCard } from '@/components/StockCard';
import { MatrixBackground } from '@/components/MatrixBackground';
import { RocketMinigame } from '@/components/RocketMinigame';
import { useAnalyzeTicker } from '@/hooks/use-analyze';
import { Loader2, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Static Data for "Wall Street" vibe
const QUOTES = [
  "\"The housing market is rock solid.\"",
  "\"I'm jacked! I'm jacked to the tits!\"",
  "\"It's not just about money, it's about being right.\"",
  "\"We're going to wait and we're going to wait and we're going to wait until they feel the pain.\"",
  "\"Fraud has never ever worked. Eventually things go south.\""
];

const POPULAR_TICKERS = [
  { ticker: 'AAPL', price: 178.35, change: '+1.2%' },
  { ticker: 'TSLA', price: 245.67, change: '-2.4%' },
  { ticker: 'NVDA', price: 890.12, change: '+4.5%' },
  { ticker: 'SPY', price: 510.23, change: '+0.8%' },
];

export default function Home() {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const { toast } = useToast();
  const analyze = useAnalyzeTicker();
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Rotate quotes every 5 seconds
  useState(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 5000);
    return () => clearInterval(interval);
  });

  const handleSearch = (ticker: string) => {
    analyze.mutate({ ticker }, {
      onError: (err) => {
        toast({
          title: "SYSTEM ERROR",
          description: err.message,
          variant: "destructive",
          className: "font-mono border-2 border-red-500 bg-black text-red-500"
        });
      },
      onSuccess: () => {
        setSearchHistory(prev => Array.from(new Set([ticker, ...prev])).slice(0, 5));
      }
    });
  };

  const data = analyze.data;

  return (
    <div className="min-h-screen relative overflow-hidden text-foreground font-mono selection:bg-primary selection:text-black">
      <MatrixBackground />
      
      {/* CRT Scanline Overlay */}
      <div className="fixed inset-0 crt-overlay z-50 pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-16 max-w-6xl">
        
        {/* Header Section */}
        <header className="mb-12 text-center relative">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block border-2 border-primary px-6 py-2 mb-4 bg-black/80"
          >
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-glow">
              WALL_STREET_ANALYST<span className="animate-pulse">_</span>
            </h1>
          </motion.div>
          
          <div className="h-8 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={quoteIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-primary/70 italic text-lg md:text-xl"
              >
                {QUOTES[quoteIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </header>

        {/* Search Section */}
        <section className="max-w-3xl mx-auto mb-16">
          <TerminalInput 
            onSubmit={handleSearch} 
            isLoading={analyze.isPending}
            className="mb-8"
          />
          
          {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {POPULAR_TICKERS.map((t) => (
              <StockCard
                key={t.ticker}
                {...t}
                onClick={() => handleSearch(t.ticker)}
              />
            ))}
          </div>
        </section>

        {/* Analysis Results */}
        <AnimatePresence>
          {analyze.isPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto text-center py-20"
            >
              <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-4" />
              <p className="text-xl animate-pulse">ESTABLISHING UPLINK TO N8N MAINFRAME...</p>
              <div className="mt-4 font-mono text-sm text-primary/50">
                {['FETCHING_MARKET_DATA', 'ANALYZING_SENTIMENT', 'PARSING_SEC_FILINGS', 'CALCULATING_ALPHA'].map((text, i) => (
                  <div key={text} className="animate-pulse" style={{ animationDelay: `${i * 0.2}s` }}>
                    {`> ${text}... [IN_PROGRESS]`}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {data && !analyze.isPending && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-5xl mx-auto bg-black border border-primary shadow-[0_0_50px_rgba(0,255,0,0.1)] p-6 md:p-8 relative overflow-hidden"
            >
              {/* Decorative background elements for the card */}
              <div className="absolute top-0 right-0 p-4 opacity-20">
                <AlertTriangle className="w-32 h-32 text-primary" />
              </div>

              {/* Header */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-primary/30 pb-6 mb-8 gap-4">
                <div>
                  <h2 className="text-5xl font-bold mb-2 flex items-center gap-4">
                    {data.ticker}
                    <span className={cn(
                      "text-xl px-3 py-1 border",
                      data.sentiment === 'Bullish' ? "border-green-500 text-green-500" :
                      data.sentiment === 'Bearish' ? "border-red-500 text-red-500" :
                      "border-yellow-500 text-yellow-500"
                    )}>
                      {data.sentiment.toUpperCase()}
                    </span>
                  </h2>
                  <p className="text-primary/60 text-xl">{data.company_name}</p>
                </div>
                
                <div className="text-right">
                  <div className="text-4xl font-mono font-bold">
                    {data.current_price.toLocaleString('en-US', { style: 'currency', currency: data.currency })}
                  </div>
                  <div className={cn(
                    "text-xl font-bold flex items-center justify-end gap-2",
                    data.price_change_percent.startsWith('+') ? "text-green-500" : "text-red-500"
                  )}>
                    {data.price_change_percent.startsWith('+') ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    {data.price_change_percent}
                  </div>
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Main Analysis */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="border border-primary/30 p-6 bg-primary/5">
                    <h3 className="text-lg font-bold border-b border-primary/30 pb-2 mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary animate-pulse" />
                      ANALYSIS_SUMMARY
                    </h3>
                    <p className="leading-relaxed text-lg">
                      {data.analysis_summary}
                    </p>
                  </div>

                  {/* News Feed */}
                  <div className="border border-primary/30 p-6">
                    <h3 className="text-lg font-bold border-b border-primary/30 pb-2 mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-primary" />
                      NEWS_WIRE
                    </h3>
                    <ul className="space-y-4">
                      {data.key_news_headlines.map((headline, idx) => (
                        <li key={idx} className="flex gap-4 items-start group cursor-default">
                          <span className="font-mono text-primary/50 pt-1">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="group-hover:text-primary transition-colors">{headline}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Sidebar Stats / Info */}
                <div className="lg:col-span-1 space-y-6">
                   <div className="border border-primary/30 p-6 h-full flex flex-col">
                      <h3 className="text-lg font-bold border-b border-primary/30 pb-2 mb-4">MARKET_SENTIMENT</h3>
                      
                      <div className="flex-1 flex flex-col justify-center items-center py-8">
                        <div className={cn(
                          "w-32 h-32 border-4 rounded-full flex items-center justify-center text-4xl font-bold mb-4 relative",
                          data.sentiment === 'Bullish' ? "border-green-500 text-green-500 shadow-[0_0_20px_rgba(0,255,0,0.3)]" :
                          data.sentiment === 'Bearish' ? "border-red-500 text-red-500 shadow-[0_0_20px_rgba(255,0,0,0.3)]" :
                          "border-yellow-500 text-yellow-500 shadow-[0_0_20px_rgba(255,255,0,0.3)]"
                        )}>
                          {data.sentiment === 'Bullish' ? 'BUY' : data.sentiment === 'Bearish' ? 'SELL' : 'HOLD'}
                          
                          {/* Rotating border effect */}
                          <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 border-t-4 border-white/20 rounded-full"
                          />
                        </div>
                        <div className="text-center text-sm opacity-70">
                          Based on technical indicators and news sentiment analysis.
                        </div>
                      </div>

                      <div className="mt-auto pt-4 border-t border-primary/30 text-xs font-mono opacity-50 text-center">
                        DATA DELAYED 15 MIN
                        <br/>
                        WALL STREET ANALYST SYSTEM V1.0
                      </div>
                   </div>
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Rocket Minigame */}
        <section className="max-w-4xl mx-auto">
          <RocketMinigame />
        </section>

      </div>
    </div>
  );
}
