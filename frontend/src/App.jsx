import { useState } from 'react';
import { useAccount, useReadContract, useWriteContract, useWatchContractEvent } from 'wagmi';
import { parseEther } from 'viem';
import { useAppKit } from '@reown/appkit/react';

const SKALE_NFT_ABI = [
  {
    "inputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}],
    "name": "getListing",
    "outputs": [
      {"internalType": "uint256", "name": "tokenId", "type": "uint256"},
      {"internalType": "uint256", "name": "price", "type": "uint256"},
      {"internalType": "address", "name": "seller", "type": "address"},
      {"internalType": "bool", "name": "active", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "to", "type": "address"}, {"internalType": "string", "name": "uri", "type": "string"}],
    "name": "mint",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}, {"internalType": "uint256", "name": "price", "type": "uint256"}],
    "name": "listItem",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}],
    "name": "buyItem",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "uint256", "name": "tokenId", "type": "uint256"}],
    "name": "cancelListing",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "price", "type": "uint256"},
      {"indexed": true, "internalType": "address", "name": "seller", "type": "address"}
    ],
    "name": "ItemListed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "price", "type": "uint256"},
      {"indexed": true, "internalType": "address", "name": "seller", "type": "address"},
      {"indexed": true, "internalType": "address", "name": "buyer", "type": "address"}
    ],
    "name": "ItemSold",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256"},
      {"indexed": true, "internalType": "address", "name": "minter", "type": "address"},
      {"indexed": false, "internalType": "string", "name": "uri", "type": "string"}
    ],
    "name": "NFTMinted",
    "type": "event"
  }
];

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

function App() {
  const { address, isConnected } = useAccount();
  const [tokenId, setTokenId] = useState('');
  const [price, setPrice] = useState('');
  const [tokenURI, setTokenURI] = useState('');
  const [events, setEvents] = useState([]);

  const { writeContract: mint } = useWriteContract();
  const { writeContract: listItem } = useWriteContract();
  const { writeContract: buyItem } = useWriteContract();
  const { writeContract: cancelListing } = useWriteContract();

  const { data: listing } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: SKALE_NFT_ABI,
    functionName: 'getListing',
    args: tokenId ? BigInt(tokenId) : undefined,
    query: { enabled: !!tokenId }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: SKALE_NFT_ABI,
    eventName: 'ItemListed',
    onLog: (log) => {
      setEvents(prev => [...prev, { type: 'Listed', ...log.args, timestamp: Date.now() }]);
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: SKALE_NFT_ABI,
    eventName: 'ItemSold',
    onLog: (log) => {
      setEvents(prev => [...prev, { type: 'Sold', ...log.args, timestamp: Date.now() }]);
    }
  });

  useWatchContractEvent({
    address: CONTRACT_ADDRESS,
    abi: SKALE_NFT_ABI,
    eventName: 'NFTMinted',
    onLog: (log) => {
      setEvents(prev => [...prev, { type: 'Minted', ...log.args, timestamp: Date.now() }]);
    }
  });

  const handleMint = async () => {
    try {
      mint({
        address: CONTRACT_ADDRESS,
        abi: SKALE_NFT_ABI,
        functionName: 'mint',
        args: [address, tokenURI || `ipfs://Qm${Math.random().toString(16).slice(2)}`]
      });
    } catch (error) {
      console.error('Mint failed:', error);
    }
  };

  const handleListItem = async () => {
    try {
      listItem({
        address: CONTRACT_ADDRESS,
        abi: SKALE_NFT_ABI,
        functionName: 'listItem',
        args: [BigInt(tokenId), parseEther(price)]
      });
    } catch (error) {
      console.error('List failed:', error);
    }
  };

  const handleBuyItem = async () => {
    try {
      buyItem({
        address: CONTRACT_ADDRESS,
        abi: SKALE_NFT_ABI,
        functionName: 'buyItem',
        args: [BigInt(tokenId)],
        value: listing?.[1] || parseEther(price)
      });
    } catch (error) {
      console.error('Buy failed:', error);
    }
  };

  const handleCancelListing = async () => {
    try {
      cancelListing({
        address: CONTRACT_ADDRESS,
        abi: SKALE_NFT_ABI,
        functionName: 'cancelListing',
        args: [BigInt(tokenId)]
      });
    } catch (error) {
      console.error('Cancel failed:', error);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem', fontFamily: 'system-ui' }}>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1>SKALE NFT Marketplace</h1>
        <p style={{ color: '#666' }}>Powered by SKALE Network</p>
      </header>

      {!isConnected ? (
        <div style={{ textAlign: 'center', padding: '2rem', background: '#f5f5f5', borderRadius: '8px' }}>
          <appkit-connect-button />
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <section style={{ padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
            <h2>Mint NFT</h2>
            <input
              type="text"
              placeholder="Token URI (optional)"
              value={tokenURI}
              onChange={(e) => setTokenURI(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <button onClick={handleMint} style={{ padding: '0.5rem 1rem', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Mint NFT
            </button>
          </section>

          <section style={{ padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
            <h2>Marketplace Actions</h2>
            <input
              type="number"
              placeholder="Token ID"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <input
              type="text"
              placeholder="Price (ETH)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button onClick={handleListItem} disabled={!tokenId || !price} style={{ padding: '0.5rem 1rem', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: (!tokenId || !price) ? 0.5 : 1 }}>
                List Item
              </button>
              <button onClick={handleBuyItem} disabled={!tokenId} style={{ padding: '0.5rem 1rem', background: '#ffc107', color: 'black', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: !tokenId ? 0.5 : 1 }}>
                Buy Item
              </button>
              <button onClick={handleCancelListing} disabled={!tokenId} style={{ padding: '0.5rem 1rem', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: !tokenId ? 0.5 : 1 }}>
                Cancel Listing
              </button>
            </div>

            {listing && listing[3] && (
              <div style={{ marginTop: '1rem', padding: '1rem', background: '#e9ecef', borderRadius: '4px' }}>
                <p><strong>Token ID:</strong> {listing[0]?.toString()}</p>
                <p><strong>Price:</strong> {listing[1] ? `${Number(listing[1]) / 1e18} ETH` : 'N/A'}</p>
                <p><strong>Seller:</strong> {listing[2]}</p>
                <p><strong>Status:</strong> {listing[3] ? 'Active' : 'Inactive'}</p>
              </div>
            )}
          </section>

          <section style={{ padding: '1.5rem', background: '#f9f9f9', borderRadius: '8px' }}>
            <h2>Recent Events</h2>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {events.length === 0 ? (
                <p style={{ color: '#666' }}>No events yet</p>
              ) : (
                events.slice().reverse().map((event, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'white', marginBottom: '0.5rem', borderRadius: '4px', border: '1px solid #eee' }}>
                    <span style={{ fontWeight: 'bold', color: event.type === 'Sold' ? '#28a745' : event.type === 'Listed' ? '#ffc107' : '#007bff' }}>
                      {event.type}
                    </span>
                    {event.tokenId && <span> - Token #{event.tokenId.toString()}</span>}
                    {event.price && <span> - {Number(event.price) / 1e18} ETH</span>}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
