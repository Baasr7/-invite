import cfg from '../weddingConfig.mjs';

function response(status, body, headers = {}) {
  return Response.json(body, {status, headers:{'Cache-Control':'no-store', ...headers}});
}

function valid(data) {
  if (!data || typeof data !== 'object') return false;
  const {token, guest, attendance, guests, events} = data;
  const attending = attendance === 'yes';
  const eventIds = cfg.ceremonies.map(c => c.id);
  return typeof token === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(token)
    && typeof guest === 'string' && guest.trim().length > 0 && guest.length <= 120
    && ['yes','no'].includes(attendance)
    && Number.isInteger(guests) && guests >= 0 && guests <= cfg.rsvp.maxAccompanying
    && (attending || guests === 0) && Array.isArray(events)
    && events.every(id => eventIds.includes(id)) && new Set(events).size === events.length
    && attending === Boolean(events.length);
}

export async function handleRsvp(request, save) {
  if (request.method !== 'POST') return response(405,{message:'Use POST to submit a reply.'},{Allow:'POST'});
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return response(415,{message:'Send a JSON reply.'});
  let size = 0;
  const chunks = [];
  for await (const chunk of request.body || []) {
    size += chunk.byteLength;
    if (size > 4096) return response(413,{message:'The reply is too long.'});
    chunks.push(chunk);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString()); }
  catch { return response(400,{message:'The reply could not be read.'}); }
  if (!valid(data)) return response(422,{message:'Please check your name, attendance and guest details.'});

  const reply = {token:data.token, guest:data.guest.trim(), attendance:data.attendance,
    guests:data.guests, events:JSON.stringify(data.events.slice().sort())};
  try {
    const prior = await save(reply);
    if (prior && ['guest','attendance','guests','events'].some(key => prior[key] !== reply[key]))
      return response(409,{message:'Your earlier reply was saved. Please contact the family to change it.'});
    return response(prior ? 200 : 201,{stored:true});
  } catch (error) {
    console.error('RSVP storage unavailable:', error.code || error.name);
    return response(503,{message:'We could not confirm your reply. Please try again.'});
  }
}
