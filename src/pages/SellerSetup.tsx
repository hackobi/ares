import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WalletConnect } from '../components/WalletConnect';
import { useDemos } from '../hooks/useDemos';
import type { CrossContextIdentity, MCPServerConfig } from '../types';

interface StepProps {
  number: number;
  title: string;
  description: string;
  completed: boolean;
  active: boolean;
  children: React.ReactNode;
}

function Step({ number, title, description, completed, active, children }: StepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: active ? -2 : 0 }}
      className={`p-5 rounded-xl border transition-all duration-300 ${
        completed ? 'border-emerald-500/30 bg-gradient-to-b from-emerald-500/[0.08] to-transparent' :
        active ? 'border-white/20 bg-gradient-to-b from-white/[0.06] to-transparent shadow-lg shadow-white/[0.02]' : 
        'border-white/[0.08] bg-gradient-to-b from-white/[0.02] to-transparent'
      }`}
    >
      <div className="flex items-start gap-4 mb-4">
        <motion.div 
          initial={false}
          animate={{ scale: active ? 1.05 : 1 }}
          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
            completed ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30' :
            active ? 'bg-white text-black shadow-lg shadow-white/20' : 'bg-white/10 text-white/40'
          }`}
        >
          {completed ? (
            <motion.svg 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-4 h-4" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </motion.svg>
          ) : number}
        </motion.div>
        <div className="flex-1">
          <h3 className={`font-semibold transition-colors ${completed || active ? 'text-white' : 'text-white/40'}`}>{title}</h3>
          <p className="text-sm text-white/40 mt-1">{description}</p>
        </div>
        {completed && (
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-medium uppercase tracking-wide">
            Done
          </span>
        )}
      </div>
      <AnimatePresence>
        {(active || completed) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function SellerSetup() {
  const { wallet, generateMnemonic, connect, disconnect } = useDemos();
  const [identity, setIdentity] = useState<CrossContextIdentity | null>(null);
  const [githubUsername, setGithubUsername] = useState('');
  const [isLinkingGithub, setIsLinkingGithub] = useState(false);
  const [mcpConfig, setMcpConfig] = useState<Partial<MCPServerConfig>>({
    name: '',
    url: '',
    x402Enabled: true,
    price: '1000',
  });
  const [isAddingMcp, setIsAddingMcp] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [x402Price, setX402Price] = useState('1000');
  const [isEnablingGate, setIsEnablingGate] = useState(false);

  const currentStep = !identity ? 1 :
                      identity.attestations.length === 0 ? 2 :
                      identity.mcpServers.length === 0 ? 3 :
                      !identity.mcpServers[0].authorizedRepo ? 4 :
                      !identity.mcpServers[0].x402Enabled ? 5 : 6;

  const createIdentity = async () => {
    if (wallet.status !== 'connected') return;
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIdentity({
      wallet: wallet.address,
      attestations: [],
      mcpServers: [],
      createdAt: new Date().toISOString(),
    });
  };

  const linkGithub = async () => {
    if (!githubUsername.trim()) return;
    
    setIsLinkingGithub(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIdentity(prev => prev ? {
      ...prev,
      github: githubUsername,
      attestations: [...prev.attestations, {
        type: 'github',
        identifier: githubUsername,
        attester: wallet.address,
        timestamp: new Date().toISOString(),
        signature: '0x' + Array.from({ length: 128 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      }],
    } : null);
    
    setIsLinkingGithub(false);
  };

  const addMcpServer = async () => {
    if (!mcpConfig.name || !mcpConfig.url) return;
    
    setIsAddingMcp(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIdentity(prev => prev ? {
      ...prev,
      mcpServers: [...prev.mcpServers, {
        name: mcpConfig.name!,
        url: mcpConfig.url!,
        x402Enabled: false,
      }],
    } : null);
    
    setIsAddingMcp(false);
  };

  const authorizeRepo = async () => {
    if (!repoUrl.trim()) return;
    
    setIsAuthorizing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIdentity(prev => prev ? {
      ...prev,
      mcpServers: prev.mcpServers.map((s, i) => 
        i === 0 ? { ...s, authorizedRepo: repoUrl } : s
      ),
    } : null);
    
    setIsAuthorizing(false);
  };

  const enableX402Gate = async () => {
    setIsEnablingGate(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIdentity(prev => prev ? {
      ...prev,
      mcpServers: prev.mcpServers.map((s, i) => 
        i === 0 ? { ...s, x402Enabled: true, price: x402Price } : s
      ),
    } : null);
    
    setIsEnablingGate(false);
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72" />
            </svg>
            <span className="text-xs text-white/50 font-medium">identity.demos.sh</span>
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">Seller Setup</h1>
          <p className="text-white/40 text-sm max-w-sm mx-auto">Configure cross-context identity for GitHub, wallet, and MCP</p>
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

        <div className="space-y-4">
          <Step
            number={1}
            title="Create Cross-Context Identity"
            description="Generate a wallet-based identity for linking accounts"
            completed={!!identity}
            active={currentStep === 1}
          >
            {!identity ? (
              <motion.button
                onClick={createIdentity}
                disabled={wallet.status !== 'connected'}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                Create Identity
              </motion.button>
            ) : (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Identity Created</span>
                  <span className="text-xs text-emerald-400">Active</span>
                </div>
                <p className="text-sm font-mono text-white/80 mt-1 truncate">{identity.wallet}</p>
              </div>
            )}
          </Step>

          <Step
            number={2}
            title="Link GitHub Account"
            description="Prove ownership of your GitHub account"
            completed={!!(identity?.github)}
            active={currentStep === 2}
          >
            {!identity?.github ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="GitHub username"
                  className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
                <motion.button
                  onClick={linkGithub}
                  disabled={!githubUsername.trim() || isLinkingGithub}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLinkingGithub && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                  {isLinkingGithub ? 'Signing...' : 'Sign & Link'}
                </motion.button>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10 flex items-center gap-3">
                <svg className="w-5 h-5 text-white/60" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                <div>
                  <span className="text-xs text-white/40 block">GitHub Linked</span>
                  <span className="text-sm text-white font-medium">@{identity.github}</span>
                </div>
              </div>
            )}
          </Step>

          <Step
            number={3}
            title="Register MCP Server"
            description="Add your MCP server to your identity"
            completed={!!(identity?.mcpServers.length)}
            active={currentStep === 3}
          >
            {identity?.mcpServers.length === 0 ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={mcpConfig.name}
                  onChange={(e) => setMcpConfig(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Server name"
                  className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
                <input
                  type="url"
                  value={mcpConfig.url}
                  onChange={(e) => setMcpConfig(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://mcp.example.com"
                  className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
                <motion.button
                  onClick={addMcpServer}
                  disabled={!mcpConfig.name || !mcpConfig.url || isAddingMcp}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAddingMcp && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                  {isAddingMcp ? 'Adding...' : 'Add MCP Server'}
                </motion.button>
              </div>
            ) : identity && (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <span className="text-xs text-white/40 block mb-1">MCP Server</span>
                <p className="text-sm font-medium text-white">{identity.mcpServers[0].name}</p>
                <p className="text-xs text-white/50 font-mono mt-1">{identity.mcpServers[0].url}</p>
              </div>
            )}
          </Step>

          <Step
            number={4}
            title="Authorize Private Repository"
            description="Grant MCP access to your private repo"
            completed={!!(identity?.mcpServers[0]?.authorizedRepo)}
            active={currentStep === 4}
          >
            {!identity?.mcpServers[0]?.authorizedRepo ? (
              <div className="space-y-3">
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/user/private-repo"
                  className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30"
                />
                <motion.button
                  onClick={authorizeRepo}
                  disabled={!repoUrl.trim() || isAuthorizing}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAuthorizing && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                  {isAuthorizing ? 'Authorizing...' : 'Authorize Repository'}
                </motion.button>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10">
                <span className="text-xs text-white/40 block mb-1">Authorized Repository</span>
                <p className="text-sm text-white font-mono truncate">{identity.mcpServers[0].authorizedRepo}</p>
              </div>
            )}
          </Step>

          <Step
            number={5}
            title="Enable x402 Payment Gate"
            description="Set pricing for API access"
            completed={!!(identity?.mcpServers[0]?.x402Enabled)}
            active={currentStep === 5}
          >
            {!identity?.mcpServers[0]?.x402Enabled ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-white/40 block mb-1">Price per request (USDC, 6 decimals)</label>
                  <input
                    type="text"
                    value={x402Price}
                    onChange={(e) => setX402Price(e.target.value)}
                    placeholder="1000"
                    className="w-full px-3 py-2.5 rounded-lg bg-black/40 border border-white/10 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-white/30 font-mono"
                  />
                  <p className="text-xs text-white/30 mt-1">1000 = $0.001 USDC</p>
                </div>
                <motion.button
                  onClick={enableX402Gate}
                  disabled={isEnablingGate}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-3 rounded-lg bg-white text-black font-semibold hover:bg-white/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isEnablingGate && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
                  {isEnablingGate ? 'Enabling...' : 'Enable x402 Gate'}
                </motion.button>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-black/40 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs text-white/40 block mb-1">x402 Payment Gate</span>
                  <span className="text-sm text-emerald-400 font-medium">Active</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-white/40 block mb-1">Price</span>
                  <span className="text-sm text-white font-mono">{identity.mcpServers[0].price} wei</span>
                </div>
              </div>
            )}
          </Step>
        </div>

        <AnimatePresence>
          {currentStep === 6 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Setup Complete!</h3>
              <p className="text-sm text-white/50">Your cross-context identity is ready. Agents can now discover and pay for your MCP tools.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
