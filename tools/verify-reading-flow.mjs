// Optional browser check. Start the source preview in another terminal with
// node tools/serve.mjs 4173 . --source, then run node tools/verify-reading-flow.mjs.
// Resolve Playwright from the developer's environment. No browser library
// goes into the shipped app. Set CHROME_CHANNEL=chrome for installed Chrome.
import {strict as assert} from 'node:assert';
import {createRequire} from 'node:module';
const {webkit,chromium}=createRequire(import.meta.url)('playwright');
const base=new URL(process.argv[2]||'http://127.0.0.1:4173/');

for(const mobile of [true,false]){
  const browser=mobile?await webkit.launch():await chromium.launch({channel:process.env.CHROME_CHANNEL});
  try{
    const widths=mobile?[[390,844],[844,390],[768,1024],[390,844]]:
      [[1440,900],[1024,744],[3440,1440],[1440,900]];
    const size=([width,height])=>({width,height});
    const page=await browser.newPage({viewport:size(widths[0]),hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
    page.setDefaultTimeout(12500);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const first=s=>page.locator(s).first();
    const choose=async s=>first(s)[mobile?'tap':'click']();
    // Let the longest page turn and the delayed typeface correction settle.
    const settle=()=>page.waitForTimeout(730);
    const current=async()=>Number(await first('.rail-label b').textContent());
    const check=async v=>{
      const {width,height}=page.viewportSize();
      const rect=await first('.v[data-v="'+v+'"]').boundingBox();
      const name=width+' × '+height+' verse '+v;
      assert.equal(await current(),v,name);
      assert(rect&&rect.y>62&&rect.y<height-65,name+' should be visible');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),name+' should fit');
    };
    const resize=async v=>{
      for(const pair of widths.slice(1)){
        await page.setViewportSize(size(pair));
        await settle();await check(v);
      }
    };
    await page.goto(new URL('#/read/psa/119',base).href);
    await first('.rail-input').waitFor();
    await settle();
    // A plain scroll and a jump go through distinct paths on WebKit.
    await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight*.48,behavior:'instant'}));
    await settle();
    const manual=await current();
    assert(manual>3&&manual<172);
    await resize(manual);
    await choose('.rail-label');
    await choose('button[aria-label="Verse 97"]');
    await settle();await check(97);
    await resize(97);
    if(mobile){
      const r=await first('.rail-control').boundingBox();
      await page.touchscreen.tap(r.x+.61*r.width,r.y+r.height/2);
      await settle();
      const v=await current();
      assert(Math.abs(v-108)<2);
      await check(v);
    }else{
      for(let i=0;i<2;i++){
        await page.keyboard.press('s');
        await settle();await check(97);
      }
      await first('.rail-input').focus();
      await page.keyboard.press('j');
      await settle();await check(98);
    }
    await page.goto(new URL('#/learn/whole-story/one-story',base).href);
    await choose('.ls-script');
    await first('.ls-trans-row').waitFor();
    assert(await page.locator('.ls-trans-row').count()>10);
    await page.keyboard.press('Escape');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(new URL('#/library/gen',base).href);
    await first('.book-hero.in').waitFor();
    assert.deepEqual(errors,[]);
    console.log(mobile?'Mobile WebKit':'Chromium','passed reading flow checks');
  }finally{await browser.close()}
}
