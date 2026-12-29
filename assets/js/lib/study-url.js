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

// Keep the translation selector at the reader's eyeline during a study.
// The handoff is consumed only by the intended same-page navigation.
let place;
export function changeStudyEdition(control,href){
  const next=new URL(href,location.href);
  if(next.href===location.href)return;
  place={target:next.hash,top:control.getBoundingClientRect().top,focus:control===document.activeElement};
  location.hash=next.hash;
}
export function restoreStudyEdition(view,hash){
  const p=place;place=null;
  if(!p||p.target!==hash)return false;
  const control=view.querySelector('[data-study-edition]');
  if(!control)return false;
  const y=control.getBoundingClientRect().top+scrollY;
  window.scrollTo({top:Math.max(0,y-Math.max(0,p.top)),left:0,behavior:'instant'});
  if(p.focus)control.focus({preventScroll:true});
  return true;
}
