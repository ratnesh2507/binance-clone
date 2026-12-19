import { useMemo, useState } from "react";
import MarketRow from "../components/MarketRow";
import { useMarkets } from "../hooks/useMarkets";

const SYMBOLS = [
  "BTCUSDT",
  "ETHUSDT",
  "BNBUSDT",
  "SOLUSDT",
  "XRPUSDT",
  "DOGEUSDT",
  "ADAUSDT",
  "TRXUSDT",
  "LINKUSDT",
  "AVAXUSDT",
];

export default function Stocks() {
  const { data: markets, isPending, error } = useMarkets(SYMBOLS);
  const [search, setSearch] = useState("");

  const visibleMarkets = useMemo(() => {
    if (!markets) return [];
    // Let "btc/usdt" match "BTCUSDT" too.
    const query = search.trim().toUpperCase().replace("/", "");

    return [...markets]
      .filter((market) => market.symbol.includes(query))
      .sort(
        (a, b) => Number(b.priceChangePercent) - Number(a.priceChangePercent),
      );
  }, [markets, search]);

  return (
    <section className="panel">
      <h1 className="page-title">Spot markets</h1>
      <p className="mt-3 text-zinc-400">
        Live prices from Binance, updated every 10 seconds.
      </p>

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search pairs, e.g. BTC"
        aria-label="Search pairs"
        className="mt-6 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
      />

      <div className="mt-4 overflow-x-auto rounded-lg border border-zinc-800">
        <div className="min-w-160">
          <div className="grid grid-cols-5 bg-zinc-900 px-4 py-3 text-sm text-zinc-400">
            <span>Pair</span>
            <span className="text-right">Last price</span>
            <span className="text-right">24h change</span>
            <span className="text-right">24h high</span>
            <span className="text-right">24h low</span>
          </div>

          {isPending && (
            <p className="px-4 py-6 text-zinc-400">Loading markets…</p>
          )}
          {error && (
            <p role="alert" className="error px-4 py-6">
              {error.message}
            </p>
          )}
          {markets && visibleMarkets.length === 0 && (
            <p className="px-4 py-6 text-zinc-400">
              No pairs match “{search}”.
            </p>
          )}

          <div className="divide-y divide-zinc-800">
            {visibleMarkets.map((market) => (
              <MarketRow key={market.symbol} {...market} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
