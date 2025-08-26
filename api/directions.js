export const config = { runtime: 'edge' };
const secsToMin = s => Math.round((s||0)/60);
export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const origin = searchParams.get('origin');
  const destination = searchParams.get('destination');
  const mode = searchParams.get('mode') || 'walking';
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || !origin || !destination) return new Response('Missing params', { status: 400 });
  const url = 'https://maps.googleapis.com/maps/api/directions/json'
    + `?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${mode}&language=ja&key=${key}`;
  try {
    const resp = await fetch(url, { cache: 'no-store' });
    const data = await resp.json();
    const leg = data?.routes?.[0]?.legs?.[0];
    if (!leg) {
      const [olat,olng] = origin.split(',').map(Number);
      const [dlat,dlng] = destination.split(',').map(Number);
      const R=6371000,toRad=x=>x*Math.PI/180;
      const a=Math.sin((toRad(dlat-olat))/2)**2 + Math.cos(toRad(olat))*Math.cos(toRad(dlat))*Math.sin((toRad(dlng-olng))/2)**2;
      const c=2*Math.atan2(a**0.5,(1-a)**0.5);
      const dist=R*c; const mins=Math.round(dist/80);
      return new Response(JSON.stringify({ minutes: mins, distance_m: Math.round(dist), mode: 'walking', fallback: true }),
        { headers: { 'content-type': 'application/json' } });
    }
    return new Response(JSON.stringify({
      minutes: secsToMin(leg.duration?.value||0),
      distance_m: leg.distance?.value || null,
      mode
    }), { headers: { 'content-type': 'application/json' } });
  } catch(e) {
    return new Response(JSON.stringify({ minutes: null, error: String(e) }), { headers: { 'content-type': 'application/json' }, status: 200 });
  }
}