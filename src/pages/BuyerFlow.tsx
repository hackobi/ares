import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WalletConnect } from '../components/WalletConnect';
import { useDemos } from '../hooks/useDemos';
import type { CrossContextIdentity, MCPServerConfig } from '../types';

interface DiscoveredServer {
  identity: CrossContextIdentity;
  server: MCPServerConfig;
}

interface ToolResult {
  success: boolean;
  result: string;
  paymentId: string;
  timestamp: string;
}

function ServerCard({ 
  server, 
  onSelect, 
  selected 
}: { 
  server: DiscoveredServer; 
  onSelect: () => void;
  selected: boolean;
}) {
  return (
    <motion.button
      onClick={onSelect}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full p-4 rounded-xl border text-left transition-all relative overflow-hidden ${
        selected 
          ? 'border-white/30 bg-gradient-to-b from-white/[0.12] to-white/[0.04] shadow-lg shadow-white/[0.05]' 
          : 'border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent hover:border-white/20'
      }`}
    >
      {selected && (
        <motion.div 
          layoutId="selectedServerGlow"
          className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent"
        />
      )}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-white">{server.server.name}</h3>
            <p className="text-xs text-white/40 font-mono">{server.server.url}</p>
          </div>
        </div>
        {server.server.x402Enabled && (
          <span className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 font-medium">
            x402
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <svg className="w-4 h-4 text-white/40" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <span className="text-white/60">@{server.identity.github}</span>
          <span className="text-emerald-400">✓ Verified</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className="text-white/60">{server.server.price} wei per call</span>
        </div>
      </div>
    </motion.button>
  );
}

function IdentityVerification({ identity }: { identity: CrossContextIdentity }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-3"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
        <span className="text-sm font-medium text-white">Identity Verified</span>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between p-2 rounded-lg bg-black/40">
          <span className="text-white/40">Wallet</span>
          <span className="text-white/60 font-mono truncate max-w-[200px]">{identity.wallet}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-lg bg-black/40">
          <span className="text-white/40">GitHub</span>
          <span className="text-white/60">@{identity.github}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-lg bg-black/40">
          <span className="text-white/40">Attestations</span>
          <span className="text-emerald-400">{identity.attestations.length} verified</span>
        </div>
      </div>

      <p className="text-xs text-white/40 pt-2 border-t border-white/10">
        Same owner confirmed for GitHub + wallet + MCP server
      </p>
    </motion.div>
  );
}

function ToolResultDisplay({ result }: { result: ToolResult }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-5 rounded-xl border ${
        result.success 
          ? 'border-emerald-500/30 bg-emerald-500/5' 
          : 'border-red-500/30 bg-red-500/5'
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
          result.success ? 'bg-emerald-500/20' : 'bg-red-500/20'
        }`}>
          {result.success ? (
            <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </div>
        <span className={`font-medium ${result.success ? 'text-emerald-400' : 'text-red-400'}`}>
          {result.success ? 'Tool Executed Successfully' : 'Execution Failed'}
        </span>
      </div>

      <div className="p-3 rounded-lg bg-black/40 border border-white/10 mb-3">
        <span className="text-xs text-white/40 block mb-1">Result</span>
        <p className="text-sm text-white/80 font-mono">{result.result}</p>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-white/40">Payment ID</span>
        <span className="text-white/60 font-mono">{result.paymentId}</span>
      </div>
    </motion.div>
  );
}

export function BuyerFlow() {
  const { wallet, generateMnemonic, connect, disconnect } = useDemos();
  const [step, setStep] = useState<'discover' | 'verify' | 'pay' | 'result'>('discover');
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveredServers, setDiscoveredServers] = useState<DiscoveredServer[]>([]);
  const [selectedServer, setSelectedServer] = useState<DiscoveredServer | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [toolResult, setToolResult] = useState<ToolResult | null>(null);
  const [toolInput, setToolInput] = useState('');

  const discoverServers = async () => {
    setIsDiscovering(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockServers: DiscoveredServer[] = [
      {
        identity: {
          wallet: '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          github: 'developer-alice',
          attestations: [
            { type: 'github', identifier: 'developer-alice', attester: '0x...', timestamp: new Date().toISOString(), signature: '0x...' }
          ],
          mcpServers: [],
          createdAt: new Date().toISOString(),
        },
        server: {
          name: 'Code Analysis MCP',
          url: 'https://mcp.alice.dev',
          x402Enabled: true,
          price: '1000',
          authorizedRepo: 'https://github.com/alice/private-tools',
        }
      },
      {
        identity: {
          wallet: '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          github: 'developer-bob',
          attestations: [
            { type: 'github', identifier: 'developer-bob', attester: '0x...', timestamp: new Date().toISOString(), signature: '0x...' }
          ],
          mcpServers: [],
          createdAt: new Date().toISOString(),
        },
        server: {
          name: 'Data Processing MCP',
          url: 'https://mcp.bob.io',
          x402Enabled: true,
          price: '2000',
          authorizedRepo: 'https://github.com/bob/data-tools',
        }
      },
    ];

    setDiscoveredServers(mockServers);
    setIsDiscovering(false);
  };

  const verifyAndPay = async () => {
    if (!selectedServer) return;
    
    setStep('verify');
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setStep('pay');
    setIsPaying(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsPaying(false);
  };

  const executeTool = async () => {
    if (!toolInput.trim()) return;
    
    setIsExecuting(true);
    await new Promise(resolve => setTimeout(resolve, 2500));

    setToolResult({
      success: true,
      result: `Analysis complete for: "${toolInput}". Found 3 potential improvements, 2 security issues, and 5 optimization opportunities.`,
      paymentId: `pay_${Math.random().toString(36).substring(2, 18)}`,
      timestamp: new Date().toISOString(),
    });

    setStep('result');
    setIsExecuting(false);
  };

  const reset = () => {
    setStep('discover');
    setSelectedServer(null);
    setToolResult(null);
    setToolInput('');
  };

  return (
    <div className="min-h-screen pt-8 pb-16 px-4 sm:px-6 relative">
      <div className="max-w-2xl mx-auto space-y-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-4"
          >
            <svg className="w-3 h-3 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="text-xs text-white/50 font-medium">Agent Interface</span>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">Agent / Buyer Flow</h1>
          <p className="text-white/40 text-sm max-w-sm mx-auto">Discover MCP servers, validate identity, and pay for access</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-4 glass-card"
        >
          {['Discover', 'Verify', 'Pay', 'Execute'].map((label, i) => {
            const stepIndex = step === 'discover' ? 0 : step === 'verify' ? 1 : step === 'pay' ? 2 : 3;
            const isActive = i === stepIndex;
            const isCompleted = i < stepIndex;
            
            return (
              <div key={label} className="flex items-center gap-3 flex-1">
                <motion.div 
                  initial={false}
                  animate={{ 
                    scale: isActive ? 1.1 : 1,
                    backgroundColor: isCompleted ? 'rgb(16, 185, 129)' : isActive ? 'rgb(255, 255, 255)' : 'rgba(255, 255, 255, 0.08)'
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shadow-lg ${
                    isCompleted ? 'text-black shadow-emerald-500/20' : 
                    isActive ? 'text-black shadow-white/20' : 'text-white/40'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (i + 1)}
                </motion.div>
                <span className={`text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-white/35'
                }`}>{label}</span>
                {i < 3 && (
                  <div className="flex-1 h-px mx-2">
                    <motion.div 
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isCompleted ? 1 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="h-full bg-emerald-500 origin-left"
                    />
                    <div className="h-full bg-white/10 -mt-px" />
                  </div>
                )}
              </div>
            );
          })}
        </motion.div>

        <AnimatePresence mode="wait">
          {step === 'discover' && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              {discoveredServers.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent text-center"
                >
                  <motion.div 
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/[0.1] flex items-center justify-center mx-auto mb-5"
                  >
                    <svg className="w-7 h-7 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </motion.div>
                  <p className="text-white/60 font-medium text-lg mb-2">Discover MCP Servers</p>
                  <p className="text-white/35 text-sm mb-6">Find servers with verified cross-context identity</p>
                  <motion.button
                    onClick={discoverServers}
                    disabled={isDiscovering || wallet.status !== 'connected'}
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(255,255,255,0.1)' }}
                    whileTap={{ scale: 0.98 }}
                    className="px-8 py-3.5 rounded-xl bg-white text-black font-semibold hover:bg-white/95 transition-all disabled:opacity-40 inline-flex items-center gap-2.5 shadow-lg shadow-white/5"
                  >
                    {isDiscovering && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                    {isDiscovering ? 'Discovering...' : 'Discover Servers'}
                  </motion.button>
                  {wallet.status !== 'connected' && (
                    <p className="text-xs text-amber-500/70 mt-4">Connect wallet to discover servers</p>
                  )}
                </motion.div>
              ) : (
                <>
                  <p className="text-sm text-white/40">{discoveredServers.length} servers found</p>
                  <div className="space-y-3">
                    {discoveredServers.map((server, i) => (
                      <ServerCard
                        key={i}
                        server={server}
                        onSelect={() => setSelectedServer(server)}
                        selected={selectedServer === server}
                      />
                    ))}
                  </div>

                  {selectedServer && (
                    <motion.button
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={verifyAndPay}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full py-4 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors"
                    >
                      Verify Identity & Pay
                    </motion.button>
                  )}
                </>
              )}
            </motion.div>
          )}

          {step === 'verify' && selectedServer && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="p-6 rounded-xl border border-white/10 bg-white/5 text-center">
                <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                </div>
                <p className="text-white/80 font-medium">Verifying Cross-Context Identity...</p>
                <p className="text-sm text-white/40 mt-2">Checking GitHub, wallet, and MCP attestations</p>
              </div>
            </motion.div>
          )}

          {step === 'pay' && selectedServer && (
            <motion.div
              key="pay"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <IdentityVerification identity={selectedServer.identity} />

              <div className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/60">Payment Amount</span>
                  <span className="text-sm font-mono text-white">{selectedServer.server.price} wei</span>
                </div>

                {isPaying ? (
                  <div className="p-4 rounded-lg bg-black/40 text-center">
                    <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-white/60">Processing x402 payment...</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-white/40 block mb-2">Tool Input</label>
                      <input
                        type="text"
                        value={toolInput}
                        onChange={(e) => setToolInput(e.target.value)}
                        placeholder="Enter query for the tool..."
                        className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30"
                      />
                    </div>
                    <motion.button
                      onClick={executeTool}
                      disabled={!toolInput.trim() || isExecuting}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className="w-full py-4 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isExecuting && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                      {isExecuting ? 'Executing Tool...' : 'Execute Tool'}
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 'result' && toolResult && (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <ToolResultDisplay result={toolResult} />

              <motion.button
                onClick={reset}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full py-3 rounded-lg border border-white/10 bg-white/5 text-white/60 font-medium hover:bg-white/10 transition-colors"
              >
                Start New Query
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
