// Pages serves the reference material and artwork. Large recordings for
// the classes are installed separately as downloadable release assets.
// Local and signed-in editions use their complete same-origin media library.
import CONFIG from '../../../config.js';

// The local preview server checks for its media volume on startup. Copies
// hosted under another static domain should also work without the volume.
const local=typeof location==='undefined'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
export const staticHost=CONFIG.publicAudio??(!CONFIG.online&&!local);
export const publicTimings=new URL('../../../data/editions/',import.meta.url);
export const releaseRoot='https://github.com/Wesley-D5/emmaus/releases/download/';
export function recordingAddress(meta){
  if(!meta||!/^[a-z0-9.-]+\/[a-z0-9.-]+\.m4a$/.test(meta.asset)||meta.asset.includes('..'))return null;
  return releaseRoot+meta.asset;
}

// GitHub serves release assets as application/octet-stream. WebKit needs a
// declared media type to recognize some M4A headers after the redirect.
export function setRecording(audio,url,release) {
  if (!release) { audio.src=url; return; }
  const source=document.createElement('source');
  source.type='audio/mp4';
  source.src=url;
  source.onerror=()=>{
    // Errors on <source> do not bubble. A late error for the previous
    // chapter must never interrupt whatever the user is listening to now.
    if(source.parentNode===audio)audio.dispatchEvent(new Event('error'));
  };
  audio.replaceChildren(source);
  audio.load();
}
export function clearRecording(audio) {
  if (!audio.hasAttribute('src')&&!audio.firstElementChild) return;
  audio.replaceChildren();
  audio.removeAttribute('src');
  audio.load();
}
