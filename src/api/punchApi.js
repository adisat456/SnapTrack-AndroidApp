import { buildApiUrl } from './config';

export async function getPunch(userId = 'aditya') {
  try {
    const url = await buildApiUrl(`/api/punch/${userId}`);
    console.log('Fetching from:', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  } catch (err) {
    console.error('getPunch error:', err);
    throw err;
  }
}
