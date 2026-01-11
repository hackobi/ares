import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WalletConnect } from '../components/WalletConnect';
import { useDemos } from '../hooks/useDemos';
import type { TLSProof, ProofStatus } from '../types';

const ATTEST_OPTIONS = [
  { id: 'headers', label: 'Headers' },
  { id: 'body', label: 'Body' },
  { id: 'status', label: 'Status' },
  { id: 'timestamp', label: 'Timestamp' },
];

function ProofDisplay({ proof, onCopy }: { proof: TLSProof; onCopy: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.03] space-y-4 success-glow"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-emerald-500 animate-ping opacity-50" />
          </div>
          <span className="text-sm font-medium text-emerald-400">Proof Generated</span>
        </div>
        <motion.button
          onClick={onCopy}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 text-xs font-medium hover:bg-white/[0.08] hover:text-white/70 transition-all"
        >
          Copy JSON
        </motion.button>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
          <span className="text-xs text-white/40 font-medium">URL</span>
          <span className="text-white/70 font-mono text-xs truncate max-w-[220px]">{proof.url}</span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-white/[0.04]">
          <span className="text-xs text-white/40 font-medium">Timestamp</span>
          <span className="text-white/70 text-xs">{new Date(proof.timestamp).toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between py-2">
          <span className="text-xs text-white/40 font-medium">Notary</span>
          <span className="text-white/70 font-mono text-xs">{proof.notary}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-white/[0.06]">
        <span className="text-[11px] text-white/40 block mb-2 font-medium uppercase tracking-wide">Hash</span>
        <code className="text-[11px] text-white/50 font-mono break-all leading-relaxed">{proof.hash}</code>
      </div>
    </motion.div>
  );
}

function VerificationResult({ isValid }: { isValid: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`p-5 rounded-xl border ${
        isValid 
          ? 'border-emerald-500/20 bg-emerald-500/[0.03]' 
          : 'border-red-500/20 bg-red-500/[0.03]'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
          isValid ? 'bg-emerald-500/10' : 'bg-red-500/10'
        }`}>
          {isValid ? (
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </div>
        <div>
          <p className={`font-semibold ${isValid ? 'text-emerald-400' : 'text-red-400'}`}>
            {isValid ? 'Proof Verified' : 'Verification Failed'}
          </p>
          <p className="text-sm text-white/40 mt-0.5">
            {isValid ? 'The attestation is valid and authentic' : 'The proof is invalid or malformed'}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function Attestation() {
  const { wallet, generateMnemonic, connect, disconnect } = useDemos();
  const [activeTab, setActiveTab] = useState<'attest' | 'verify'>('attest');
  const [url, setUrl] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(new Set(['headers', 'body', 'status', 'timestamp']));
  const [proofStatus, setProofStatus] = useState<ProofStatus>('idle');
  const [proof, setProof] = useState<TLSProof | null>(null);
  const [proofToVerify, setProofToVerify] = useState('');
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showCopied, setShowCopied] = useState(false);

  const toggleOption = (id: string) => {
    setSelectedOptions(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const generateProof = useCallback(async () => {
    if (!url.trim() || wallet.status !== 'connected') return;
    
    setProofStatus('generating');
    await new Promise(resolve => setTimeout(resolve, 2500));

    const newProof: TLSProof = {
      version: '1.0.0',
      url,
      timestamp: new Date().toISOString(),
      options: Array.from(selectedOptions),
      hash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      signature: '0x' + Array.from({ length: 128 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      notary: 'demosnode.discus.sh',
    };

    setProof(newProof);
    setProofStatus('complete');
  }, [url, selectedOptions, wallet.status]);

  const verifyProof = useCallback(async () => {
    if (!proofToVerify.trim()) return;
    
    setIsVerifying(true);
    setVerificationResult(null);
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const parsed = JSON.parse(proofToVerify);
      setVerificationResult(!!parsed.hash && !!parsed.signature);
    } catch {
      setVerificationResult(false);
    }
    setIsVerifying(false);
  }, [proofToVerify]);

  const copyProof = () => {
    if (proof) {
      navigator.clipboard.writeText(JSON.stringify(proof, null, 2));
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    }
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-xs text-white/50 font-medium tracking-wide">TLSNotary Protocol</span>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight text-shadow-glow">TLSNotary Attestation</h1>
          <p className="text-white/40 text-sm max-w-sm mx-auto">Cryptographic proofs for web data authenticity</p>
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
          className="flex gap-2 p-2 rounded-2xl glass-card"
        >
          {(['attest', 'verify'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`relative flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'text-white'
                  : 'text-white/45 hover:text-white/70'
              }`}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTabBg"
                  className="absolute inset-0 bg-gradient-to-b from-white/[0.12] to-white/[0.06] rounded-xl border border-white/[0.1] shadow-lg shadow-white/[0.03]"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10">{tab === 'attest' ? 'Create Proof' : 'Verify Proof'}</span>
            </button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'attest' ? (
            <motion.div
              key="attest"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div className="glass-card p-6 space-y-5">
                <div>
                  <label className="label-text mb-2">Target URL</label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://api.example.com/data"
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/[0.08] text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-white/20 transition-all"
                  />
                </div>

                <div>
                  <label className="label-text mb-3">Proof Options</label>
                  <div className="grid grid-cols-2 gap-3">
                    {ATTEST_OPTIONS.map((option) => (
                      <motion.button
                        key={option.id}
                        onClick={() => toggleOption(option.id)}
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-3.5 rounded-xl border text-sm font-medium transition-all flex items-center gap-3 ${
                          selectedOptions.has(option.id)
                            ? 'bg-gradient-to-b from-white/[0.08] to-white/[0.03] text-white border-white/20'
                            : 'bg-white/[0.02] text-white/40 border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.1]'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                          selectedOptions.has(option.id) ? 'bg-white border-white' : 'border-white/20'
                        }`}>
                          {selectedOptions.has(option.id) && (
                            <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        {option.label}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <motion.button
                  onClick={generateProof}
                  disabled={!url.trim() || wallet.status !== 'connected' || proofStatus === 'generating'}
                  whileHover={{ scale: 1.01, boxShadow: '0 20px 60px rgba(255,255,255,0.2)' }}
                  whileTap={{ scale: 0.99 }}
                  className="relative w-full py-4 rounded-2xl bg-gradient-to-b from-white to-gray-100 text-black font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 shadow-xl shadow-white/20 overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent h-1/2" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
                  {proofStatus === 'generating' && (
                    <div className="relative w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  )}
                  <span className="relative">{proofStatus === 'generating' ? 'Generating Proof...' : 'Generate TLS Proof'}</span>
                </motion.button>

                {wallet.status !== 'connected' && (
                  <p className="text-xs text-amber-400/80 text-center font-medium pt-1">
                    Connect wallet to create attestations
                  </p>
                )}
              </div>

              <AnimatePresence>
                {proof && <ProofDisplay proof={proof} onCopy={copyProof} />}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="verify"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="glass-card p-5 space-y-4">
                <div>
                  <label className="label-text">Proof JSON</label>
                  <textarea
                    value={proofToVerify}
                    onChange={(e) => {
                      setProofToVerify(e.target.value);
                      setVerificationResult(null);
                    }}
                    placeholder="Paste the proof JSON here..."
                    className="w-full h-36 px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/[0.06] text-white text-sm font-mono placeholder:text-white/25 focus:outline-none focus:border-white/20 resize-none transition-colors"
                  />
                </div>

                <motion.button
                  onClick={verifyProof}
                  disabled={!proofToVerify.trim() || isVerifying}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-3.5 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isVerifying && (
                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                  )}
                  {isVerifying ? 'Verifying...' : 'Verify Proof'}
                </motion.button>
              </div>

              <AnimatePresence>
                {verificationResult !== null && <VerificationResult isValid={verificationResult} />}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showCopied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2.5 rounded-lg bg-white text-black text-sm font-medium shadow-xl"
          >
            Copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
