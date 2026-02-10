import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createAppKit } from '@reown/appkit/react';
import { sepolia, mainnet } from '@reown/appkit/networks';
import { config, skaleBaseSepolia } from './config';
import App from './App.jsx';
import './index.css';

// Query Client for wagmi
const queryClient = new QueryClient();

// Create AppKit modal
createAppKit({
  adapters: [],
  networks: [mainnet, sepolia, {
    ...skaleBaseSepolia,
    caipNetworkId: `eip155:${skaleBaseSepolia.id}`,
    chainId: skaleBaseSepolia.id,
    currency: skaleBaseSepolia.nativeCurrency.symbol,
    explorerUrl: skaleBaseSepolia.blockExplorers.default.url,
    name: skaleBaseSepolia.name,
    rpcUrl: skaleBaseSepolia.rpcUrls.default.http[0],
  }],
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'default-project-id',
  metadata: {
    name: 'SKALE NFT Marketplace',
    description: 'NFT Marketplace on SKALE Network',
    url: 'https://skale.network',
    icons: ['https://skale.network/favicon.ico'],
  },
  features: {
    analytics: true,
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>,
);
