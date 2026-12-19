import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readdirSync,mkdirSync} from 'node:fs';
const url='https://gdiinternationalgroup-lab.github.io/gemsonlinestore/';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome',args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
mkdirSync('live-check-results',{recursive:true});
try{
 for(const [device,width,height] of [['desktop',1440,900],['phone',390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  const response=await page.goto(url,{waitUntil:'networkidle'});assert.equal(response.status(),200);
  await page.locator('.home-hero-image').evaluate(img=>img.decode());
  assert.ok((await page.locator('.home-hero-image').evaluate(img=>img.currentSrc)).endsWith(device==='phone'?'hero-phone.webp':'hero-wide.webp'));
  await page.screenshot({path:`live-check-results/${device}-home.png`});
  await page.reload({waitUntil:'networkidle'});
  await page.locator('.home-enter').click();await page.locator('.tour-building-wrapper').waitFor({state:'detached'});
  const at=async id=>{await page.waitForFunction(id=>document.querySelector('.tour-node-badge b')?.textContent===id,id);await page.waitForFunction(()=>!document.querySelector('.tour-in-motion'));await page.waitForTimeout(300);assert.equal(await page.locator('.tour-error').count(),0)};
  await at('E1');
  for(const id of ['E2','E3','G1','G2','G3','G4','G5']){await page.locator(`.floor-dot[aria-label^="Walk to ${id}:"]`).click();await at(id)}
  assert.equal(await page.locator('.product-dot').count(),5);
  await page.screenshot({path:`live-check-results/${device}-gems.png`});
  for(const id of ['E1','E2','E3','G1','G2','G3','G4','G5','G4L','G4R','J1','J2','J3','J4','J5','J4L','J4R']){
   await page.getByRole('button',{name:'Open shop guide',exact:true}).click();
   await page.getByRole('button',{name:new RegExp(`^${id} `)}).click();await at(id);
  }
  await page.getByRole('button',{name:'Open shop guide',exact:true}).click();await page.getByRole('button',{name:/^J1 /}).click();await at('J1');
  for(const id of ['J2','J3','J4','J5']){await page.locator(`.floor-dot[aria-label^="Walk to ${id}:"]`).click();await at(id)}
  assert.equal(await page.locator('.product-dot').count(),5);
  await page.screenshot({path:`live-check-results/${device}-jewellery.png`});
  const imageFiles=readdirSync('public/images',{recursive:true}).filter(f=>/\.(png|webp)$/.test(f));
  for(const file of imageFiles){const r=await page.request.get(url+'images/'+file);assert.equal(r.status(),200,file);assert.match(r.headers()['content-type'],/^image\//)}
  assert.deepEqual(errors,[]);
  console.log(`LIVE PASS ${device}: home, correct hero, refresh, ENTER, E1, floor-dot Gems/Jewellery routes, all 17 indoor GUIDE stops, 5 products per hall, all ${imageFiles.length} images, zero browser errors.`);
  await page.close();
 }
}finally{await browser.close()}
