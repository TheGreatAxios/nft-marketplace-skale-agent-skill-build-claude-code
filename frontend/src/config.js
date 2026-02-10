import { http, createConfig } from 'wagmi';
import { walletConnect, injected, coinbaseWallet } from 'wagmi/connectors';

// Custom SKALE Base Sepolia Testnet chain
export const skaleBaseSepolia = {
  id: 10202163732207241,
  name: 'SKALE Base Sepolia Testnet',
  nativeCurrency: { name: 'sFUEL', symbol: 'sFUEL', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.sepolia-base.skale.network'] },
  },
  blockExplorers: {
    default: { name: 'SKALE Explorer', url: 'https://sepolia-base-explorer.skale.network' },
  },
  testnet: true,
};

export const config = createConfig({
  chains: [skaleBaseSepolia],
  connectors: [
    walletConnect({
      projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'your-project-id',
      metadata: {
        name: 'SKALE NFT Marketplace',
        description: 'NFT Marketplace on SKALE Network',
        url: 'https://skale.network',
        icons: ['https://skale.network/favicon.ico'],
      },
    }),
    injected({ target: 'metaMask' }),
    coinbaseWallet(),
  ],
  transports: {
    [skaleBaseSepolia.id]: http(),
  },
  ssr: true,
});
