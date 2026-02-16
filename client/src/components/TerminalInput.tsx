import React, { useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TerminalInputProps {
  onSubmit: (ticker: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function TerminalInput({ onSubmit, isLoading, className }: TerminalInputProps) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value.trim().toUpperCase());
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className={cn(
        "relative group transition-all duration-300",
        className
      )}
    >
      <div className={cn(
        "flex items-center bg-black border-2 p-4 transition-all duration-300",
        isFocused ? "border-primary shadow-[0_0_20px_rgba(0,255,0,0.3)]" : "border-primary/30",
        isLoading && "opacity-50 cursor-not-allowed"
      )}>
        <span className="text-primary mr-3 font-bold text-xl animate-pulse">{'>'}</span>
        
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={isLoading}
          placeholder="ENTER TICKER (e.g. AAPL)..."
          className="bg-transparent border-none outline-none text-primary text-xl font-mono w-full placeholder:text-primary/30 uppercase"
          autoComplete="off"
        />

        <button
          type="submit"
          disabled={!value || isLoading}
          className="ml-2 p-2 text-primary hover:text-white hover:bg-primary transition-colors disabled:opacity-0"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
      
      {/* Decorative corners */}
      <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-primary" />
      <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-primary" />
      <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-primary" />
      <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-primary" />
    </form>
  );
}
