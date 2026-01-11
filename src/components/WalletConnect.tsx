import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ConnectionStatus } from '../types';

interface WalletConnectProps {
  status: ConnectionStatus;
  address: string;
  onConnect: (mnemonic: string) => Promise<boolean>;
  onDisconnect: () => void;
  generateMnemonic: () => string;
}

export function WalletConnect({
  status,
  address,
  onConnect,
  onDisconnect,
  generateMnemonic,
}: WalletConnectProps) {
  const [mnemonic, setMnemonic] = useState('');
  const [showCopied, setShowCopied] = useState(false);
  const [isHoveringAddress, setIsHoveringAddress] = useState(false);

  const handleGenerate = () => {
    setMnemonic(generateMnemonic());
  };

  const handleConnect = async () => {
    await onConnect(mnemonic);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  const truncateAddress = (addr: string) => 
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (status === 'connected') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="glass-card p-5 border-emerald-500/20 bg-emerald-500/[0.03] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <motion.div 
                className="w-2.5 h-2.5 rounded-full bg-emerald-500"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
              />
              <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-emerald-500/40 animate-ping" />
            </div>
            <span className="text-[13px] text-emerald-400/90 font-medium">Connected</span>
          </div>
          <motion.button
            onClick={onDisconnect}
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
            whileTap={{ scale: 0.98 }}
            className="text-xs text-white/40 hover:text-red-400 transition-all px-2.5 py-1.5 rounded-lg"
          >
            Disconnect
          </motion.button>
        </div>
        
        <motion.button
          onClick={copyAddress}
          onMouseEnter={() => setIsHoveringAddress(true)}
          onMouseLeave={() => setIsHoveringAddress(false)}
          whileHover={{ scale: 1.01, y: -1 }}
          whileTap={{ scale: 0.99 }}
          className="w-full p-4 rounded-xl bg-black/40 border border-white/[0.06] hover:border-emerald-500/30 transition-all flex items-center justify-between group relative overflow-hidden"
        >
          <motion.div 
            className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: isHoveringAddress ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          />
          <div className="flex items-center gap-3 relative">
            <motion.div 
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center"
              whileHover={{ rotate: 5 }}
            >
              <svg className="w-4 h-4 text-emerald-400/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </motion.div>
            <span className="font-mono text-sm text-white/80 tracking-wide">
              {truncateAddress(address)}
            </span>
          </div>
          <AnimatePresence mode="wait">
            {showCopied ? (
              <motion.span
                key="copied"
                initial={{ opacity: 0, scale: 0.8, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: -10 }}
                className="text-emerald-400 text-xs font-medium flex items-center gap-1 relative"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Copied
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-white/30 group-hover:text-white/60 transition-colors relative flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span className="text-xs hidden sm:inline">Copy</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="flex items-center gap-2.5 mb-4">
        <motion.div 
          className={`w-2.5 h-2.5 rounded-full ${
            status === 'connecting' ? 'bg-amber-500' : 'bg-white/20'
          }`}
          animate={status === 'connecting' ? { scale: [1, 1.2, 1], opacity: [1, 0.6, 1] } : {}}
          transition={{ repeat: Infinity, duration: 1 }}
        />
        <span className={`text-[13px] font-medium ${
          status === 'connecting' ? 'text-amber-400/90' : 'text-white/60'
        }`}>
          {status === 'connecting' ? 'Connecting...' : 'Wallet'}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={mnemonic}
              onChange={(e) => setMnemonic(e.target.value)}
              placeholder="Enter mnemonic phrase..."
              disabled={status === 'connecting'}
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/[0.06] text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-white/20 focus:bg-black/60 disabled:opacity-50 transition-all"
            />
            {mnemonic && (
              <motion.div 
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <svg className="w-4 h-4 text-emerald-500/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </div>
          <motion.button
            onClick={handleGenerate}
            disabled={status === 'connecting'}
            whileHover={{ scale: 1.02, borderColor: 'rgba(255,255,255,0.2)' }}
            whileTap={{ scale: 0.98 }}
            className="px-5 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/70 text-sm font-medium hover:bg-white/[0.08] hover:text-white transition-all disabled:opacity-50 whitespace-nowrap"
          >
            Generate
          </motion.button>
        </div>

        <motion.button
          onClick={handleConnect}
          disabled={!mnemonic.trim() || status === 'connecting'}
          whileHover={{ scale: 1.01, boxShadow: '0 12px 40px rgba(255,255,255,0.15)' }}
          whileTap={{ scale: 0.99 }}
          className="relative w-full py-3.5 rounded-xl bg-white text-black font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-lg shadow-white/10 overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/[0.03] to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
          {status === 'connecting' && (
            <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
          )}
          <span className="relative">{status === 'connecting' ? 'Connecting...' : 'Connect Wallet'}</span>
          {!status && mnemonic && (
            <motion.svg 
              initial={{ x: -5, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="w-4 h-4 relative" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </motion.svg>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
