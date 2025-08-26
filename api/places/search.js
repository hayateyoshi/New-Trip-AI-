export const config = { runtime: 'edge' };
export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? '';
  const location = searchParams.get('location');
  const radius = searchParams.get('radius') ?? '7000';
  const lang = searchParams.get('language') ?? 'ja';
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return new Response('Missing GOOGLE_MAPS_API_KEY', { status: 500 });
  let url = 'https://maps.googleapis.com/maps/api/place/textsearch/json'
    + `?query=${encodeURIComponent(q)}&language=${lang}&key=${key}`;
  if (location) url += `&location=${location}&radius=${radius}`;
  try {
    const resp = await fetch(url, { cache: 'no-store' });
    const data = await resp.json();
    const results = (data.results||[]).map(r=>({
      place_id: r.place_id,
      name: r.name,
      address: r.formatted_address,
      rating: r.rating,
      user_ratings_total: r.user_ratings_total,
      types: r.types,
      photo_ref: r.photos?.[0]?.photo_reference ?? null,
      lat: r.geometry?.location?.lat,
      lng: r.geometry?.location?.lng
    }));
    return new Response(JSON.stringify({ results }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=60' } });
  } catch(e) {
    return new Response(JSON.stringify({ results: [], error: String(e) }), { headers: { 'content-type': 'application/json' }, status: 200 });
  }
}