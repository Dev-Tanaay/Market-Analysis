# NIFTY 50 Sector Momentum Analysis

A TypeScript tool that dynamically scrapes NIFTY 50 stocks with sector information and calculates sector-wise momentum based on the last 5 trading sessions.

## Features

- **Dynamic Data Fetching**: No hardcoded stock lists - all data is scraped live from NSE India and Yahoo Finance
- **Sector Momentum Analysis**: Calculates average percentage price change per sector
- **Ranked Output**: Sectors sorted by momentum in descending order

## Quick Start

```bash
npm install && npm start
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm

## Installation

```bash
git clone https://github.com/Dev-Tanaay/Market-Analysis
cd market-analysis
npm install
```

## Usage

### Complete Development Run (One Command)
```bash
npm start
```
This builds the TypeScript files and runs the full pipeline from the `dist/` directory.

### Individual Tasks (Runs from Source)
For development, you can run files directly using `ts-node`:

**Code 1 - Fetch NIFTY 50 Stocks with Sectors:**
```bash
npm run fetch-stocks
```

**Code 2 - Fetch Historical Prices (Last 5 Trading Days):**
```bash
npm run fetch-prices
```

**Momentum Analysis:**
```bash
npm run analyze
```


## Output Format

```
Sector: Iron & Steel, Average Price Change: 2.61%
Sector: Aluminium, Average Price Change: 2.28%
Sector: Gems Jewellery And Watches, Average Price Change: 1.66%
...
```

## Project Structure

```
market-analysis/
├── src/
│   ├── fetchStocks.ts   
│   ├── fetchPrices.ts   
│   └── analyze.ts       
├── data/
│   ├── stocks.json      
│   └── prices.json      
├── package.json
├── tsconfig.json
└── README.md
```

## Data Sources

- **Stock List & Sectors**: NSE India API (`nseindia.com`)
- **Historical Prices**: Yahoo Finance API

## Formula

```
Percentage Price Change = ((current_price - price_5_days_ago) / price_5_days_ago) * 100
Sector Average = Mean of all stocks' percentage changes in that sector
```
