/**
 * Sector Momentum Analysis
 * Calculates average percentage price change per sector
 * and outputs ranked list in descending order
 */

import * as fs from 'fs';
import * as path from 'path';

interface PriceData {
    symbol: string;
    companyName: string;
    sector: string;
    prices: number[];
    currentPrice: number;
    priceChange: number;
}

interface SectorAnalysis {
    sector: string;
    averageChange: number;
    stockCount: number;
    stocks: string[];
}

function analyzeSectorMomentum(priceData: PriceData[]): SectorAnalysis[] {
    // Group stocks by sector
    const sectorGroups: { [sector: string]: PriceData[] } = {};

    priceData.forEach(stock => {
        if (!sectorGroups[stock.sector]) {
            sectorGroups[stock.sector] = [];
        }
        sectorGroups[stock.sector].push(stock);
    });

    // Calculate average price change per sector
    const sectorAnalysis: SectorAnalysis[] = Object.entries(sectorGroups).map(([sector, stocks]) => {
        const totalChange = stocks.reduce((sum, stock) => sum + stock.priceChange, 0);
        const averageChange = totalChange / stocks.length;

        return {
            sector,
            averageChange,
            stockCount: stocks.length,
            stocks: stocks.map(s => s.symbol),
        };
    });

    // Sort by average change in descending order
    sectorAnalysis.sort((a, b) => b.averageChange - a.averageChange);

    return sectorAnalysis;
}

function main(): void {
    // Read price data from Code 2 output
    const pricesPath = path.join(__dirname, '..', 'data', 'prices.json');

    if (!fs.existsSync(pricesPath)) {
        console.error('prices.json not found. Please run fetchPrices.ts first.');
        process.exit(1);
    }

    const priceData: PriceData[] = JSON.parse(fs.readFileSync(pricesPath, 'utf-8'));
    console.log(`Analyzing momentum for ${priceData.length} stocks...\n`);

    const sectorAnalysis = analyzeSectorMomentum(priceData);

    // Output in required format
    sectorAnalysis.forEach((sector) => {
        console.log(`Sector: ${sector.sector}, Average Price Change: ${sector.averageChange.toFixed(2)}%`);
    });
}

main();
