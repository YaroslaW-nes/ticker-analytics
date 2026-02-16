import { ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface StockCardProps {
  ticker: string;
  price: number;
  change: string;
  onClick: () => void;
}

export function StockCard({ ticker, price, change, onClick }: StockCardProps) {
  const isPositive = change.startsWith('+');
  const isNegative = change.startsWith('-');

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="cursor-pointer bg-black/50 border border-primary/30 p-4 hover:border-primary hover:shadow-[0_0_15px_rgba(0,255,0,0.2)] transition-all group"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-xl font-bold text-primary group-hover:text-glow">{ticker}</h3>
        {isPositive && <ArrowUp className="w-4 h-4 text-green-500" />}
        {isNegative && <ArrowDown className="w-4 h-4 text-red-500" />}
        {!isPositive && !isNegative && <Minus className="w-4 h-4 text-gray-500" />}
      </div>
      
      <div className="flex justify-between items-end">
        <span className="text-2xl font-mono text-white">${price.toFixed(2)}</span>
        <span className={cn(
          "font-mono text-sm",
          isPositive ? "text-green-500" : isNegative ? "text-red-500" : "text-gray-500"
        )}>
          {change}
        </span>
      </div>
    </motion.div>
  );
}
