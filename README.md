# SKALE NFT Marketplace

NFT Marketplace dApp built on SKALE Base Sepolia Testnet with zero gas fees.

## Features

- Mint NFTs with custom metadata
- List NFTs for sale
- Buy NFTs from marketplace
- Cancel listings
- Real-time event updates

## Smart Contracts

### Contract: SkaleNFT.sol

**Location:** `skale-nft-marketplace/src/SkaleNFT.sol`

**Functions:**
- `mint(address to, string uri)` - Mint new NFT
- `listItem(uint256 tokenId, uint256 price)` - List NFT for sale
- `buyItem(uint256 tokenId)` - Purchase listed NFT
- `cancelListing(uint256 tokenId)` - Cancel active listing
- `getListing(uint256 tokenId)` - Get listing details

## Setup

### 1. Install Dependencies

```bash
# Smart contracts
cd skale-nft-marketplace
forge install OpenZeppelin/openzeppelin-contracts

# Frontend
cd ../frontend
npm install
```

### 2. Environment Variables

Create `.env` in `frontend/`:

```bash
cp frontend/.env.example frontend/.env
```

Edit `.env` with your values:
```env
VITE_WALLETCONNECT_PROJECT_ID=your-project-id-here
VITE_CONTRACT_ADDRESS=0x... # Deployed contract address
```

### 3. Deploy to SKALE Base Sepolia

**RPC:** `https://rpc.sepolia-base.skale.network`
**Chain ID:** `10202163732207241`
**Explorer:** `https://sepolia-base-explorer.skale.network`

```bash
cd skale-nft-marketplace

# Set private key
export PRIVATE_KEY=0x... # Your private key

# Deploy with SKALE-specific flags
forge script script/Deploy.s.s \
  --rpc-url https://rpc.sepolia-base.skale.network \
  --private-key $PRIVATE_KEY \
  --legacy \
  --slow \
  --broadcast
```

### 4. Run Frontend

```bash
cd frontend
npm run dev
```

## SKALE-Specific Notes

- **Zero Gas Fees:** SKALE chains have zero gas fees (users only pay for transaction submission)
- **sFUEL:** Native token for gas on testnets (faucet available at https://faucet.skale.network)
- **Compiler:** Using Solidity 0.8.24 (Shanghai compatible)
- **Deployment:** Always use `--legacy --slow` flags for SKALE

## Project Structure

```
.
├── skale-nft-marketplace/     # Foundry smart contracts
│   ├── src/
│   │   └── SkaleNFT.sol       # NFT + Marketplace contract
│   ├── script/
│   │   └── Deploy.s.sol        # Deployment script
│   └── foundry.toml
└── frontend/                   # Vite + React app
    ├── src/
    │   ├── App.jsx             # Main app component
    │   ├── config.js           # wagmi + SKALE config
    │   └── main.jsx            # Entry point
    └── .env.example
```

## License

MIT
