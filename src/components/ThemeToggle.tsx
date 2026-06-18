import { Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

interface ThemeToggleProps {
  darkMode: boolean;
  onToggle: () => void;
}

export default function ThemeToggle({ darkMode, onToggle }: ThemeToggleProps) {
  return (
    <button
      onClick={onToggle}
      className={`relative p-2 rounded-xl transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-violet-500/20 active:scale-95 ${
        darkMode
          ? 'bg-zinc-800/80 border-zinc-700/60 text-amber-400 hover:bg-zinc-700/60'
          : 'bg-white/80 border-slate-200/60 text-indigo-600 hover:bg-slate-50'
      }`}
      aria-label="Toggle Theme"
      id="theme-toggler-btn"
    >
      <motion.div
        animate={{ rotate: darkMode ? 360 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        {darkMode ? (
          <Sun className="h-5 w-5" />
        ) : (
          <Moon className="h-5 w-5" />
        )}
      </motion.div>
    </button>
  );
}
