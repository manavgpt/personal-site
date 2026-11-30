export default async function handler(req, res) {
    try {
        const response = await fetch(
            'https://query1.finance.yahoo.com/v8/finance/chart/%5ENSEI?interval=1d&range=1d',
            { headers: { 'User-Agent': 'Mozilla/5.0' } }
        );

        if (!response.ok) throw new Error('Market feed unavailable');

        const data = await response.json();
        const meta = data?.chart?.result?.[0]?.meta;
        const price = meta?.regularMarketPrice;
        const prevClose = meta?.chartPreviousClose ?? meta?.previousClose;

        if (typeof price !== 'number' || typeof prevClose !== 'number') {
            throw new Error('Invalid market payload');
        }

        const change = price - prevClose;
        const changePercent = Number(((change / prevClose) * 100).toFixed(2));

        res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
        return res.status(200).json({
            symbol: 'NIFTY 50',
            price: Number(price.toFixed(2)),
            changePercent,
            isUp: change >= 0,
        });
    } catch (err) {
        return res.status(500).json({ error: 'Failed to fetch NIFTY 50 data' });
    }
}