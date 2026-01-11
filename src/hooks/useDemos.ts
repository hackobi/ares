import { useState, useCallback } from 'react';
import type { ConnectionStatus } from '../types';

interface WalletState {
  address: string;
  mnemonic: string;
  status: ConnectionStatus;
}

export function useDemos() {
  const [wallet, setWallet] = useState<WalletState>({
    address: '',
    mnemonic: '',
    status: 'disconnected',
  });

  const generateMnemonic = useCallback(() => {
    const words = [
      'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
      'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
      'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actual', 'adapt'
    ];
    return Array.from({ length: 12 }, () => 
      words[Math.floor(Math.random() * words.length)]
    ).join(' ');
  }, []);

  const connect = useCallback(async (mnemonic: string) => {
    if (!mnemonic.trim()) return false;
    
    setWallet(prev => ({ ...prev, status: 'connecting', mnemonic }));
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const address = '0x' + Array.from({ length: 40 }, () => 
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    
    setWallet({
      address,
      mnemonic,
      status: 'connected',
    });
    
    return true;
  }, []);

  const disconnect = useCallback(() => {
    setWallet({
      address: '',
      mnemonic: '',
      status: 'disconnected',
    });
  }, []);

  return {
    wallet,
    generateMnemonic,
    connect,
    disconnect,
  };
}
