export const config = { runtime: 'edge' };
export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get('ref');
  const maxwidth = searchParams.get('maxwidth') ?? '800';
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !ref) return new Response('Missing params', { status: 400 });
  const url = 'https://maps.googleapis.com/maps/api/place/photo'
    + `?maxwidth=${maxwidth}&photo_reference=${encodeURIComponent(ref)}&key=${key}`;
  const resp = await fetch(url);
  const headers = new Headers(resp.headers);
  headers.set('cache-control', 'public, max-age=86400');
  return new Response(resp.body, { headers });
}