export interface InputSource {
  source: string;
  price: number;
  timestamp: number;
}

export interface Calculation {
  method: string;
  avgPrice: number;
  predictedChange: string;
}

export interface PredictionBody {
  success: boolean;
  token: string;
  prediction: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
  inputSources: InputSource[];
  calculation: Calculation;
}

export interface Payment {
  signature: string;
  from: string;
  to: string;
  amount: string;
  asset: string;
  network: string;
  timestamp: number;
}

export interface RequestInfo {
  method: string;
  path: string;
  query: string;
  headers: Record<string, string>;
  bodyHash: string | null;
}

export interface ResponseInfo {
  status: number;
  headers: Record<string, string>;
  body: PredictionBody;
  bodyHash: string;
}

export interface Timestamps {
  requested: string;
  responded: string;
}

export interface Receipt {
  x402ReceiptVersion: string;
  paymentId: string;
  payment: Payment;
  request: RequestInfo;
  response: ResponseInfo;
  timestamps: Timestamps;
}

export interface X402PaymentRequired {
  x402Version: number;
  accepts: Array<{
    scheme: string;
    network: string;
    maxAmountRequired: string;
    asset: string;
    payTo: string;
    extra?: {
      name?: string;
      version?: string;
    };
  }>;
}

export interface TLSProof {
  version: string;
  url: string;
  timestamp: string;
  options: string[];
  hash: string;
  signature: string;
  notary: string;
}

export interface Attestation {
  type: 'github' | 'twitter' | 'wallet' | 'mcp';
  identifier: string;
  attester: string;
  timestamp: string;
  signature: string;
}

export interface CrossContextIdentity {
  wallet: string;
  github?: string;
  twitter?: string;
  attestations: Attestation[];
  mcpServers: MCPServerConfig[];
  createdAt: string;
}

export interface MCPServerConfig {
  name: string;
  url: string;
  x402Enabled: boolean;
  price?: string;
  authorizedRepo?: string;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected';
export type ProofStatus = 'idle' | 'generating' | 'complete' | 'error';
