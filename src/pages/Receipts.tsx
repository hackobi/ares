import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Receipt } from '../types';

const SAMPLE_RECEIPT = `{"x402ReceiptVersion":"1.0","paymentId":"pay_7f7470e2b7e944a5","payment":{"signature":"0x1234...","from":"0x2aD8E6Fbe46e55A3bCA4F90e69b9af94fcB42b80","to":"0x0000000000000000000000000000000000000000","amount":"1000","asset":"0x036CbD53842c5426634e7929541eC2318f3dCF7e","network":"base-sepolia","timestamp":1767992397664},"request":{"method":"GET","path":"/api/predict/bitcoin","query":"","headers":{"content-type":"application/json"},"bodyHash":"44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a"},"response":{"status":200,"headers":{"content-type":"application/json"},"body":{"success":true,"token":"bitcoin","prediction":90261.48,"confidence":0.97,"trend":"stable","inputSources":[{"source":"coingecko","price":90204,"timestamp":1767992397029},{"source":"binance","price":90318.96,"timestamp":1767992397664}],"calculation":{"method":"weighted-average","avgPrice":90261.48,"predictedChange":"-0.00%"}},"bodyHash":"a3ccf47880bbc0f5025b389a1f1fd34c6d000e90fba73f5ca5461a866be58981"},"timestamps":{"requested":"2026-01-09T20:59:57.664Z","responded":"2026-01-09T20:59:57.664Z"}}`;

function ReceiptCard({ receipt, onRemove }: { receipt: Receipt; onRemove: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const { body } = receipt.response;
  const { payment } = receipt;

  const formatPrice = (price: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price);

  const truncateAddress = (addr: string) => 
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const trendConfig = {
    up: { text: 'text-emerald-400', icon: '↑', bg: 'bg-emerald-500/10' },
    down: { text: 'text-red-400', icon: '↓', bg: 'bg-red-500/10' },
    stable: { text: 'text-white/50', icon: '→', bg: 'bg-white/[0.04]' },
  };
  const trend = trendConfig[body.trend] || trendConfig.stable;

  const tokenIcon = body.token === 'bitcoin' ? '₿' : body.token === 'ethereum' ? 'Ξ' : '◎';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      whileHover={{ y: -3 }}
      className="p-5 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent hover:border-white/[0.15] hover:shadow-xl hover:shadow-black/20 transition-all relative overflow-hidden group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 2 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center text-lg shadow-lg"
          >
            {tokenIcon}
          </motion.div>
          <div>
            <h3 className="font-semibold text-white capitalize">{body.token}</h3>
            <p className="text-xs text-white/40">Price Prediction</p>
          </div>
        </div>
        <motion.button
          onClick={onRemove}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white/60 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </motion.button>
      </div>

      <div className="flex items-end justify-between mb-5">
        <div>
          <span className="text-[11px] text-white/40 block mb-1 font-medium uppercase tracking-wide">Predicted Price</span>
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-white tracking-tight block"
          >
            {formatPrice(body.prediction)}
          </motion.span>
        </div>
        <motion.div 
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className={`text-right px-2.5 py-1 rounded-lg ${trend.bg || 'bg-white/[0.04]'}`}
        >
          <span className={`text-sm font-medium ${trend.text}`}>
            {trend.icon} {body.calculation.predictedChange}
          </span>
        </motion.div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2.5 flex-1">
          <span className="text-xs text-white/40 font-medium">Confidence</span>
          <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${
                body.confidence >= 0.8 ? 'bg-emerald-500' : 
                body.confidence >= 0.5 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${body.confidence * 100}%` }}
            />
          </div>
          <span className="text-xs text-white/60 font-medium tabular-nums">{Math.round(body.confidence * 100)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {body.inputSources.map((source, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.02, y: -1 }}
            className="p-3 rounded-lg bg-black/40 border border-white/[0.06] hover:border-white/[0.12] transition-all cursor-default"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1 h-1 rounded-full bg-emerald-500/60" />
              <span className="text-[10px] text-white/40 uppercase tracking-wide font-medium">{source.source}</span>
            </div>
            <span className="text-sm font-semibold text-white">{formatPrice(source.price)}</span>
          </motion.div>
        ))}
      </div>

      <motion.button
        onClick={() => setExpanded(!expanded)}
        className="w-full py-2 text-xs text-white/40 hover:text-white/60 transition-colors flex items-center justify-center gap-1.5"
      >
        <span>{expanded ? 'Hide' : 'Show'} Details</span>
        <motion.svg 
          className="w-3.5 h-3.5" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </motion.button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 pt-4 border-t border-white/[0.06] mt-2">
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-white/40">Payment ID</span>
                <span className="text-xs text-white/60 font-mono">{receipt.paymentId}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-white/40">Network</span>
                <span className="text-xs text-white/60">{payment.network}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-white/40">From</span>
                <span className="text-xs text-white/60 font-mono">{truncateAddress(payment.from)}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-white/40">Amount</span>
                <span className="text-xs text-white/60">{payment.amount} wei</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-xs text-white/40">Timestamp</span>
                <span className="text-xs text-white/60">{new Date(receipt.timestamps.requested).toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function Receipts() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const loadReceipt = useCallback(() => {
    try {
      const parsed = JSON.parse(input) as Receipt;
      if (!parsed.x402ReceiptVersion || !parsed.response?.body?.prediction) {
        throw new Error('Invalid receipt format');
      }
      setReceipts(prev => [parsed, ...prev]);
      setInput('');
      setError('');
    } catch {
      setError('Invalid JSON receipt format');
      setTimeout(() => setError(''), 3000);
    }
  }, [input]);

  const loadSample = () => {
    setInput(SAMPLE_RECEIPT);
  };

  const removeReceipt = (index: number) => {
    setReceipts(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen pt-10 pb-20 px-5 sm:px-6 relative">
      <div className="max-w-xl mx-auto space-y-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.05 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl mb-5"
          >
            <svg className="w-3.5 h-3.5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span className="text-xs text-white/50 font-medium tracking-wide">x402 Receipts</span>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight text-shadow-glow">Receipt Viewer</h1>
          <p className="text-white/40 text-sm max-w-sm mx-auto">View and analyze x402 payment receipts</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-6 space-y-5"
        >
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste your x402 JSON receipt here..."
              className="w-full h-32 px-4 py-3 rounded-xl bg-black/40 border border-white/[0.08] text-white text-sm font-mono placeholder:text-white/25 focus:outline-none focus:border-white/20 resize-none transition-all"
            />
            {!input && (
              <motion.button
                onClick={loadSample}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="absolute bottom-4 right-4 px-3 py-1.5 rounded-lg bg-white/[0.08] text-[11px] text-white/50 hover:bg-white/[0.12] hover:text-white/70 transition-all font-medium border border-white/[0.06]"
              >
                Load Sample
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-xl border border-red-500/20 bg-red-500/[0.08]"
              >
                <p className="text-sm text-red-400">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            onClick={loadReceipt}
            disabled={!input.trim()}
            whileHover={{ scale: 1.01, boxShadow: '0 20px 60px rgba(255,255,255,0.2)' }}
            whileTap={{ scale: 0.99 }}
            className="relative w-full py-4 rounded-2xl bg-gradient-to-b from-white to-gray-100 text-black font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-white/20 overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent h-1/2" />
            <span className="relative">Load Receipt</span>
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {receipts.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-between"
            >
              <span className="text-sm text-white/40">{receipts.length} receipt{receipts.length !== 1 ? 's' : ''}</span>
              <motion.button
                onClick={() => setReceipts([])}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-xs text-white/40 hover:text-white/60 transition-colors px-2 py-1 rounded-md hover:bg-white/[0.04]"
              >
                Clear all
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          <AnimatePresence>
            {receipts.map((receipt, index) => (
              <ReceiptCard 
                key={receipt.paymentId} 
                receipt={receipt} 
                onRemove={() => removeReceipt(index)}
              />
            ))}
          </AnimatePresence>
        </div>

        {receipts.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="py-24 text-center"
          >
            <motion.div 
              initial={{ scale: 0.9, rotate: -5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200, damping: 15 }}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-white/[0.03] animate-subtle-float"
            >
              <svg className="w-9 h-9 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </motion.div>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-white/60 font-semibold text-xl mb-2"
            >No receipts loaded</motion.p>
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-white/35 text-sm max-w-xs mx-auto"
            >Paste a JSON receipt above to view payment details and prediction data</motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-8"
            >
              <motion.button
                onClick={loadSample}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-2.5 rounded-lg bg-white/[0.06] border border-white/[0.1] text-sm text-white/50 hover:text-white/80 hover:bg-white/[0.1] hover:border-white/[0.2] transition-all"
              >
                Load sample receipt
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
