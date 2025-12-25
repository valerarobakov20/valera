
import React, { useState, useEffect, useCallback } from 'react';

const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [shouldReset, setShouldReset] = useState(false);

  const calculate = (first: number, second: number, op: string) => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return second !== 0 ? first / second : 'Error';
      default: return second;
    }
  };

  const handleNumber = useCallback((num: string) => {
    if (display === '0' || shouldReset) {
      setDisplay(num);
      setShouldReset(false);
    } else {
      setDisplay(display + num);
    }
  }, [display, shouldReset]);

  const handleOperator = useCallback((op: string) => {
    const current = parseFloat(display);
    
    if (previousValue === null) {
      setPreviousValue(display);
    } else if (operator) {
      const result = calculate(parseFloat(previousValue), current, operator);
      setDisplay(String(result));
      setPreviousValue(String(result));
    }
    
    setShouldReset(true);
    setOperator(op);
  }, [display, previousValue, operator]);

  const handleEqual = useCallback(() => {
    if (previousValue === null || !operator) return;
    const result = calculate(parseFloat(previousValue), parseFloat(display), operator);
    setDisplay(String(result));
    setPreviousValue(null);
    setOperator(null);
    setShouldReset(true);
  }, [display, previousValue, operator]);

  const handleClear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperator(null);
    setShouldReset(false);
  };

  const handlePercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const handleToggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const handleDecimal = () => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (/[0-9]/.test(e.key)) handleNumber(e.key);
      if (['+', '-', '*', '/'].includes(e.key)) handleOperator(e.key);
      if (e.key === 'Enter' || e.key === '=') handleEqual();
      if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') handleClear();
      if (e.key === '.') handleDecimal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleOperator, handleEqual]);

  const Button = ({ label, onClick, className = '', wide = false }: any) => (
    <button
      onClick={onClick}
      className={`h-14 rounded-xl text-lg font-medium transition-all active:scale-95 flex items-center justify-center
        ${wide ? 'col-span-2' : 'col-span-1'}
        ${className || 'bg-white/5 hover:bg-white/10 dark:text-white'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-[#1c1c1c] text-white p-4 select-none font-sans">
      {/* Display */}
      <div className="flex-1 flex flex-col justify-end items-end pb-6 px-2">
        <div className="text-white/40 text-sm h-6 overflow-hidden truncate">
          {previousValue} {operator}
        </div>
        <div className="text-4xl font-light tracking-tight truncate w-full text-right">
          {display}
        </div>
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2">
        <Button label="AC" onClick={handleClear} className="bg-zinc-700/50 text-amber-400" />
        <Button label="+/-" onClick={handleToggleSign} className="bg-zinc-700/50" />
        <Button label="%" onClick={handlePercent} className="bg-zinc-700/50" />
        <Button label="÷" onClick={() => handleOperator('/')} className="bg-amber-500 text-white" />

        <Button label="7" onClick={() => handleNumber('7')} />
        <Button label="8" onClick={() => handleNumber('8')} />
        <Button label="9" onClick={() => handleNumber('9')} />
        <Button label="×" onClick={() => handleOperator('*')} className="bg-amber-500 text-white" />

        <Button label="4" onClick={() => handleNumber('4')} />
        <Button label="5" onClick={() => handleNumber('5')} />
        <Button label="6" onClick={() => handleNumber('6')} />
        <Button label="−" onClick={() => handleOperator('-')} className="bg-amber-500 text-white" />

        <Button label="1" onClick={() => handleNumber('1')} />
        <Button label="2" onClick={() => handleNumber('2')} />
        <Button label="3" onClick={() => handleNumber('3')} />
        <Button label="+" onClick={() => handleOperator('+')} className="bg-amber-500 text-white" />

        <Button label="0" onClick={() => handleNumber('0')} wide />
        <Button label="." onClick={handleDecimal} />
        <Button label="=" onClick={handleEqual} className="bg-amber-600 text-white shadow-lg shadow-amber-900/20" />
      </div>
    </div>
  );
};

export default CalculatorApp;
