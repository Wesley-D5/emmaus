// Runs in front of every request to the private copy. The logic lives in ../gate-core.js.
import { getStore } from '@netlify/blobs';
import { createGate } from '../gate-core.js';

// One small record in Netlify Blobs: the salted PIN hash and the count of wrong tries. Reads are "strong" and every
// write names the version it replaces, so two guesses can never both use the same turn.
const blobs = () => getStore({ name: 'emmaus-gate', consistency: 'strong' });
const store = {
  async read(key = 'pin') { const r = await blobs().getWithMetadata(key, { type: 'json' }); return r ? { data: r.data, etag: r.etag } : null; },
  async write(data, etag, key = 'pin') { const r = await blobs().setJSON(key, data, etag ? { onlyIfMatch: etag } : { onlyIfNew: true }); return r.modified; },
};
let gate = null;
export default async (request) => {
  gate ||= createGate({ store, setupToken: Netlify.env.get('SETUP_TOKEN') || '', sessionSecret: Netlify.env.get('SESSION_SECRET') || '' });
  return gate(request);
};
export const config = { path: '/*' };          // everything; an error here leaves the site closed (the default)
