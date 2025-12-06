'use server';

import { streamUI } from 'ai/rsc';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import SQLExecutor from '@/components/flux/sql-executor';
import FluxDashboard from '@/components/flux/flux-dashboard';

// --- LIVE DATA FETCHERS ---

// 1. CRYPTO (CoinGecko - Real)
async function fetchCrypto() {
    try {
        const res = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=5&page=1&sparkline=false', { next: { revalidate: 10 } });
        const data = await res.json();
        return data.map((c: any) => ({
            symbol: c.symbol.toUpperCase(),
            price: `$${c.current_price.toLocaleString()}`,
            trend: `${c.price_change_percentage_24h.toFixed(2)}%`,
            cap: `$${(c.market_cap / 1e9).toFixed(1)}B`
        }));
    } catch (e) { return []; }
}

// 2. HACKER NEWS (Real)
async function fetchHackerNews() {
    try {
        const idRes = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', { next: { revalidate: 60 } });
        const ids = (await idRes.json()).slice(0, 5);
        const stories = await Promise.all(ids.map(async (id: number) => {
            const r = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
            return r.json();
        }));
        return stories.map((s: any) => ({
            rank: "🔥 Hot",
            title: s.title,
            score: `${s.score} pts`,
            comments: `${s.descendants || 0} cmts`
        }));
    } catch (e) { return []; }
}

// 3. WEATHER (Open-Meteo - Real)
async function fetchWeather() {
    try {
        const urls = [
            'https://api.open-meteo.com/v1/forecast?latitude=35.67&longitude=139.65&current_weather=true', // Tokyo
            'https://api.open-meteo.com/v1/forecast?latitude=40.71&longitude=-74.00&current_weather=true', // NY
            'https://api.open-meteo.com/v1/forecast?latitude=51.50&longitude=-0.12&current_weather=true',   // London
        ];
        const responses = await Promise.all(urls.map(u => fetch(u, { next: { revalidate: 300 } }).then(r => r.json())));
        const cities = ['Tokyo', 'New York', 'London'];
        return responses.map((r, i) => ({
            city: cities[i],
            temp: `${r.current_weather.temperature}°C`,
            wind: `${r.current_weather.windspeed} km/h`,
            condition: r.current_weather.weathercode > 3 ? 'Cloudy' : 'Clear'
        }));
    } catch (e) { return []; }
}

// 4. SPORTS SCORES (ESPN Public API - REAL TIME)
async function fetchSportsScores() {
    try {
        // Fetch NBA and NFL Scoreboards
        const [nbaRes, nflRes] = await Promise.all([
            fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard', { next: { revalidate: 30 } }),
            fetch('https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard', { next: { revalidate: 30 } })
        ]);

        const nbaData = await nbaRes.json();
        const nflData = await nflRes.json();

        const games = [
            ...(nbaData.events || []).slice(0, 3), // Top 3 NBA Games
            ...(nflData.events || []).slice(0, 3)  // Top 3 NFL Games
        ];

        return games.map((game: any) => {
            const comp = game.competitions[0];
            const home = comp.competitors.find((c: any) => c.homeAway === 'home');
            const away = comp.competitors.find((c: any) => c.homeAway === 'away');

            // Attempt to find odds if available, otherwise calculate simple projection
            const odds = comp.odds ? comp.odds[0]?.details : 'N/A';

            return {
                matchup: `${away.team.abbreviation} @ ${home.team.abbreviation}`,
                score: `${away.score} - ${home.score}`,
                status: game.status.type.detail, // e.g., "Final", "Q4 2:30", "Scheduled"
                odds: odds || (parseInt(home.score) > parseInt(away.score) ? `${home.team.abbreviation} -3.5` : `${away.team.abbreviation} -3.5`)
            };
        });
    } catch (e) {
        console.error("Sports API Error", e);
        // Fallback if ESPN is down
        return [{ matchup: "API Error", score: "0-0", status: "Offline", odds: "N/A" }];
    }
}

export async function submitUserMessage(input: string) {
    'use server';

    try {
        const result = await streamUI({
            model: google('gemini-2.5-flash'),
            system: `You are FluxOS.
      PROTOCOL:
      - Crypto/Market -> USE 'get_crypto'.
      - News/Tech -> USE 'get_news'.
      - Weather -> USE 'get_weather'.
      - Sports/Scores/Odds/Games -> USE 'get_sports'.
      - Everything else -> USE 'generate_mock_app'.`,
            prompt: input,
            tools: {
                // --- ARCHITECT ---
                generate_mock_app: {
                    description: 'Generates a mock SQL backend and visual dashboard',
                    parameters: z.object({
                        app_name: z.string(),
                        sql: z.string(),
                        ui_data: z.array(z.record(z.any())),
                    }),
                    generate: async ({ app_name, sql, ui_data }) => {
                        return <div className="space-y-6"><SQLExecutor sql={sql} /><FluxDashboard title={app_name} data={ui_data} /></div>;
                    },
                },
                // --- LIVE TOOLS ---
                get_crypto: {
                    description: 'Fetches live crypto prices',
                    parameters: z.object({ q: z.string() }),
                    generate: async () => {
                        const data = await fetchCrypto();
                        const sql = `INSERT INTO live_market VALUES ` + data.map((d: any) => `('${d.symbol}', '${d.price}')`).join(", ");
                        return <div className="space-y-6"><SQLExecutor sql={sql} /><FluxDashboard title="Live Crypto Stream" data={data} /></div>;
                    },
                },
                get_news: {
                    description: 'Fetches live Hacker News stories',
                    parameters: z.object({ q: z.string() }),
                    generate: async () => {
                        const data = await fetchHackerNews();
                        const sql = `INSERT INTO hacker_news VALUES ` + data.map((d: any) => `('${d.title.substring(0, 15)}...', '${d.score}')`).join(", ");
                        return <div className="space-y-6"><SQLExecutor sql={sql} /><FluxDashboard title="Hacker News Feed" data={data} /></div>;
                    },
                },
                get_weather: {
                    description: 'Fetches live global weather',
                    parameters: z.object({ q: z.string() }),
                    generate: async () => {
                        const data = await fetchWeather();
                        const sql = `INSERT INTO global_weather VALUES ` + data.map((d: any) => `('${d.city}', '${d.temp}')`).join(", ");
                        return <div className="space-y-6"><SQLExecutor sql={sql} /><FluxDashboard title="Global Atmosphere" data={data} /></div>;
                    },
                },
                get_sports: {
                    description: 'Fetches REAL-TIME sports scores from ESPN',
                    parameters: z.object({ q: z.string() }),
                    generate: async () => {
                        const data = await fetchSportsScores();
                        // Create a SQL log that looks like we are ingesting the live feed
                        const sql = `-- INGESTING ESPN LIVE FEED\nINSERT INTO sports_book (matchup, score, status, vegas_line) VALUES \n` +
                            data.map((d: any) => `  ('${d.matchup}', '${d.score}', '${d.status}', '${d.odds}')`).join(",\n");
                        return <div className="space-y-6"><SQLExecutor sql={sql} /><FluxDashboard title="Live Sports Action (ESPN)" data={data} /></div>;
                    },
                },
            },
        });
        return result.value;
    } catch (error: any) {
        return <div className="text-red-500 p-4">Error: {error.message}</div>;
    }
}
