/**
 * Code 1: Fetch NIFTY 50 Stocks with Sector Information
 * Scrapes NIFTY 50 constituents from NSE India API
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface Stock {
    symbol: string;
    companyName: string;
    sector: string;
}

interface NSEStockData {
    symbol: string;
    companyName?: string;
    industry?: string;
    meta?: {
        companyName?: string;
        industry?: string;
    };
}

const NSE_API_URL = 'https://www.nseindia.com/api/equity-stockIndices?index=NIFTY%2050';

async function fetchNifty50Stocks(): Promise<Stock[]> {
    console.log('Fetching NIFTY 50 stocks from NSE India...\n');

    try {
        // NSE requires specific headers to allow API access
        const response = await axios.get(NSE_API_URL, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'Referer': 'https://www.nseindia.com/market-data/live-equity-market',
                'Connection': 'keep-alive',
            },
            timeout: 30000,
        });

        const data = response.data;

        if (!data || !data.data) {
            throw new Error('Invalid response structure from NSE API');
        }

        const stocks: Stock[] = data.data
            .filter((stock: NSEStockData) => stock.symbol !== 'NIFTY 50') // Exclude index row
            .map((stock: NSEStockData) => ({
                symbol: stock.symbol,
                companyName: stock.companyName || stock.meta?.companyName || stock.symbol,
                sector: stock.industry || stock.meta?.industry || 'Unknown',
            }));

        console.log(`Successfully fetched ${stocks.length} stocks\n`);

        // Display stocks grouped by sector
        const sectorGroups: { [key: string]: string[] } = {};
        stocks.forEach(stock => {
            if (!sectorGroups[stock.sector]) {
                sectorGroups[stock.sector] = [];
            }
            sectorGroups[stock.sector].push(stock.symbol);
        });

        console.log('Stocks by Sector:');
        console.log('=================');
        Object.entries(sectorGroups).forEach(([sector, symbols]) => {
            console.log(`${sector}: ${symbols.join(', ')}`);
        });

        return stocks;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error('Failed to fetch from NSE API:', error.message);
            console.log('\nFalling back to alternative data source...');
        }
        throw error;
    }
}

async function main(): Promise<void> {
    try {
        const stocks = await fetchNifty50Stocks();

        // Save to JSON file
        const outputDir = path.join(__dirname, '..', 'data');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputPath = path.join(outputDir, 'stocks.json');
        fs.writeFileSync(outputPath, JSON.stringify(stocks, null, 2));

        console.log(`\nSaved ${stocks.length} stocks to ${outputPath}`);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
