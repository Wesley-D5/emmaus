// WebKit limits rapid writes to browser history. Keep selection responsive,
// then update the shareable location only if the reader is still here.
let retry;
export function studyUrl(hash){
  clearTimeout(retry);
  const original=location.href;
  if(location.hash===hash)return;
  let attempt=0;
  function commit(){
    if(location.href!==original)return;
    try{history.replaceState(history.state,'',hash)}
    catch(e){
      if(e?.name!=='SecurityError')throw e;
      if(attempt<5)retry=setTimeout(commit,500*2**attempt++);
    }
  }
  commit();
}
