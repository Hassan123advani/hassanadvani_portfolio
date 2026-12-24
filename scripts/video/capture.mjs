// Captures the pages shown in the videos into .work/cap (site must be running: cd frontend && npx vite preview --port 5190).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = fileURLToPath(new URL('.work/cap', import.meta.url));
fs.mkdirSync(OUT, { recursive: true });

const P=JSON.parse(fs.readFileSync(new URL('../../frontend/src/content/portfolio.json', import.meta.url)));
const prof={...P.profile,avatar:{url:'https://res.cloudinary.com/js8eyyz5/image/upload/v1794659352/portfolio/profile/zouvwuunpzktdgdxpokz.jpg',alt:'Portrait'}};
(async()=>{const b=await chromium.launch();
const mk=async(o)=>{const c=await b.newContext({reducedMotion:'reduce',...o});const p=await c.newPage();await p.route('**/api/**',r=>r.request().url().endsWith('/public/settings')?r.fulfill({contentType:'application/json',body:JSON.stringify({profile:prof})}):r.fulfill({status:503,body:'{}'}));return p};
const full=async(p,url,out,h=5200)=>{await p.goto('http://localhost:5190'+url);await p.waitForTimeout(1500);const H=await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0);document.querySelectorAll('.hero__pause,.to-top').forEach(e=>e.remove());const h=document.querySelector('.header');if(h)h.style.position='absolute',h.style.left=0,h.style.right=0;const m=document.querySelector('main');if(h&&!document.querySelector('.site--home'))m.style.paddingTop='76px';return document.documentElement.scrollHeight});await p.waitForTimeout(2500);const w=p.viewportSize().width;await p.screenshot({path:`${OUT}/${out}.jpg`,type:'jpeg',quality:90,fullPage:true,clip:{x:0,y:0,width:w,height:Math.min(H,h)}});console.log(out,H)};
const L={viewport:{width:1440,height:900},deviceScaleFactor:1.25,colorScheme:'light'};
await Promise.all([
(async()=>{const p=await mk(L);await full(p,'/','home',3300);await full(p,'/projects','projects',5200)})(),
(async()=>{const p=await mk(L);await full(p,'/projects/souqly','souqly',2400);await full(p,'/skills','skills',1800);await full(p,'/certificates','certificates',2200)})(),
(async()=>{const p=await mk({...L,colorScheme:'dark'});await full(p,'/projects','projects-dark',2400);await full(p,'/contact','contact-dark',900);await full(p,'/about','about-dark',2400)})(),
(async()=>{const p=await mk({viewport:{width:390,height:844},deviceScaleFactor:2,colorScheme:'light'});await full(p,'/','m-home',3000);await full(p,'/projects/hamjamaat','m-ham',2400);await full(p,'/skills','m-skills',2400)})(),
(async()=>{const p=await mk(L);await p.goto('http://localhost:5190/');await p.waitForTimeout(1000);for(const [i,s] of ['Souqly','Hamjamaat','AH Clothing Hub','GU TECH LMS Portal'].entries()){const l=p.locator('.work__link',{hasText:s});await l.hover();await p.evaluate(()=>{const y=document.querySelector('.work').getBoundingClientRect().top+scrollY-120;scrollTo(0,y)});await p.waitForTimeout(300);await l.hover();await p.waitForTimeout(2200);const bx=await l.boundingBox();console.log(s,Math.round(bx.y+bx.height/2));await p.screenshot({path:`${OUT}/work${i}.jpg`,type:'jpeg',quality:92})}})()]);
await b.close()})()

// Images that live on Cloudinary
const CLOUD = 'https://res.cloudinary.com/js8eyyz5/image/upload/';
for (const [name, path] of [
  ['portrait', 'v1794659352/portfolio/profile/zouvwuunpzktdgdxpokz.jpg'],
  ['ah-clothing-hub', 'f_jpg,w_1440/v1794646702/portfolio/projects/ahclothinghub.png'],
  ['periodic-table', 'f_jpg,w_1440/v1794646703/portfolio/projects/periodic-table.png'],
  ['simple-calculator', 'f_jpg,w_1440/v1794646703/portfolio/projects/simple-calculator.png'],
]) {
  const res = await fetch(CLOUD + path);
  if (!res.ok) throw new Error(`${name}: ${res.status}`);
  fs.writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(await res.arrayBuffer()));
}
