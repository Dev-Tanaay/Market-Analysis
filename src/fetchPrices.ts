/**
 * Code 2: Fetch Historical Prices for NIFTY 50 Stocks
 * Fetches last 5 trading sessions closing prices from Yahoo Finance
 */

import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

interface Stock {
    symbol: string;
    companyName: string;
    sector: string;
}

interface PriceData {
    symbol: string;
    companyName: string;
    sector: string;
    prices: number[];
    currentPrice: number;
    priceChange: number;
}

// Yahoo Finance API for historical data
async function fetchHistoricalPrices(symbol: string): Promise<number[]> {
    // Convert NSE symbol to Yahoo Finance format (.NS suffix for NSE stocks)
    const yahooSymbol = `${symbol}.NS`;

    // Calculate date range (last 10 days to ensure we get 5 trading days)
    const endDate = Math.floor(Date.now() / 1000);
    const startDate = endDate - (15 * 24 * 60 * 60); // 15 days ago

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?period1=${startDate}&period2=${endDate}&interval=1d`;

    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
            timeout: 10000,
        });

        const result = response.data;
        if (!result.chart?.result?.[0]?.indicators?.quote?.[0]?.close) {
            throw new Error('Invalid response structure');
        }

        const closePrices = result.chart.result[0].indicators.quote[0].close;

        // Filter out null values and get last 5 trading days
        const validPrices = closePrices.filter((p: number | null): p is number => p !== null);
        return validPrices.slice(-5);
    } catch (error) {
        console.error(`  Failed to fetch prices for ${symbol}`);
        return [];
    }
}

async function main(): Promise<void> {
    // Read stocks from Code 1 output
    const stocksPath = path.join(__dirname, '..', 'data', 'stocks.json');

    if (!fs.existsSync(stocksPath)) {
        console.error('stocks.json not found. Please run fetchStocks.ts first.');
        process.exit(1);
    }

    const stocks: Stock[] = JSON.parse(fs.readFileSync(stocksPath, 'utf-8'));
    console.log(`Fetching historical prices for ${stocks.length} stocks...\n`);

    const priceData: PriceData[] = [];
    let successCount = 0;
    let failCount = 0;

    for (const stock of stocks) {
        process.stdout.write(`Fetching ${stock.symbol}... `);

        const prices = await fetchHistoricalPrices(stock.symbol);

        if (prices.length >= 2) {
            const currentPrice = prices[prices.length - 1];
            const oldPrice = prices[0];
            const priceChange = ((currentPrice - oldPrice) / oldPrice) * 100;

            priceData.push({
                symbol: stock.symbol,
                companyName: stock.companyName,
                sector: stock.sector,
                prices,
                currentPrice,
                priceChange,
            });

            console.log(`OK (${prices.length} days, ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%)`);
            successCount++;
        } else {
            console.log('FAILED (insufficient data)');
            failCount++;
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Save to JSON file
    const outputPath = path.join(__dirname, '..', 'data', 'prices.json');
    fs.writeFileSync(outputPath, JSON.stringify(priceData, null, 2));

    console.log(`\n========================================`);
    console.log(`Successfully fetched: ${successCount} stocks`);
    console.log(`Failed: ${failCount} stocks`);
    console.log(`Saved to ${outputPath}`);
}

main();
