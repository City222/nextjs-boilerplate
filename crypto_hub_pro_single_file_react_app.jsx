import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Search,
  Moon,
  Sun,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Rocket,
  Star,
  StarOff,
  BookOpen,
  Wallet,
  Globe,
  Newspaper,
  Calculator,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ------------------------------------------------------------
// CryptoHub Pro — Single-file demo app
// Notes:
// - This is a client-side demo with mock data and local state.
// - Swap the fetchers in useEffect with real APIs (e.g., CoinGecko/CryptoCompare/NewsAPI) when you have keys.
// - Designed with Tailwind + shadcn/ui + Recharts + Framer Motion.
// ------------------------------------------------------------

const MOCK_COINS = [
  {
    id: "btc",
    name: "Bitcoin",
    symbol: "BTC",
    price: 61234.56,
    change24h: 2.35,
    marketCap: 1_205_000_000_000,
    volume24h: 32_500_000_000,
    sparkline: Array.from({ length: 30 }, (_, i) => ({ t: i, p: 56000 + Math.sin(i / 3) * 2500 + i * 120 })),
  },
  {
    id: "eth",
    name: "Ethereum",
    symbol: "ETH",
    price: 2845.91,
    change24h: -1.12,
    marketCap: 345_000_000_000,
    volume24h: 15_900_000_000,
    sparkline: Array.from({ length: 30 }, (_, i) => ({ t: i, p: 2600 + Math.cos(i / 2) * 120 + i * 8 })),
  },
  {
    id: "sol",
    name: "Solana",
    symbol: "SOL",
    price: 157.22,
    change24h: 4.88,
    marketCap: 72_500_000_000,
    volume24h: 5_100_000_000,
    sparkline: Array.from({ length: 30 }, (_, i) => ({ t: i, p: 120 + Math.sin(i / 4) * 10 + i * 1.4 })),
  },
  {
    id: "usdt",
    name: "Tether",
    symbol: "USDT",
    price: 1.0,
    change24h: 0.02,
    marketCap: 120_000_000_000,
    volume24h: 46_000_000_000,
    sparkline: Array.from({ length: 30 }, (_, i) => ({ t: i, p: 1 + Math.sin(i / 6) * 0.005 })),
  },
  {
    id: "xrp",
    name: "XRP",
    symbol: "XRP",
    price: 0.64,
    change24h: -0.45,
    marketCap: 34_000_000_000,
    volume24h: 2_000_000_000,
    sparkline: Array.from({ length: 30 }, (_, i) => ({ t: i, p: 0.5 + Math.cos(i / 5) * 0.05 + i * 0.003 })),
  },
];

const MOCK_NEWS = [
  {
    id: 1,
    title: "Spotlight: Bitcoin holds key range as liquidity improves",
    source: "CryptoJournal",
    time: "2h ago",
    summary: "BTC steadies above support while majors diverge; traders eye macro data.",
    tag: "Markets",
  },
  {
    id: 2,
    title: "Layer-2s race for TPS without sacrificing security",
    source: "ChainDaily",
    time: "5h ago",
    summary: "New benchmarks show selective throughput gains across leading L2s.",
    tag: "Tech",
  },
  {
    id: 3,
    title: "On-chain trends: wallets with small balances hit ATH",
    source: "GlassKnots",
    time: "8h ago",
    summary: "Retail accumulation continues despite volatility, per metrics.",
    tag: "On‑chain",
  },
];

const CURRENCIES = [
  { code: "USD", symbol: "$", rateToUSD: 1 },
  { code: "NGN", symbol: "₦", rateToUSD: 0.0011 }, // demo rate; replace with live FX
  { code: "EUR", symbol: "€", rateToUSD: 1.08 },
  { code: "GBP", symbol: "£", rateToUSD: 1.29 },
];

const numberFmt = (n) => n?.toLocaleString(undefined, { maximumFractionDigits: 2 });
const moneyFmt = (n, currency) => `${currency.symbol}${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const cap = (n) =>
  n >= 1e12 ? (n / 1e12).toFixed(2) + "T" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : numberFmt(n);

export default function CryptoHubPro() {
  const [dark, setDark] = useState(true);
  const [query, setQuery] = useState("");
  const [coins, setCoins] = useState(MOCK_COINS);
  const [selectedCoin, setSelectedCoin] = useState(MOCK_COINS[0]);
  const [watch, setWatch] = useState(["btc", "eth"]);
  const [sortKey, setSortKey] = useState("marketCap");
  const [sortDir, setSortDir] = useState("desc");
  const [currency, setCurrency] = useState(CURRENCIES[0]);

  // Portfolio state
  const [positions, setPositions] = useState([
    { id: "btc", amount: 0.15 },
    { id: "eth", amount: 1.8 },
  ]);

  // Converter
  const [convFrom, setConvFrom] = useState("btc");
  const [convAmount, setConvAmount] = useState(0.1);

  useEffect(() => {
    // Example: Plug real feeds here
    // fetch("/api/markets").then(r=>r.json()).then(setCoins)
    // fetch("/api/news").then(r=>r.json()).then(...)
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const arr = coins.filter((c) =>
      !q ? true : c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
    );
    return arr.sort((a, b) => {
      const aV = a[sortKey];
      const bV = b[sortKey];
      const cmp = aV > bV ? 1 : aV < bV ? -1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [coins, query, sortKey, sortDir]);

  const currencyFactor = 1 / currency.rateToUSD; // convert from USD → selected currency

  const toggleWatch = (id) =>
    setWatch((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const addPosition = (id, amount) => {
    setPositions((ps) => {
      const idx = ps.findIndex((p) => p.id === id);
      if (idx === -1) return [...ps, { id, amount }];
      const copy = [...ps];
      copy[idx] = { ...copy[idx], amount: copy[idx].amount + amount };
      return copy;
    });
  };

  const removePosition = (id) => setPositions((ps) => ps.filter((p) => p.id !== id));

  const portfolioSummary = useMemo(() => {
    const items = positions.map((p) => {
      const coin = coins.find((c) => c.id === p.id);
      const value = (coin?.price || 0) * p.amount;
      return { ...p, name: coin?.name || p.id, valueUSD: value };
    });
    const total = items.reduce((sum, it) => sum + it.valueUSD, 0);
    return { items, total };
  }, [positions, coins]);

  const converterValue = useMemo(() => {
    const coin = coins.find((c) => c.id === convFrom);
    const usd = (coin?.price || 0) * convAmount;
    return {
      usd,
      converted: usd * currencyFactor,
      coin,
    };
  }, [convFrom, convAmount, coins, currencyFactor]);

  const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1", "#a4de6c"];

  return (
    <div className={dark ? "dark" : ""}>
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900 transition-colors dark:from-slate-900 dark:to-slate-950 dark:text-slate-100">
        {/* Header */}
        <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/70 border-b dark:bg-slate-900/70 dark:supports-[backdrop-filter]:bg-slate-900/60">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
            <div className="flex items-center gap-2 font-bold text-xl">
              <Rocket className="h-6 w-6 text-indigo-600 dark:text-indigo-400" /> CryptoHub <span className="hidden sm:inline">Pro</span>
            </div>
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" />
                <Input
                  className="pl-9"
                  placeholder="Search coins (e.g., BTC, ETH)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <Select value={currency.code} onValueChange={(v) => setCurrency(CURRENCIES.find(c=>c.code===v) || CURRENCIES[0])}>
                <SelectTrigger className="w-[110px]"><SelectValue placeholder="Currency" /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>{c.code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon" onClick={() => setDark((d) => !d)} aria-label="Toggle theme">
                {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 py-10 grid lg:grid-cols-2 gap-6 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
              Track, trade (sim), and learn crypto — all in one place
            </h1>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
              Live prices, portfolio, converter, curated news, and a beginner‑friendly hub. Replace mock feeds with real APIs in minutes.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="rounded-2xl">
                <TrendingUp className="h-4 w-4 mr-2" /> Explore Markets
              </Button>
              <Button size="lg" variant="outline" className="rounded-2xl">
                <BookOpen className="h-4 w-4 mr-2" /> Learn Crypto
              </Button>
            </div>
            <div className="mt-4 flex gap-2 flex-wrap">
              <Badge variant="secondary">No server required</Badge>
              <Badge variant="secondary">API-ready</Badge>
              <Badge variant="secondary">Responsive</Badge>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <Card className="rounded-2xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Market Snapshot</CardTitle>
                <CardDescription>30‑day sparkline for selected asset</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Select value={selectedCoin.id} onValueChange={(v)=>setSelectedCoin(coins.find(c=>c.id===v) || coins[0])}>
                      <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {coins.map(c=> <SelectItem key={c.id} value={c.id}>{c.name} ({c.symbol})</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Badge variant={selectedCoin.change24h>=0 ? "default" : "destructive"} className="rounded-xl">
                      {selectedCoin.change24h>=0 ? <ArrowUpRight className="h-3 w-3 mr-1"/> : <ArrowDownRight className="h-3 w-3 mr-1"/>}
                      {selectedCoin.change24h.toFixed(2)}%
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{moneyFmt(selectedCoin.price * currencyFactor, currency)}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Market cap: {currency.symbol}{cap(selectedCoin.marketCap * currencyFactor)}</div>
                  </div>
                </div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={selectedCoin.sparkline} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                      <XAxis dataKey="t" hide />
                      <YAxis hide domain={["dataMin", "dataMax"]} />
                      <Tooltip formatter={(v)=>moneyFmt(v * currencyFactor, currency)} labelFormatter={(l)=>`Day ${l}`} />
                      <Line type="monotone" dataKey="p" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* Markets Table & Watchlist */}
        <section className="max-w-7xl mx-auto px-4 pb-4">
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 rounded-2xl">
              <CardHeader>
                <CardTitle>Top Markets</CardTitle>
                <CardDescription>Sortable list with watchlist controls</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-slate-500">
                      <tr>
                        {[
                          ["name", "Asset"],
                          ["price", "Price"],
                          ["change24h", "24h"],
                          ["marketCap", "Mkt Cap"],
                          ["volume24h", "24h Vol"],
                          ["watch", "Watch"],
                        ].map(([key, label]) => (
                          <th key={key} className="py-2 pr-4">
                            <button
                              onClick={() => {
                                if (key === "watch") return;
                                setSortKey(key);
                                setSortDir((d) => (sortKey === key ? (d === "asc" ? "desc" : "asc") : "desc"));
                              }}
                              className="flex items-center gap-1 hover:underline"
                            >
                              {label}
                              {sortKey === key && (
                                <span className="text-xs opacity-60">{sortDir === "asc" ? "▲" : "▼"}</span>
                              )}
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((c) => (
                        <tr key={c.id} className="border-t hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500" />
                              <div>
                                <div className="font-medium">{c.name} <span className="uppercase text-xs opacity-70">{c.symbol}</span></div>
                                <div className="text-xs opacity-70">Ranked by market cap</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4 font-medium">{moneyFmt(c.price * currencyFactor, currency)}</td>
                          <td className={`py-3 pr-4 font-medium ${c.change24h >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                            <span className="inline-flex items-center gap-1">
                              {c.change24h >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                              {c.change24h.toFixed(2)}%
                            </span>
                          </td>
                          <td className="py-3 pr-4">{currency.symbol}{cap(c.marketCap * currencyFactor)}</td>
                          <td className="py-3 pr-4">{currency.symbol}{cap(c.volume24h * currencyFactor)}</td>
                          <td className="py-3 pr-4">
                            <Button variant="ghost" size="icon" onClick={() => toggleWatch(c.id)} aria-label="Toggle watchlist">
                              {watch.includes(c.id) ? <Star className="h-4 w-4 text-amber-500" /> : <StarOff className="h-4 w-4" />}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Watchlist</CardTitle>
                <CardDescription>Quick glance of your favorites</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {watch.length === 0 && (
                  <div className="text-sm text-slate-500">No assets yet. Click the star to add.</div>
                )}
                {watch.map((id) => {
                  const c = coins.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <div key={id} className="flex items-center justify-between rounded-xl border p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-amber-400 to-rose-500" />
                        <div>
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs opacity-70">{c.symbol}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{moneyFmt(c.price * currencyFactor, currency)}</div>
                        <div className={`text-xs ${c.change24h>=0?"text-emerald-600":"text-rose-600"}`}>{c.change24h.toFixed(2)}%</div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Tools: Converter & Portfolio */}
        <section className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-3 gap-6">
          <Card className="rounded-2xl lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5"/> Converter & Quick Buy (sim)</CardTitle>
              <CardDescription>Convert coin → {currency.code}; simulate a buy to add to portfolio</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3 items-center">
                  <div className="text-sm opacity-80">Asset</div>
                  <div className="col-span-2">
                    <Select value={convFrom} onValueChange={setConvFrom}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {coins.map(c=> <SelectItem key={c.id} value={c.id}>{c.name} ({c.symbol})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 items-center">
                  <div className="text-sm opacity-80">Amount</div>
                  <Input type="number" value={convAmount} onChange={(e)=>setConvAmount(Number(e.target.value))} className="col-span-2" />
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
                  <div className="text-sm opacity-80">Estimated value</div>
                  <div className="text-2xl font-bold">{moneyFmt(converterValue.converted, currency)} <span className="text-base font-medium opacity-80">(~{moneyFmt(converterValue.usd, {symbol: "$"})} USD)</span></div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="agree" defaultChecked />
                  <label htmlFor="agree" className="text-sm">I understand this is a simulation.</label>
                </div>
                <Button className="rounded-2xl" onClick={()=> addPosition(convFrom, convAmount)}>Add to Portfolio</Button>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border p-4">
                  <div className="text-sm opacity-80 mb-1">How to connect real data</div>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    <li>Replace <code>MOCK_COINS</code> with API data (CoinGecko: /coins/markets).</li>
                    <li>Set FX by hitting an exchange‑rate API and mapping to <code>CURRENCIES</code>.</li>
                    <li>Swap <code>MOCK_NEWS</code> with a crypto news API feed.</li>
                    <li>Persist watchlist & portfolio using localStorage or your backend.</li>
                  </ul>
                </div>
                <div className="rounded-xl border p-4">
                  <div className="text-sm opacity-80 mb-2">Selected coin</div>
                  <div className="font-semibold">{converterValue.coin?.name} <span className="uppercase text-xs font-normal opacity-70">{converterValue.coin?.symbol}</span></div>
                  <div className="text-sm opacity-80">Live price (mock): {moneyFmt(converterValue.coin?.price * currencyFactor, currency)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5"/> Portfolio</CardTitle>
              <CardDescription>Track positions and allocation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie dataKey="valueUSD" data={portfolioSummary.items} innerRadius={45} outerRadius={70} paddingAngle={3}>
                      {portfolioSummary.items.map((_, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v)=>moneyFmt(v * currencyFactor, currency)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {portfolioSummary.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between text-sm">
                    <div className="opacity-80">{it.name}</div>
                    <div className="font-medium">{moneyFmt(it.valueUSD * currencyFactor, currency)}</div>
                    <Button variant="ghost" size="sm" onClick={()=>removePosition(it.id)}>Remove</Button>
                  </div>
                ))}
                <div className="flex items-center justify-between border-t pt-2 mt-2">
                  <div className="text-sm opacity-80">Total</div>
                  <div className="text-lg font-bold">{moneyFmt(portfolioSummary.total * currencyFactor, currency)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* News & Education */}
        <section className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-3 gap-6">
          <Card className="rounded-2xl lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Newspaper className="h-5 w-5"/> Latest News (demo)</CardTitle>
              <CardDescription>Replace with a live crypto news API</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-3 gap-4">
              {MOCK_NEWS.map(n => (
                <div key={n.id} className="rounded-xl border p-4 flex flex-col gap-2">
                  <div className="text-xs flex items-center gap-2">
                    <Badge variant="secondary">{n.tag}</Badge>
                    <span className="opacity-70">{n.time}</span>
                  </div>
                  <div className="font-semibold leading-snug">{n.title}</div>
                  <div className="text-sm opacity-80">{n.summary}</div>
                  <div className="text-xs opacity-70 mt-auto">Source: {n.source}</div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Info className="h-5 w-5"/> Learn Crypto</CardTitle>
              <CardDescription>Quick primers & safety tips</CardDescription>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>What is a blockchain?</AccordionTrigger>
                  <AccordionContent>
                    A distributed ledger maintained by a network of nodes. Transactions are grouped into blocks and linked using cryptography.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>Hot vs cold wallets</AccordionTrigger>
                  <AccordionContent>
                    Hot wallets are connected to the internet and convenient; cold wallets are offline and more secure for long‑term storage.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>Common risks & scams</AccordionTrigger>
                  <AccordionContent>
                    Beware of seed‑phrase requests, "guaranteed returns", fake support agents, and phishing links. Use 2FA and verify contracts.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <footer className="border-t mt-10">
          <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-6">
            <div>
              <div className="font-bold text-lg flex items-center gap-2 mb-2"><Rocket className="h-5 w-5 text-indigo-600"/> CryptoHub Pro</div>
              <p className="text-sm text-slate-600 dark:text-slate-400">Educational demo. Not financial advice. Prices are mock values for UI preview.</p>
            </div>
            <div>
              <div className="font-semibold mb-2">Product</div>
              <ul className="space-y-1 text-sm opacity-90">
                <li>Markets</li>
                <li>Portfolio</li>
                <li>Converter</li>
                <li>News</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Company</div>
              <ul className="space-y-1 text-sm opacity-90">
                <li>About</li>
                <li>Careers</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-2">Theme</div>
              <div className="flex items-center gap-2">
                <Switch checked={dark} onCheckedChange={setDark} />
                <span className="text-sm">{dark ? "Dark" : "Light"} mode</span>
              </div>
            </div>
          </div>
          <div className="text-center text-xs text-slate-500 py-4">© {new Date().getFullYear()} CryptoHub Pro</div>
        </footer>
      </div>
    </div>
  );
}
