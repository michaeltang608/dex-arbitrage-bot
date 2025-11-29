# Arbitrage Bot Backend

A backend service built with TypeScript and Express to interact with Solidity smart contracts and expose RESTful APIs.

## Features

- 🔗 Multi-chain support (Arbitrum, Ethereum, Polygon, BSC)
- 🪙 Token info queries (symbol, name, decimals, totalSupply)
- 💰 Token balance queries
- 🛡️ Comprehensive error handling and logging
- 📊 Health check endpoint
- 🔧 Configurable chain networks

## Tech Stack

- **Node.js** + **TypeScript**
- **Express.js** - Web framework
- **Ethers.js** - Ethereum interaction
- **Winston** - Logging
- **Helmet** - Security middleware
- **CORS** - Cross-origin support

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Environment setup

Copy the environment template and configure:

```bash
cp env.example .env
```

Edit the `.env` file and set your RPC endpoints:

```env
# Server
PORT=3000
NODE_ENV=development

# Blockchain
ARBITRUM_RPC_URL=https://arb1.arbitrum.io/rpc
ETHEREUM_RPC_URL=https://eth.llamarpc.com
POLYGON_RPC_URL=https://polygon.llamarpc.com
BSC_RPC_URL=https://bsc.llamarpc.com

# API Keys (optional, for better rate limits)
ALCHEMY_API_KEY=your_alchemy_key
INFURA_API_KEY=your_infura_key

# Log level
LOG_LEVEL=info
```

### 3. Start the service

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm run build
npm start
```

## API Docs

### Base info

- **Base URL**: `http://localhost:3000`
- **Content-Type**: `application/json`

### Endpoints

#### 1. Health check

```http
GET /health
```

Response:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "chain": "arbitrum"
}
```

#### 2. Get token info

```http
GET /api/tokens/{address}?chain={chain}
```

Params:

- `address` (path param): Token contract address
- `chain` (query param, optional): Chain name (arbitrum, ethereum, polygon, bsc)

Example:

```http
GET /api/tokens/0xA0b86a33E6441b8c4C8C0e4b8b8c4C8C0e4b8b8c4?chain=arbitrum
```

Response:

```json
{
  "success": true,
  "data": {
    "address": "0xa0b86a33e6441b8c4c8c0e4b8b8c4c8c0e4b8b8c4",
    "symbol": "USDC",
    "name": "USD Coin",
    "decimals": 6,
    "totalSupply": "1000000000000000",
    "chainId": 42161,
    "chainName": "Arbitrum One"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### 3. Get token balance

```http
GET /api/tokens/{address}/balance?wallet={wallet}&chain={chain}
```

Params:

- `address` (path param): Token contract address
- `wallet` (query param): Wallet address
- `chain` (query param, optional): Chain name

Example:

```http
GET /api/tokens/0xA0b86a33E6441b8c4C8C0e4b8b8c4C8C0e4b8b8c4/balance?wallet=0x1234567890123456789012345678901234567890&chain=arbitrum
```

Response:

```json
{
  "success": true,
  "data": {
    "balance": "1000000000",
    "tokenAddress": "0xa0b86a33e6441b8c4c8c0e4b8b8c4c8c0e4b8b8c4",
    "walletAddress": "0x1234567890123456789012345678901234567890"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### 4. Get supported chains

```http
GET /api/tokens/chains
```

Response:

```json
{
  "success": true,
  "data": [
    {
      "name": "Arbitrum One",
      "chainId": 42161,
      "rpcUrl": "https://arb1.arbitrum.io/rpc",
      "blockExplorer": "https://arbiscan.io"
    }
  ],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### 5. Get chain info

```http
GET /api/tokens/chains/{chain}
```

Params:

- `chain` (path param): Chain name

Response:

```json
{
  "success": true,
  "data": {
    "name": "Arbitrum One",
    "chainId": 42161,
    "rpcUrl": "https://arb1.arbitrum.io/rpc",
    "blockExplorer": "https://arbiscan.io",
    "currentBlock": 12345678
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Supported Chains

| Chain    | Chain ID | Default RPC                  |
| -------- | -------- | ---------------------------- |
| Arbitrum | 42161    | https://arb1.arbitrum.io/rpc |
| Ethereum | 1        | https://eth.llamarpc.com     |
| Polygon  | 137      | https://polygon.llamarpc.com |
| BSC      | 56       | https://bsc.llamarpc.com     |

## Error Handling

All API endpoints return a unified error format:

```json
{
  "error": {
    "message": "Error description",
    "statusCode": 400,
    "timestamp": "2024-01-01T00:00:00.000Z",
    "path": "/api/tokens/invalid-address"
  }
}
```

Common error codes:

- `400` - Bad request
- `404` - Not found
- `500` - Internal server error

## Development

### Project structure

```
src/
├── controllers/     # Controllers
├── middleware/      # Middleware
├── routes/          # Routes
├── services/        # Business logic services
├── types/           # TypeScript types
├── utils/           # Utility functions
└── index.ts         # App entry
```

### Scripts

- `npm run dev` - Start in development mode
- `npm run build` - Build the project
- `npm start` - Start in production mode
- `npm run lint` - Lint the code
- `npm test` - Run tests

### Logs

Log files are stored in the `logs/` directory:

- `error.log` - Error logs
- `combined.log` - All logs

## Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment variables

Ensure the correct environment variables are set in production, especially:

- `NODE_ENV=production`
- Valid RPC endpoints
- Appropriate log level

## License

MIT License
