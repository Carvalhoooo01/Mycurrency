const BASE_URL = 'https://economia.awesomeapi.com.br/json/last';
const CACHE_TTL_MS = 5 * 60 * 1000;
let cache = null;

export const loginUser = async (username, password) => {
  const res = await fetch('https://dummyjson.com/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, expiresInMins: 30 }),
  });
  if (!res.ok) throw new Error('Credenciais inválidas');
  return res.json();
};

export const fetchCurrencies = async () => {
  const pairs = 'BTC-BRL,ETH-BRL,SOL-BRL,XRP-BRL,BNB-BRL,LTC-BRL,USD-BRL,EUR-BRL,GBP-BRL,JPY-BRL,CAD-BRL,AUD-BRL';

  if (cache && (Date.now() - cache.timestamp < CACHE_TTL_MS)) {
    return cache.data;
  }

  try {
    const response = await fetch(`${BASE_URL}/${pairs}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
        'Accept': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Falha na resposta da API');
    const data = await response.json();
    cache = { data, timestamp: Date.now() };
    return data;
  } catch (error) {
    console.error(error);
    return null;
  }
};