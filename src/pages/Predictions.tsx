import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WalletConnect } from '../components/WalletConnect';
import { useDemos } from '../hooks/useDemos';
import type { PredictionBody, Receipt, InputSource } from '../types';

const TOKENS = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
];

function TrendBadge({ trend }: { trend: 'up' | 'down' | 'stable' }) {
  const config = {
    up: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: '↑', glow: 'shadow-emerald-500/20' },
    down: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', icon: '↓', glow: 'shadow-red-500/20' },
    stable: { bg: 'bg-white/[0.04]', border: 'border-white/10', text: 'text-white/50', icon: '→', glow: '' },
  };
  const c = config[trend];
  
  return (
    <motion.span 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md ${c.bg} border ${c.border} ${c.text} text-xs font-medium shadow-lg ${c.glow}`}
    >
      <motion.span 
        animate={{ y: trend === 'up' ? [-1, 1, -1] : trend === 'down' ? [1, -1, 1] : 0 }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        className="text-[10px]"
      >{c.icon}</motion.span>
      <span className="capitalize">{trend}</span>
    </motion.span>
  );
}

function ConfidenceBar({ confidence }: { confidence: number }) {
  const percentage = Math.round(confidence * 100);
  const color = percentage >= 80 ? 'emerald' : percentage >= 50 ? 'amber' : 'red';
  
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/40 font-medium flex items-center gap-2">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          Confidence
        </span>
        <motion.span 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className={`font-bold tabular-nums text-sm ${color === 'emerald' ? 'text-emerald-400' : color === 'amber' ? 'text-amber-400' : 'text-red-400'}`}
        >
          {percentage}%
        </motion.span>
      </div>
      <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden relative">
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: `${percentage}%`, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.32, 0.72, 0, 1], delay: 0.2 }}
          className={`h-full rounded-full relative ${
            percentage >= 80 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 
            percentage >= 50 ? 'bg-gradient-to-r from-amber-600 to-amber-400' : 'bg-gradient-to-r from-red-600 to-red-400'
          }`}
        >
          <motion.div 
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear', delay: 1.5 }}
          />
        </motion.div>
      </div>
    </div>
  );
}

function PredictionSkeleton() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent space-y-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="h-4 w-24 rounded loading-shimmer" />
            <div className="h-6 w-16 rounded loading-shimmer" />
          </div>
          <div className="h-10 w-40 rounded loading-shimmer" />
        </div>
        <div className="text-right">
          <div className="h-3 w-12 rounded loading-shimmer mb-2" />
          <div className="h-6 w-20 rounded loading-shimmer" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between">
          <div className="h-4 w-20 rounded loading-shimmer" />
          <div className="h-4 w-12 rounded loading-shimmer" />
        </div>
        <div className="h-2 rounded-full loading-shimmer" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-20 rounded-lg loading-shimmer" />
        <div className="h-20 rounded-lg loading-shimmer" />
      </div>
    </motion.div>
  );
}

function SourceCard({ source, index }: { source: InputSource; index: number }) {
  const formatPrice = (price: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.02, boxShadow: '0 8px 25px rgba(0,0,0,0.4)' }}
      transition={{ delay: 0.1 * index, duration: 0.3 }}
      className="p-3.5 rounded-lg bg-black/40 border border-white/[0.06] hover:border-white/[0.15] hover:bg-black/60 transition-all group cursor-default relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded bg-white/[0.06] flex items-center justify-center">
              <span className="text-[8px] text-white/40 uppercase font-bold">{source.source.slice(0, 2)}</span>
            </div>
            <span className="text-[11px] text-white/40 font-medium uppercase tracking-wide group-hover:text-white/60 transition-colors">{source.source}</span>
          </div>
          <span className="text-[10px] text-white/25 group-hover:text-white/40 transition-colors flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-emerald-500/60" />
            {new Date(source.timestamp).toLocaleTimeString()}
          </span>
        </div>
        <span className="text-base font-semibold text-white">{formatPrice(source.price)}</span>
      </div>
    </motion.div>
  );
}

function PredictionResult({ prediction, receipt }: { prediction: PredictionBody; receipt: Receipt }) {
  const formatPrice = (price: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

  const tokenIcon = prediction.token === 'bitcoin' ? '₿' : prediction.token === 'ethereum' ? 'Ξ' : '◎';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
      className="p-6 rounded-2xl border border-emerald-500/20 bg-gradient-to-b from-emerald-500/[0.03] to-transparent space-y-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />
      <motion.div 
        className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl"
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
      />
      
      <div className="flex items-start justify-between relative">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-white/50 font-medium flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-emerald-400/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Predicted Price
            </span>
            <TrendBadge trend={prediction.trend} />
          </div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, type: 'spring' }}
            className="text-4xl font-bold text-white tracking-tight"
          >
            {formatPrice(prediction.prediction)}
          </motion.div>
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm text-white/40 mt-2 block flex items-center gap-2"
          >
            <span className={`${prediction.calculation.predictedChange.startsWith('+') ? 'text-emerald-400' : prediction.calculation.predictedChange.startsWith('-') ? 'text-red-400' : 'text-white/40'}`}>
              {prediction.calculation.predictedChange}
            </span>
            <span className="text-white/20">•</span>
            <span className="text-white/30">24h forecast</span>
          </motion.span>
        </div>
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-right"
        >
          <span className="text-[11px] text-white/40 font-medium uppercase tracking-wide block mb-2">Token</span>
          <div className="flex items-center gap-2 justify-end">
            <motion.div 
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02] border border-white/10 flex items-center justify-center text-xl"
              whileHover={{ scale: 1.05, rotate: 5 }}
            >
              {tokenIcon}
            </motion.div>
            <span className="text-lg font-bold text-white capitalize">{prediction.token}</span>
          </div>
        </motion.div>
      </div>

      <ConfidenceBar confidence={prediction.confidence} />

      <div>
        <span className="text-[11px] text-white/40 block mb-3 font-medium uppercase tracking-wide flex items-center gap-2">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          Data Sources
        </span>
        <div className="grid grid-cols-2 gap-3">
          {prediction.inputSources.map((source, i) => (
            <SourceCard key={i} source={source} index={i} />
          ))}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="pt-4 border-t border-white/[0.06]"
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/40 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-emerald-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Payment Verified
          </span>
          <span className="font-mono text-white/50 text-[11px] flex items-center gap-2 bg-white/[0.03] px-2 py-1 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {receipt.paymentId}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Predictions() {
  const { wallet, generateMnemonic, connect, disconnect } = useDemos();
  const [selectedToken, setSelectedToken] = useState('bitcoin');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionBody | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState('');

  const selectedTokenData = TOKENS.find(t => t.id === selectedToken);

  const getPrediction = useCallback(async () => {
    if (wallet.status !== 'connected') return;
    
    setIsLoading(true);
    setError('');
    setPrediction(null);
    setReceipt(null);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockPrice = selectedToken === 'bitcoin' ? 95000 + Math.random() * 5000 :
                      selectedToken === 'ethereum' ? 3200 + Math.random() * 300 :
                      150 + Math.random() * 20;
    
    const mockPrediction: PredictionBody = {
      success: true,
      token: selectedToken,
      prediction: Number(mockPrice.toFixed(2)),
      confidence: 0.85 + Math.random() * 0.14,
      trend: Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable',
      inputSources: [
        { source: 'coingecko', price: Number((mockPrice * 0.999).toFixed(2)), timestamp: Date.now() },
        { source: 'binance', price: Number((mockPrice * 1.001).toFixed(2)), timestamp: Date.now() },
      ],
      calculation: {
        method: 'weighted-average',
        avgPrice: Number(mockPrice.toFixed(2)),
        predictedChange: `${Math.random() > 0.5 ? '+' : '-'}${(Math.random() * 2).toFixed(2)}%`,
      },
    };

    const mockReceipt: Receipt = {
      x402ReceiptVersion: '1.0',
      paymentId: `pay_${Math.random().toString(36).substring(2, 18)}`,
      payment: {
        signature: '0x' + Array.from({ length: 128 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        from: wallet.address,
        to: '0x0000000000000000000000000000000000000000',
        amount: '1000',
        asset: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
        network: 'base-sepolia',
        timestamp: Date.now(),
      },
      request: {
        method: 'GET',
        path: `/api/predict/${selectedToken}`,
        query: '',
        headers: { 'content-type': 'application/json' },
        bodyHash: null,
      },
      response: {
        status: 200,
        headers: { 'content-type': 'application/json' },
        body: mockPrediction,
        bodyHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      },
      timestamps: {
        requested: new Date().toISOString(),
        responded: new Date().toISOString(),
      },
    };

    setPrediction(mockPrediction);
    setReceipt(mockReceipt);
    setIsLoading(false);
  }, [wallet.status, wallet.address, selectedToken]);

  return (
    <div className="min-h-[calc(100vh-6rem)] pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 relative"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl mb-5"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/30" />
            <span className="text-xs text-white/50 font-medium tracking-wide">x402 Payment Protocol</span>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight text-shadow-glow">Price Predictions</h1>
          <p className="text-white/40 text-sm max-w-sm mx-auto leading-relaxed">AI-powered crypto predictions with cryptographic payment receipts</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <WalletConnect
            status={wallet.status}
            address={wallet.address}
            onConnect={connect}
            onDisconnect={disconnect}
            generateMnemonic={generateMnemonic}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <span className="label-text mb-3">Select Token</span>
          <div className="grid grid-cols-3 gap-3">
            {TOKENS.map((token) => (
              <motion.button
                key={token.id}
                onClick={() => setSelectedToken(token.id)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`relative py-5 px-4 rounded-2xl border text-center transition-all duration-300 overflow-hidden ${
                  selectedToken === token.id
                    ? 'bg-gradient-to-b from-white to-gray-100 text-black border-transparent shadow-xl shadow-white/20'
                    : 'bg-gradient-to-b from-white/[0.04] to-white/[0.01] text-white/70 border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15] hover:text-white'
                }`}
              >
                {selectedToken === token.id && (
                  <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent h-1/2" />
                )}
                <span className="relative text-lg font-bold block mb-1">{token.symbol}</span>
                <span className={`relative text-[10px] font-medium ${selectedToken === token.id ? 'text-black/50' : 'text-white/30'}`}>{token.name}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6 pb-5 border-b border-white/[0.06]">
            <div>
              <span className="label-text">Payment Required</span>
              <span className="text-2xl font-bold text-white">$0.001 <span className="text-sm font-medium text-white/40">USDC</span></span>
            </div>
            <div className="text-right">
              <span className="label-text">Token</span>
              <span className="text-xl font-semibold text-white">{selectedTokenData?.symbol}</span>
            </div>
          </div>
          
          <motion.button
            onClick={getPrediction}
            disabled={wallet.status !== 'connected' || isLoading}
            whileHover={{ scale: 1.01, boxShadow: '0 20px 60px rgba(255,255,255,0.25)' }}
            whileTap={{ scale: 0.99 }}
            className="relative w-full py-4 rounded-2xl bg-gradient-to-b from-white to-gray-100 text-black font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-xl shadow-white/20 overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent h-1/2" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
            {isLoading && (
              <div className="relative w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            )}
            <span className="relative">{isLoading ? 'Getting Prediction...' : 'Get Prediction'}</span>
          </motion.button>

          {wallet.status !== 'connected' && (
            <motion.p 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-amber-400/80 text-center mt-5 font-medium flex items-center justify-center gap-2"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Connect wallet to make predictions
            </motion.p>
          )}
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 rounded-xl border border-red-500/20 bg-red-500/10"
            >
              <p className="text-sm text-red-400">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <PredictionSkeleton />
          ) : prediction && receipt ? (
            <PredictionResult prediction={prediction} receipt={receipt} />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
