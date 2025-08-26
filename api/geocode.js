export const config = { runtime: 'edge' };
export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const address = searchParams.get('address');
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !address) return new Response('Missing params', { status: 400 });
  const url = 'https://maps.googleapis.com/maps/api/geocode/json'
    + `?address=${encodeURIComponent(address)}&language=ja&key=${key}`;
  const resp = await fetch(url, { cache: 'no-store' });
  const data = await resp.json();
  const loc = data.results?.[0]?.geometry?.location || null;
  return new Response(JSON.stringify({ location: loc }), { headers: { 'content-type': 'application/json' } });
}