const $=s=>document.querySelector(s);let role="public",saved=new Set(),msg="";try{saved=new Set(JSON.parse(localStorage.getItem("gawab.saved")||"[]"))}catch{}
const CATS=[],HC=[];
const IC=p=>`<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CATEGORY_ICONS={
 Food:'<path d="M6 22h36c0 9-8 16-18 16S6 31 6 22z"/><path d="M16 42h16"/>',
 Drinks:'<path d="M13 16h22l-3 24H16z"/><path d="M11 16h26"/>',
 "Baby items":'<path d="M12 21c-6-4-9-7-9-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 4-3 7-9 11z"/>',
 Clothes:'<path d="M17 8L6 14l4 9 6-3v21h16V20l6 3 4-9-11-6c-1 3-4 5-7 5s-6-2-7-5z"/>',
 Education:'<path d="M4 10l20-7 20 7-20 7z"/><path d="M12 14v12c7 5 17 5 24 0V14M44 10v15"/>',
 Medicine:'<rect x="14" y="6" width="20" height="8" rx="2"/><path d="M16 14h16v26a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z"/><path d="M24 22v10M19 27h10"/>',
 Furniture:'<path d="M10 22v-6a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v6"/><path d="M6 26a4 4 0 0 1 8 0v4h20v-4a4 4 0 0 1 8 0v10H6z"/>',
 Other:'<rect x="8" y="22" width="32" height="18" rx="2"/><path d="M6 15h36v7H6zM24 15v25"/>'
};
const populateCategories=names=>{
 const categories=names.map(name=>[name,name.slice(0,1)]);
 CATS.splice(0,CATS.length,...categories);
 HC.splice(0,HC.length,...names.map(name=>[name,name,IC(CATEGORY_ICONS[name]||CATEGORY_ICONS.Other)]));
};
const MAIL='<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 8l8 6 8-6"/>',LOCK='<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.2" fill="currentColor"/>',EYE='<path d="M3 12s3.5-6.5 9-6.5S21 12 21 12s-3.5 6.5-9 6.5S3 12 3 12z"/><circle cx="12" cy="12" r="2.8"/>',EYEOFF=EYE+'<path d="M4 4l16 16"/>';
const LOGO=`<svg viewBox="0 0 240 150" role="img" aria-label="Gawab winged envelope logo" fill="none" stroke="var(--g)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M52 92C40 60 70 24 118 28c52-6 86 34 70 70-14 28-60 30-96 24-24-4-34-14-40-30z" fill="var(--sage)" stroke="none" opacity=".3"/><g fill="var(--card)"><path id="lw" d="M90 62C64 56 32 40 20 16c30-2 58 14 70 46zM90 67C64 67 32 57 14 39c30-6 60 6 76 28zM90 72C68 76 40 72 22 62c26-6 52-2 68 10z"/><path d="M150 62C176 56 208 40 220 16c-30-2-58 14-70 46zM150 67C176 67 208 57 226 39c-30-6-60 6-76 28zM150 72C172 76 200 72 218 62c-26-6-52-2-68 10z"/></g><g transform="rotate(10 120 80)"><rect x="82" y="54" width="76" height="52" rx="6" fill="var(--card)"/><path d="M85 59l35 25 35-25"/><circle cx="120" cy="84" r="3.2" fill="var(--gold)" stroke="none"/></g><path d="M66 100l-22 14M82 110l-18 18M98 114l-14 16" stroke="var(--sage)" stroke-width="4"/></svg>`;
const MK=(c,f,w)=>LOGO.replace('viewBox="0 0 240 150"','viewBox="8 8 224 128"').replace('stroke="var(--g)" stroke-width="3.4"','stroke="'+c+'" stroke-width="'+w+'"').split("var(--card)").join(f).replace(' role="img" aria-label="Gawab winged envelope logo"',' aria-hidden="true"');
let LR="donor",LS=null;
function lstep(r){LR=r;LS=r;route();const e=$("#lem");if(e)e.focus()}
function lrole(r,b){LR=r;document.querySelectorAll(".seg button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-checked",x===b)})}
function ltog(b,id){const i=$("#"+id),h=i.type=="password";i.type=h?"text":"password";b.setAttribute("aria-pressed",h);b.setAttribute("aria-label",h?"Hide password":"Show password");b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(h?EYE:EYEOFF)+'</svg>'}

const SI={user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/>',heart:'<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',id:'<path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm4 3.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM4.8 16h6.4c0-1.7-1.4-2.8-3.2-2.8S4.8 14.3 4.8 16zM14 9v1.6h5V9zm0 3.2v1.6h5v-1.6z"/>',phone:'<path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>',pin:'<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>',mail:'<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>',lock:'<path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z"/>'};
const SC=[["phone","Phone Number","phone","tel","tel","phone number"],["addr","Address","pin","text","street-address","address"],["email","Email Address","mail","email","email","email address"],["pw","Password","lock","password","new-password","password"]];
const SF={donor:[["name","Full Name","user","text","name","full name"],["nid","National ID","id","text","off","national ID"],...SC],charity:[["name","Charity Name","heart","text","organization","charity name"],...SC]};
let SR="donor",SS=null,SPRE=0;
const STT={donor:["Donor Sign Up","Create your donor account"],charity:["Charity Sign Up","Create your charity account"]};
const sfld=f=>`<div class="fld"><svg class="fi" viewBox="0 0 24 24" fill-rule="evenodd" aria-hidden="true">${SI[f[2]]}</svg><input id="s_${f[0]}" type="${f[3]}" placeholder="${f[1]}" aria-label="${f[1]}" autocomplete="${f[4]}" ${f[0]=="nid"?'inputmode="numeric" maxlength="14"':f[0]=="phone"?'inputmode="numeric"':''} oninput="this.classList.remove('err');this.closest('.fld').nextElementSibling.textContent=''">${f[0]=="pw"?`<button type="button" class="eye" aria-label="Show password" aria-pressed="false" onclick="ltog(this,'s_pw')"><svg viewBox="0 0 24 24" aria-hidden="true">${EYEOFF}</svg></button>`:""}</div><div class="em"></div>`;
function sstep(r){SR=r;SS=r;route();const e=$("#s_name");if(e)e.focus()}

const KR=a=>a.length?a.map(c=>`<a class="lr" href="#" onclick="gv('${c[0]}');return false"><i>${c[1]}</i><div><b>${c[0]}</b><br><span class="mute">Browse current donations</span></div><span>&rarr;</span></a>`).join(""):'<div class="empty">No categories match.</div>';
function fk(){const q=$("#kq").value.toLowerCase();$("#kg").innerHTML=KR(CATS.filter(c=>c[0].toLowerCase().includes(q)))}
const CH=[];
const CP=[];const VCP=()=>CP;
let POSTS=[];
let AVAIL=[];
let CLAIMS=[];
const E=n=>"EGP "+n.toLocaleString();
const NAVS={public:[["home","Home"],["campaigns","Campaigns"],["charities","Charities"],["categories","Categories"],["announcements","Announcements"]],donor:[["home","Home"],["campaigns","Campaigns"],["charities","Charities"],["categories","Categories"],["my-donations","My donations"],["my-posts","My posts"],["saved","Saved"],["announcements","Announcements"]],charity:[["home","Home"],["profile","My profile"],["available","Available donations"],["claims","My claims"],["create","Create campaign"],["my-campaigns","My campaigns"],["received","Donations received"],["services","Request volunteers"],["announce","Announcements"]],admin:[["admin","Overview"],["admin-users","Users"],["admin-donations","Donations"],["admin-charities","Charities"],["admin-approvals","Approvals"]]};
const WHO={donor:["D","Donor"],charity:["C","Charity"],admin:["A","Admin"]};

function toast(m){const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.textContent=String(m).replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&");t.style.bottom="calc("+(70+document.querySelectorAll(".toast").length*52)+"px + env(safe-area-inset-bottom,0px))";document.body.append(t);setTimeout(()=>t.remove(),2400)}

function setRole(r){if(r=="public"){GawabApi.logout();role="public";const h="home";if(location.hash=="#"+h)route();else go(h);return}role=r;const h=r=="admin"?"admin":"home";if(location.hash=="#"+h)route();else go(h)}
const go=h=>{location.hash=h};const act=(r,k)=>r==k||(k=="campaigns"&&/^cmp-/.test(r))||(k=="charities"&&/^chr-/.test(r))||(k=="volunteer"&&/^vsign-/.test(r));function pick(a,b){amt=a;$("#ca").value="";document.querySelectorAll(".amts .btn").forEach(x=>x.classList.toggle("alt",x!==b))}
const tg=s=>`<span class="tg ${/Accepted|Completed|Active|Approved/.test(s)?'ok':/Pending|Claimed|Available|Draft/.test(s)?'wait':/Rejected/.test(s)?'bad':''}">${s}</span>`;
const tbl=(h,r)=>`<div class="card scroll"><table><tr>${h.map(x=>`<th scope="col">${x}</th>`).join("")}</tr>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join("")}</tr>`).join("")}</table></div>`;
const pg=(t,s,b)=>`<div class="w sec"><div class="eye">${s}</div><h2>${t}</h2><br>${b}</div>`;
const CCARD=c=>{const p=c.g?Math.min(100,Math.round(c.r/c.g*100)):0;return`<div class="card cc"><div class="cover" style="--c1:${c.x[0]};--c2:${c.x[1]}"><span class="tagp">${c.c}</span>${role=="donor"?`<button class="heart" aria-label="Save" onclick="sv(${c.id},this)">${saved.has(c.id)?'♥':'♡'}</button>`:""}</div><div class="b"><p class="mute" style="margin:0"><b>by ${CH[c.by]?.n||"Verified charity"}</b></p><h3>${c.t}</h3><p class="mute" style="margin:0">${c.ds||""}</p><div class="bar"><i style="width:${p}%"></i></div><div class="row" style="justify-content:space-between"><span><b>${E(c.r)}</b> <span class="mute">raised</span></span><span class="mute">${p}%</span></div><div class="row" style="justify-content:space-between"><span class="mute">${c.d}</span><a href="#cmp-${c.id}"><b>View campaign &rarr;</b></a></div></div></div>`};
const HCARD=h=>`<div class="card"><div class="ini">${h.i}</div><span class="ver">${h.verified?"Verified charity":"Charity"}</span><h3 style="margin-top:10px">${h.n}</h3><a href="#chr-${CH.indexOf(h)}"><b>View profile &rarr;</b></a></div>`;
function sv(id,b){saved.has(id)?saved.delete(id):saved.add(id);localStorage.setItem("gawab.saved",JSON.stringify([...saved]));if(b)b.textContent=saved.has(id)?"♥":"♡"}
const gate=(need,b)=>(role==need)?b:role=="public"?R.login():`<div class="w sec"><div class="empty">This page is for ${need} accounts.</div></div>`;
const R={
home:()=>`<div class="hero"><div class="w t" style="max-width:none;margin-left:max(24px,calc((100vw - 1180px)/2))"><div class="hk">A kinder world, delivered together</div><h1>Give today.<br><em>Hope tomorrow.</em></h1><p class="lead">Share useful items, support verified charities, and give your time through real volunteer opportunities.</p><div class="row hbtn">${role==="charity"?'<a class="btn" href="#create">Create campaign</a><a class="btn alt" href="#services">Request volunteers</a>':role==="donor"?'<a class="btn" href="#campaigns">Explore campaigns</a><a class="btn alt" href="#new-post">Post an item</a>':'<a class="btn" href="#campaigns">Explore campaigns</a><a class="btn alt" href="#signup">Join Gawab</a>'}</div></div><div class="p"><div class="arch"><svg viewBox="0 0 32 24" fill="none" aria-hidden="true"><rect x="1" y="2" width="30" height="20" rx="3" fill="#f6f1e4"/><path d="M2 4l14 11L30 4" stroke="#173d31" stroke-width="1.6"/><path d="M16 17c-3-2.2-4.2-3.5-4.2-5a2.2 2.2 0 014.2-.9 2.2 2.2 0 014.2.9c0 1.5-1.2 2.8-4.2 5z" fill="#b5646a"/></svg></div><div class="note"><small>GIVE WHAT MATTERS</small>Connecting generous hearts with meaningful needs.</div></div></div>
<section class="dc" aria-labelledby="dct"><div class="w"><h2 id="dct" class="dct">Donation Categories</h2><div class="dcg">${HC.map(c=>`<a class="dci" href="#" onclick="gv('${c[1]}');return false">${c[2]}<b>${c[0]}</b></a>`).join("")}</div></div></section>
<div class="w sec" id="how"><div class="eye">How it works</div><h2>Giving in three simple steps</h2><br><div class="grid">${[["Donor posts an item","Add a photo and details about what you would like to give."],["Charity claims it","Verified charities browse available posts and claim what they need."],["Coordinate delivery","The donor and charity agree how the donation is delivered."]].map((step,i)=>`<div class="card"><div class="ini">${i+1}</div><h3>${step[0]}</h3><p class="mute" style="margin:0">${step[1]}</p></div>`).join("")}</div></div>
<div class="w sec"><div class="eye">Featured causes</div><div class="row" style="justify-content:space-between"><h2>Active campaigns</h2><a href="#campaigns"><b>See all campaigns &rarr;</b></a></div><br><div class="grid">${VCP().map(CCARD).join("")||'<div class="empty">No active campaigns yet.</div>'}</div></div>
${role==="charity"?"":`<div class="w sec"><div class="eye">Trusted hands</div><h2>Verified charities</h2><br><div class="grid">${CH.map(HCARD).join("")||'<div class="empty">No verified charities yet.</div>'}</div></div>`}
<div class="sand"><div class="w sec"><div class="eye">More ways to care</div><h2>Volunteer with verified charities</h2><p class="mute">Browse current opportunities and apply through your donor account.</p><a class="btn" href="${role==="charity"?"#services":"#volunteer"}">${role==="charity"?"Manage opportunities":"Browse opportunities"} &rarr;</a></div></div>
<div class="w sec" style="padding-top:56px"><div class="eye">From our charities</div><div class="row" style="justify-content:space-between"><h2>Latest announcements</h2><a href="#announcements"><b>See all &rarr;</b></a></div><br><div class="grid">${ANN.slice(0,2).map(ACARD).join("")||'<div class="empty">No announcements yet.</div>'}</div></div>`,
charities:()=>pg("Verified charities","Charities",`<div class="grid">${CH.map(HCARD).join("")}</div>`),
categories:()=>`<div class="sand"><div class="w sec"><div class="eye">Categories</div><h2>Find the right home for what you can share</h2><p class="mute">Browse needs by category.</p></div></div><div class="w sec"><div class="row" style="margin-bottom:20px"><input id="kq" placeholder="Search categories or needs" oninput="fk()" style="flex:1;min-width:220px"></div><div id="kg">${KR(CATS)}</div></div>`,
"new-post":()=>chooser(),
"find-services":()=>role==="charity"?R.services():volList(),
"my-donations":()=>gate("donor",pg("My donations","Donor",'<div class="empty">Loading account data...</div>')),
"my-posts":()=>gate("donor",pg("My donation posts","Donor",'<div class="empty">Loading donation posts...</div>')),
saved:()=>gate("donor",pg("Saved campaigns","Donor",saved.size?`<div class="grid">${CP.filter(c=>saved.has(c.id)).map(CCARD).join("")}</div>`:'<div class="empty">Tap the heart on a campaign to save it.</div>')),
available:()=>gate("charity",pg("Available donations","Charity",'<div class="empty">Loading available donations...</div>')),
claims:()=>gate("charity",pg("My claims","Charity",'<div class="empty">Loading claims...</div>')),
received:()=>gate("charity",pg("Donations received","Charity",'<div class="empty">Loading donation records...</div>')),
admin:()=>gate("admin",pg("Platform overview","Admin",'<div class="empty">Loading platform data...</div>')),
"admin-users":()=>gate("admin",pg("Users","Admin",'<div class="empty">Loading users...</div>')),
"admin-donations":()=>gate("admin",pg("Donations","Admin",'<div class="empty">Loading donations...</div>')),
"admin-charities":()=>gate("admin",pg("Charities","Admin",'<div class="empty">Loading charities...</div>')),
"admin-approvals":()=>gate("admin",pg("Approvals","Admin",AP.length?tbl(["Request","Type",""],AP.map((a,i)=>[a[0],a[1],`<button class="btn sm" onclick="apv(${i},true)">Approve</button> <button class="btn sm alt" onclick="apv(${i},false)">Reject</button>`])):'<div class="empty">All caught up.</div>')),
login:()=>LS?R.loginForm():`<div class="auth card"><h2>Log in</h2><p class="mute">Choose your account type.</p><div class="row"><button class="btn" onclick="lstep('donor')">I’m a donor</button><button class="btn alt" onclick="lstep('charity')">I’m a charity</button></div></div>`,
loginForm:()=>`<div class="auth card lg"><div class="brand">${LOGO}<div class="wm">GAWAB</div><div class="tl">Give. Share. Make a Difference.</div></div><h2>Log In</h2><p class="sb">Welcome back! Please log in to your account.</p><p class="who">Logging in as <b>${LR=="charity"?"Charity":"Donor"}</b> · <a href="#login" onclick="LS=null;route();return false">Change</a></p><form onsubmit="event.preventDefault();lgo()" novalidate><div class="fld"><svg viewBox="0 0 24 24" aria-hidden="true">${MAIL}</svg><input id="lem" type="email" placeholder="Email Address" aria-label="Email address" autocomplete="email" oninput="this.classList.remove('err');this.closest('.fld').nextElementSibling.textContent=''"></div><div class="em" id="lee"></div><div class="fld"><svg viewBox="0 0 24 24" aria-hidden="true">${LOCK}</svg><input id="lpw" type="password" placeholder="Password" aria-label="Password" autocomplete="current-password" oninput="this.classList.remove('err');this.closest('.fld').nextElementSibling.textContent=''"><button type="button" class="eye" aria-label="Show password" aria-pressed="false" onclick="ltog(this,'lpw')"><svg viewBox="0 0 24 24" aria-hidden="true">${EYEOFF}</svg></button></div><div class="em" id="lpe"></div><button class="btn go" type="submit">Log In</button></form><div class="or">or</div><div class="ft"><p>Don’t have an account? <a href="#signup">Sign Up</a></p><span class="fp">Password reset is unavailable until an email provider is configured.</span></div></div>`,
signup:()=>SS?R.signupForm():`<div class="auth card"><h2>Sign up</h2><p class="mute">Choose your account type.</p><div class="row"><button class="btn" onclick="sstep('donor')">I’m a donor</button><button class="btn alt" onclick="sstep('charity')">I’m a charity</button></div></div>`,
signupForm:()=>`<div class="auth card lg"><div class="brand">${LOGO}<div class="wm">GAWAB</div><div class="tl">Give. Share. Make a Difference.</div></div><h2 id="s_h">${STT[SR][0]}</h2><p class="sb" id="s_p">${STT[SR][1]}</p><p class="who">Signing up as <b>${SR=="charity"?"Charity":"Donor"}</b> · <a href="#signup" onclick="SS=null;route();return false">Change</a></p><form onsubmit="event.preventDefault();sgo()" novalidate><div id="sfs">${SF[SR].map(sfld).join("")}</div><button class="btn go" type="submit">Sign Up</button></form><div class="or">or</div><div class="ft"><p>Already have an account? <a href="#login">Log In</a></p></div></div>`
};
let AP=[];

function v(f){let ok=true;f.querySelectorAll("[data-r]").forEach(i=>{const m=i.value.trim()?(i.type=="number"&&+i.value<=0?"Enter a number above 0.":""):"This field is required.";if(m)ok=false;i.classList.toggle("err",!!m);i.nextElementSibling.textContent=m});return ok}
let PH="",amt=500;
const thumb=i=>i?`<img src="${i}" alt="Donated item" style="width:48px;height:48px;object-fit:cover;border-radius:8px">`:'<div class="ini" style="margin:0">·</div>';
function pv(i){const f=i.files[0];if(!f)return;if(!/^image\//.test(f.type)){toast("Please choose an image file");i.value="";return}if(f.size>3e6){toast("Image must be under 3 MB");i.value="";return}const r=new FileReader();r.onload=()=>{PH=r.result;const m=$("#pvimg");m.src=PH;m.style.display="block"};r.readAsDataURL(f)}




const cmpPage=id=>{const c=CP.find(x=>x.id==id);if(!c)return R.campaigns();const charity=CH[c.by]?.n||"Verified charity",p=c.g?Math.min(100,Math.round(c.r/c.g*100)):0;return`<div class="w sec"><div class="crumb mute"><a href="#campaigns"><u>Campaigns</u></a> / ${c.t}</div><div class="two" style="grid-template-columns:1.3fr 1fr;align-items:start"><div><div class="card cc"><div class="cover" style="height:280px;--c1:${c.x[0]};--c2:${c.x[1]}"><span class="tagp">${c.c}</span></div></div><br><h1 style="font-size:clamp(2rem,4vw,3rem)">${c.t}</h1><p class="mute">by <a href="#chr-${c.by}"><u>${charity}</u></a> <span class="ver">Verified charity</span></p><p class="lead">${c.ds||""}</p></div><div class="card"><div class="bar"><i style="width:${p}%"></i></div><p><b>${E(c.r)}</b> raised of ${E(c.g)} &middot; ${p}% ${c.d?"&middot; "+c.d:""}</p>${role==="donor"?'<p class="mute"><b>Online donations are unavailable.</b> No payment is processed or recorded.</p>':role==="admin"?'<p class="mute">Admin accounts cannot donate.</p>':'<p class="mute">Charities cannot donate to campaigns.</p>'}</div></div></div>`};


const IL='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',ID='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',IH='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';

const chrPage=i=>{const h=CH[i];if(!h)return R.charities();const own=role==="charity"&&apiUser?.id===h.id;const campaigns=CP.filter(c=>c.by===i);return`<div class="w sec"><div class="crumb mute"><a href="#charities"><u>Charities</u></a> / ${h.n}</div><div class="chhr"><div class="chlogo">${h.i}</div><div class="chht"><span class="ver">${h.verified?"Verified charity":"Your organization"}</span><h1>${h.n}</h1>${own&&apiUser.phone?`<p class="mute">${esc(apiUser.phone)}</p>`:""}${own&&apiUser.address?`<p class="mute">${esc(apiUser.address)}</p>`:""}</div></div><h2 style="margin-top:40px">Active campaigns</h2><br><div class="grid">${campaigns.map(CCARD).join("")||'<div class="empty">No active campaigns.</div>'}</div></div>`};
const sl=n=>n.toLowerCase().replace(/\s+/g,"-"),esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SEAL=["Sealed and unopened","Freshly cooked (today)","Packed, refrigerated"],COND=["New","Like new","Gently used"];
const CF={Food:[["Food type","text","e.g. Rice, canned beans, cooked meals"],["Quantity (packs or portions)","number"],["Expiry date","date"],["Condition","select",SEAL]],
Drinks:[["Drink type","text","e.g. Water, juice, milk"],["Quantity (bottles)","number"],["Expiry date","date"],["Condition","select",["Sealed and unopened","Refrigerated"]]],
"Baby items":[["Item","text","e.g. Formula, diapers, stroller"],["Age range","select",["0–6 months","6–12 months","1–3 years","3+ years"]],["Quantity","number"],["Condition","select",COND]],
Clothes:[["Clothing type","text","e.g. Winter coats"],["Size or age","text","e.g. Adult M, kids 6–8"],["Quantity","number"],["Condition","select",COND]],
Education:[["Item","text","e.g. Textbooks, school bags"],["Level or subject","text","e.g. Primary, Arabic"],["Quantity","number"],["Condition","select",COND]],
Medicine:[["Medicine or equipment name","text","e.g. Paracetamol 500mg"],["Quantity","number"],["Expiry date","date"],["Condition","select",["Sealed and unopened","Equipment, working"]]],
Furniture:[["Item","text","e.g. Bed frame, table"],["Size / dimensions","text","e.g. 120 x 200 cm"],["Condition","select",COND],["Can you help with delivery?","select",["No, pickup only","Yes, I can deliver nearby"]]],
Other:[["Item","text"],["Quantity","number"],["Condition","select",COND]]};
const TIPS={Food:"Please share only food that is safe to eat. Add the expiry date and say if it is sealed.",Drinks:"Sealed drinks with a visible expiry date are easiest for charities to accept.",Medicine:"Only share unexpired, sealed medicine. Never include prescription-only items without a charity's approval.",Clothes:"Clean clothes in good condition help families most.","Baby items":"Please check formula and food items are sealed and in date.",Education:"Books and supplies in good condition make the biggest difference.",Furniture:"Mention the size so the charity can plan transport.",Other:"Describe the item clearly so the right charity can find it."};
const chooser=()=>gate("donor",`<div class="w sec"><div class="eye">Donor</div><h2>What would you like to give?</h2><p class="mute">Choose a category to start your donation post.</p><br>${CATS.map(c=>`<a class="lr" href="#" onclick="gv('${c[0]}');return false"><i>${c[1]}</i><div><b>${c[0]}</b><br><span class="mute">Add a photo and details</span></div><span>→</span></a>`).join("")}</div>`);
function gv(n){if(role=="donor")go("give-"+sl(n));else if(role=="public"){toast("Log in as a donor to give");go("login")}else toast("Only donor accounts can create donation posts")}
function givePage(slug){const c=CATS.find(x=>sl(x[0])==slug);if(!c)return chooser();PH="";const F=CF[c[0]],today=td();
 const fld=(f,i)=>f[1]=="select"?`<label for="f${i}">${f[0]}</label><select id="f${i}">${f[2].map(o=>`<option>${o}</option>`).join("")}</select>`:`<label for="f${i}">${f[0]}</label><input id="f${i}" type="${f[1]}" ${f[1]=="date"?`min="${today}"`:""} ${f[1]=="number"?'min="1"':""} placeholder="${f[2]||""}" data-r><div class="em"></div>`;
 return gate("donor",`<div class="w sec"><div class="crumb mute"><a href="#new-post"><u>Create a donation post</u></a> / ${c[0]}</div><div class="eye">Donation post</div><h2>${c[1]} Donate ${c[0].toLowerCase()}</h2><br><div class="two" style="grid-template-columns:1.4fr 1fr;align-items:start"><form id="pf" class="card" onsubmit="event.preventDefault()"><label for="ph">Photo of the item</label><label class="card" for="ph" style="border-style:dashed;text-align:center;cursor:pointer;margin:0"><img id="pvimg" alt="Preview of your photo" style="display:none;max-width:100%;max-height:240px;border-radius:12px;margin:0 auto 8px"><span class="mute" id="phl">Tap to upload a photo (JPG or PNG, up to 3 MB)</span></label><input id="ph" type="file" accept="image/*" onchange="pv(this)" style="position:absolute;opacity:0;width:1px;height:1px"><div class="em" id="phe"></div>${F.map(fld).join("")}<label for="dt">Details about the ${c[0].toLowerCase()}</label><textarea id="dt" rows="4" data-r placeholder="Describe what you are giving, its state, and anything the charity should know"></textarea><div class="em"></div><label for="pl">Pickup location</label><input id="pl" data-r placeholder="Area, neighbourhood, or Google Maps link">${MAPB("pl")}<div class="em"></div><div class="row" style="margin-top:18px"><button type="button" class="btn alt" onclick="np2('${c[0]}','Draft')">Save draft</button><button type="button" class="btn" onclick="np2('${c[0]}','Available')">Post donation</button></div></form><div class="card"><h3>Helpful to know</h3><p class="mute">${TIPS[c[0]]}</p><p class="mute">A clear photo and honest details help charities accept your donation faster.</p></div></div></div>`)}
let MYC=[],VOLS=[];
const CC=["Food","Medical","Community","Education"],VC=["Food","Medical","Education","Community","Delivery"];
const CCOL={Food:["#c9ae6c","#8a6a24"],Medical:["#c88a8e","#8d4a50"],Community:["#9cb89f","#4f7a64"],Education:["#8aa7c4","#46688f"],Delivery:["#c9a58a","#8a5d3a"]};
let VO=[];
const td=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},locOf=x=>x.loc||"",prog=x=>x.g?x.r/x.g:x.need?x.have/x.need:0;
const FB=(p,cats,locs)=>`<div class="fb"><input id="${p}q" placeholder="Search by name or keyword" aria-label="Search" oninput="fl('${p}')"><select id="${p}c" aria-label="Category" onchange="fl('${p}')"><option value="">All categories</option>${cats.map(x=>`<option>${x}</option>`).join("")}</select>${locs.length?`<select id="${p}l" aria-label="Location" onchange="fl('${p}')"><option value="">All locations</option>${locs.map(x=>`<option>${x}</option>`).join("")}</select>`:""}<select id="${p}s" aria-label="Sort" onchange="fl('${p}')"><option value="n">Newest first</option><option value="p">Most progress</option></select></div>`;
const OWN='<a class="card" href="#vcustom" style="display:flex;flex-direction:column;justify-content:center;border-style:dashed"><h3>Something else to offer?</h3><p class="mute">Write your own type of volunteering and add the details.</p><b>Offer your own →</b></a>';
function fl(p){const q=$("#"+p+"q").value.toLowerCase(),c=$("#"+p+"c").value,l=$("#"+p+"l")?.value||"",s=$("#"+p+"s").value;let a=(p=="c"?VCP():VO).filter(x=>(x.t+" "+(x.ds||"")).toLowerCase().includes(q)&&(!c||x.c==c)&&(!l||locOf(x)==l));a=a.slice().sort((x,y)=>s=="p"?prog(y)-prog(x):y.id-x.id);$("#"+p+"g").innerHTML=(a.length?a.map(p=="c"?CCARD:VCARD).join(""):'<div class="empty" style="grid-column:1/-1">No results. Try clearing a filter.</div>')+(p=="v"?OWN:"");$("#"+p+"n").textContent=a.length+(p=="c"?" campaigns":" opportunities")}
const VCARD=o=>{const hasLimit=o.need>0,p=hasLimit?Math.min(100,Math.round(o.have/o.need*100)):0,full=hasLimit&&o.have>=o.need;return`<div class="card cc"><div class="cover" style="--c1:${o.x[0]};--c2:${o.x[1]}"><span class="tagp">${o.c}</span></div><div class="b"><p class="mute" style="margin:0"><b>by ${CH[o.by]?.n||"Verified charity"}</b></p><h3>${o.t}</h3><p class="mute" style="margin:0">${o.ds}</p>${o.loc?`<p class="mute" style="margin:6px 0 0">${LOCH(o.loc)}</p>`:""}${hasLimit?`<div class="bar"><i style="width:${p}%"></i></div><p class="mute">${o.have} of ${o.need} volunteers confirmed (${p}%)</p>`:`<p class="mute">${o.have} volunteers confirmed</p>`}<div class="row" style="justify-content:space-between">${o.when?`<span class="mute">${o.when}</span>`:""}${full?'<span class="tg">Full</span>':`<a href="#vsign-${o.id}"><b>Volunteer &rarr;</b></a>`}</div></div></div>`};
const dg=f=>role=="public"?R.login():gate("donor",f());
const mv=()=>VOLS.length?`<br><h2>My volunteering</h2><br>${tbl(["Opportunity","Dates","Hours","Area","Status",""],VOLS.map((x,i)=>[x.t+(x.n?'<br><span class="mute">'+x.n+'</span>':''),x.dt,x.h,x.l,tg(x.st),x.st==="Pending"?`<button class="btn sm alt" onclick="cv(${i})">Cancel</button>`:""]))}`:"";
const volList=()=>`<div class="w sec"><div class="crumb mute"><a href="#find-services"><u>Volunteers</u></a> / Opportunities</div><div class="eye">Give your time</div><h2>What would you like to volunteer for?</h2><br>${FB("v",[...new Set(VO.map(o=>o.c))],[...new Set(VO.map(o=>o.loc).filter(Boolean))])}<div class="row" style="justify-content:space-between;margin:20px 0"><b id="vn">${VO.length} opportunities</b><span class="mute">Showing opportunities from verified charities</span></div><div class="grid" id="vg">${VO.map(VCARD).join("")}${OWN}</div>${mv()}</div>`;
const HRS='<option>1–2 hours</option><option>3–5 hours</option><option>6–10 hours</option><option>10+ hours</option>';
const vsignPage=id=>{const o=VO.find(x=>x.id==id);if(!o||(o.need>0&&o.have>=o.need))return volList();return`<div class="w sec"><div class="crumb mute"><a href="#volunteer"><u>Opportunities</u></a> / ${o.t}</div><div class="two" style="grid-template-columns:1.4fr 1fr;align-items:start"><form id="vf" class="card" onsubmit="event.preventDefault()"><div class="eye">Volunteer</div><h3>${o.t}</h3><p class="mute">by ${CH[o.by]?.n||"Verified charity"}${o.when?" &middot; "+o.when:""}</p><label for="vd">Choose a date</label><input id="vd" type="date" min="${td()}" data-r><div class="em"></div><label for="vh">Hours you can give</label><select id="vh">${HRS}</select><label for="va">Your area</label><input id="va" data-r placeholder="Area or map link"><label for="vt">Anything the charity should know (optional)</label><textarea id="vt" rows="3"></textarea><p><button class="btn" onclick="vs2(${o.id})">Offer my time</button></p></form><div class="card"><h3>About this role</h3><p class="mute">${o.ds}</p>${o.need>0?`<div class="bar"><i style="width:${Math.min(100,Math.round(o.have/o.need*100))}%"></i></div><p class="mute">${o.have} of ${o.need} volunteers confirmed</p>`:`<p class="mute">${o.have} volunteers confirmed; no fixed limit.</p>`}</div></div></div>`};
const vcustomPage=()=>`<div class="w sec"><div class="crumb mute"><a href="#volunteer"><u>Opportunities</u></a> / Offer your own</div><div class="eye">Offer your own</div><h2>Tell us what you can offer</h2><br><form id="vf" class="card" style="max-width:560px" onsubmit="event.preventDefault()"><label for="vot">Type of volunteering</label><input id="vot" data-r placeholder="e.g. Sign-language interpreting"><div class="em"></div><label for="vod">Details</label><textarea id="vod" rows="3" data-r placeholder="Describe what you can offer"></textarea><div class="em"></div><div class="two" style="gap:12px"><div><label for="vd">Start date</label><input id="vd" type="date" min="${td()}" data-r><div class="em"></div></div><div><label for="ve">End date (optional)</label><input id="ve" type="date" min="${td()}"><div class="em"></div></div></div><label for="vh">Hours per week</label><select id="vh">${HRS}</select><label for="va">Your area</label><input id="va" data-r placeholder="Area or Google Maps link">${MAPB("va")}<div class="em"></div><p><button class="btn" onclick="vc2()">Offer my time</button></p></form></div>`;












const NEWC={campaigns:()=>`<div class="w sec"><div class="eye">Campaigns</div><h2>${role=="charity"?"Your campaigns":"Find a cause that moves you"}</h2><br>${FB("c",[...new Set(VCP().map(x=>x.c))],[])}<div class="row" style="justify-content:space-between;margin:20px 0"><b id="cn">${VCP().length} campaigns</b><span class="mute">Showing active, admin-approved campaigns</span></div><div class="grid" id="cg">${VCP().map(CCARD).join("")}</div></div>`,
volunteer:()=>dg(volList),vcustom:()=>dg(vcustomPage),
services:()=>gate("charity",pg("Request volunteers","Charity",'<div class="empty">Loading volunteer data...</div>')),
create:()=>gate("charity",pg("Create a campaign","Charity",`<form id="cf" class="card" style="max-width:560px" onsubmit="event.preventDefault()"><label for="ct">Campaign title</label><input id="ct" data-r><div class="em"></div><label for="cc">Category</label><select id="cc">${CC.map(x=>`<option>${x}</option>`).join("")}</select><label for="cg2">Funding goal (EGP)</label><input id="cg2" type="number" min="1" data-r><div class="em"></div><label for="cdl">Deadline</label><input id="cdl" type="date" min="${td()}" data-r><div class="em"></div><label for="cd">Description</label><textarea id="cd" rows="3" data-r></textarea><div class="em"></div><p class="mute">An admin reviews every campaign. Once approved, donors can see it on the Campaigns page.</p><button class="btn" onclick="cc2()">Submit for approval</button></form>`)),
profile:()=>gate("charity",chrPage(0)),
"my-campaigns":()=>gate("charity",pg("My campaigns","Charity",MYC.length?tbl(["Campaign","Raised","Goal","Status"],MYC.map(m=>[m.o.t,E(m.o.r),E(m.o.g),tg(m.st)])):'<div class="empty">No campaigns yet.</div>'))};
Object.assign(R,NEWC);
let ANN=[];
const ACARD=a=>`<div class="card"><div class="row"><div class="ini" style="margin:0">${CH[a.by].i}</div><div><b>${CH[a.by].n}</b><br><span class="ver">✓ Verified charity</span></div></div><h3 style="margin-top:14px">${a.t}</h3><p class="mute">${a.m}</p>${a.ev?`<p class="mute" style="margin:0 0 6px">📅 ${EVD(a.ev)}</p>`:""}${a.loc?`<p class="mute" style="margin:0 0 6px">${LOCH(a.loc)}</p>`:""}${a.cid&&CMPN(a.cid)?`<p style="margin:0 0 6px"><b>🙋 Donors needed</b> · <a class="mapl" href="#cmp-${a.cid}">❤ ${CMPN(a.cid)}</a></p>`:a.need?`<p style="margin:0 0 6px"><b>🎁 Needed:</b> ${a.need}</p>`:""}<span class="mute">${a.d}</span></div>`;
const EVD=d=>{const t=new Date(d);return isNaN(t)?d:t.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})};
const CMPN=id=>{const c=[...CP,...MYC.map(m=>m.o)].find(x=>x.id==id);return c?c.t:""};

const gmq=q=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q||"Cairo, Egypt");
function gm(id){const el=$("#"+id);window.open(gmq(el&&el.value.trim()),"_blank","noopener");toast("Pick your spot in Google Maps, then paste the address or link here")}
const MAPB=id=>`<button type="button" class="btn alt sm mapb" onclick="gm('${id}')">📍 Choose on Google Maps</button>`;
const LOCH=l=>{l=String(l||"");if(!l)return"";const u=/^https?:\/\//i.test(l)?l:gmq(l);return`<a class="mapl" href="${u}" target="_blank" rel="noopener">📍 ${/^https?:\/\//i.test(l)?"Open in Google Maps":l}</a>`};
const BELL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
let NPO=false,NOT={donor:[],charity:[],admin:[]};

function nup(){const L=NOT[role]||[],n=L.filter(x=>!x.rd).length,b=$("#bb");if(b){b.textContent=n>9?"9+":n;b.style.display=n?"grid":"none"}const bl=document.querySelector(".bell");if(bl){bl.setAttribute("aria-expanded",NPO);bl.setAttribute("aria-label",n?"Notifications, "+n+" unread":"Notifications")}const p=$("#np");if(!p)return;if(!NPO||!bl){p.hidden=true;return}p.hidden=false;p.innerHTML=`<div class="nh"><b>Notifications</b>${n?'<button class="btn alt sm" onclick="nall()">Mark all as read</button>':""}</div>`+(L.length?L.map(x=>`<button class="ni ${x.rd?"":"un"}" onclick="nopen(${x.id})"><b>${x.t}</b><span>${x.m}</span><small>${x.w}</small></button>`).join(""):'<div class="ne">You are all caught up.</div>')}
function nt(){NPO=!NPO;nup()}
function nall(){(NOT[role]||[]).forEach(x=>x.rd=1);nup()}
function nopen(id){const x=(NOT[role]||[]).find(z=>z.id==id);if(!x)return;x.rd=1;NPO=false;nup();if(x.h)go(x.h)}
document.body.insertAdjacentHTML("beforeend",'<div id="np" role="dialog" aria-label="Notifications" hidden></div>');
addEventListener("click",e=>{if(NPO&&!e.composedPath().some(n=>n.id=="np"||(n.classList&&n.classList.contains("bell")))){NPO=false;nup()}});addEventListener("keydown",e=>{if(e.key=="Escape"&&NPO){NPO=false;nup()}});
const BLK=/^$/;
let LH;function route(){NPO=false;const r=(location.hash||"#home").slice(1);if(BLK.test(r)){document.querySelectorAll(".toast").forEach(x=>x.remove());toast("Not linked yet – this page isn't connected to the other page");location.hash=LH||"#home";return}if(location.hash!==LH){LS=null;SS=SPRE?SR:null;SPRE=0}if(role=="admin"&&r=="home"){go("admin");return}const n=NAVS[role];const w=WHO[role];
 $("#hd").classList.toggle("wide",n.length>6);
 $("#hd").innerHTML=`<a class="logo" href="#${role=='admin'?'admin':'home'}">${MK("var(--g)","var(--cream)",5.5)}<div><b>Gawab</b><small>GIVE WHAT MATTERS</small></div></a><nav>${n.map(x=>`<a href="#${x[0]}" class="${act(r,x[0])?'on':''}">${x[1]}</a>`).join("")}</nav><div class="acct">${w&&role!="admin"?`<button class="bell" onclick="nt()" aria-haspopup="dialog" aria-expanded="false" aria-label="Notifications">${BELL}<span class="bd" id="bb"></span></button>`:""}${w?`<span><span class="av">${w[0]}</span>${w[1]}</span><a href="#home" onclick="setRole('public');return false">Log out</a>`:'<a href="#login" onclick="LS=null;if(location.hash==&quot;#login&quot;){route();return false}">Log in</a><a class="btn sm" href="#signup" onclick="SS=null;if(location.hash==&quot;#signup&quot;){route();return false}">Join Gawab</a>'}</div>`;
 let m,h;if(m=r.match(/^svc-(.+)$/))h=R["find-services"]();else if(m=r.match(/^give-(.+)$/))h=givePage(m[1]);else if(m=r.match(/^vsign-(\d+)$/))h=dg(()=>vsignPage(+m[1]));else if(m=r.match(/^cmp-(\d+)$/))h=(amt=500,cmpPage(m[1]));else if(m=r.match(/^chr-(\d+)$/))h=chrPage(+m[1]);else h=(R[r]||R.home)();$("#app").innerHTML=h;nup();if(location.hash!==LH){LH=location.hash;scrollTo(0,0);const t=$("#app h1,#app h2");if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}}
$("#fl").outerHTML=MK("#f1ead6","var(--g2)",5.5);
let apiUser=null,donorPayments=[],charityPayments=[],adminUsers=[],adminPosts=[],adminStats={},myAnnouncements=[];
let photoPath=null,photoUpload=Promise.resolve(),photoGeneration=0;
const api=window.GawabApi;
const apiError=e=>toast(e&&e.message?e.message:"The API request failed");
const byCharityId=id=>CH.findIndex(h=>h.id===id);
const apiDate=d=>d?new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}):"";
const campaignView=c=>({id:c.id,t:esc(c.title),by:byCharityId(c.charity_id),c:esc(c.category||"Other"),r:Number(c.raised||0),g:Number(c.goal||0),d:c.deadline?Math.max(0,Math.ceil((new Date(c.deadline)-new Date())/864e5))+" days left":"",ds:esc(c.description||""),x:CCOL[c.category]||CCOL.Community,status:c.status});
const postView=p=>{
 const d=p.details||{},fields=d.fields||{};
 const description=Object.entries(fields).map(([k,value])=>esc(k)+": "+esc(value)).concat(d.description?[esc(d.description)]:[]).join(" · ");
 return{id:p.id,t:esc(p.title),c:esc(p.category),s:p.status,img:api.imageUrl(p.photo_path),d:description,loc:esc(p.location||""),donor_id:p.donor_id};
};
const opportunityView=o=>({id:o.id,t:esc(o.title||"Volunteer opportunity"),by:byCharityId(o.charity_id),c:esc(o.category||"Community"),ds:esc(o.description||""),need:Number(o.needed)||0,have:Number(o.filled)||0,when:esc(o.when_text||""),loc:esc(o.location||""),x:CCOL[o.category]||CCOL.Community});
const clearApiData=()=>{
 CH.splice(0);CP.splice(0);POSTS.splice(0);AVAIL.splice(0);CLAIMS.splice(0);MYC.splice(0);VO.splice(0);VOLS.splice(0);ANN.splice(0);AP.splice(0);
 donorPayments=[];charityPayments=[];adminUsers=[];adminPosts=[];adminStats={};myAnnouncements=[];
 populateCategories([]);
};
async function refreshBackendData(){
 const [categories,campaigns,charities,announcements,opportunities]=await Promise.all([
  api.get("/categories"),api.get("/campaigns"),api.get("/charities"),api.get("/announcements"),api.get("/opportunities")
 ]);
 clearApiData();
 populateCategories(categories);
 CH.push(...charities.map(h=>({id:h.id,n:esc(h.name),i:h.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),verified:h.is_verified})));
 if(role==="charity"&&apiUser&&!CH.some(h=>h.id===apiUser.id)){
  CH.unshift({id:apiUser.id,n:esc(apiUser.name),i:apiUser.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),verified:apiUser.is_verified});
 }else if(role==="charity"&&apiUser){
  const ownIndex=CH.findIndex(h=>h.id===apiUser.id);
  if(ownIndex>0)CH.unshift(CH.splice(ownIndex,1)[0]);
 }
 CP.push(...campaigns.map(campaignView));
 ANN.push(...announcements.map(a=>({id:a.id,by:byCharityId(a.charity_id),t:esc(a.title||"Announcement"),m:esc(a.message||""),ev:a.event_date,loc:esc(a.location||""),cid:a.campaign_id||0,need:esc(a.needs||""),d:apiDate(a.created_at)})));
 VO.push(...opportunities.map(opportunityView));

 if(role==="donor"){
  const [posts,payments,applications,notifications]=await Promise.all([
   api.get("/donation-posts/mine"),api.get("/donor/money-donations"),api.get("/volunteer-applications/mine"),api.get("/notifications")
  ]);
  POSTS.push(...posts.map(postView));donorPayments=payments;
  VOLS.push(...applications.map(a=>({id:a.id,oid:a.opportunity_id||0,t:VO.find(o=>o.id===a.opportunity_id)?.t||esc(a.note||"Volunteer offer"),dt:apiDate(a.date),h:esc(a.hours||""),l:esc(a.area||""),n:esc(a.note||""),st:a.status})));
  NOT.donor=notifications.map(n=>({id:n.id,t:esc(n.title||""),m:esc(n.message||""),w:apiDate(n.created_at),h:n.link||"",rd:n.is_read}));
 }else if(role==="charity"){
  const [posts,claims,myCampaigns,myOpportunities,applications,payments,notifications,announcements]=await Promise.all([
   api.get("/donation-posts/available"),api.get("/claims/mine"),api.get("/charity/campaigns"),api.get("/charity/opportunities"),api.get("/charity/volunteer-applications"),api.get("/charity/money-donations"),api.get("/notifications"),api.get("/charity/announcements")
  ]);
  AVAIL.push(...posts.map(postView));
  CLAIMS.push(...claims.map(c=>({id:c.id,post_id:c.post_id,t:"Donation post #"+c.post_id,s:c.status})));
  MYC.push(...myCampaigns.map(c=>({o:campaignView(c),st:c.status})));
  CP.splice(0,CP.length,...myCampaigns.filter(c=>c.status==="Active").map(campaignView));
  VO.splice(0,VO.length,...myOpportunities.map(opportunityView));
  VOLS.push(...applications.map(a=>({id:a.id,oid:a.opportunity_id||0,t:VO.find(o=>o.id===a.opportunity_id)?.t||"Volunteer application",dt:apiDate(a.date),h:esc(a.hours||""),l:esc(a.area||""),n:esc(a.note||""),st:a.status})));
  myAnnouncements=announcements.map(a=>({id:a.id,by:byCharityId(a.charity_id),t:esc(a.title||"Announcement"),m:esc(a.message||""),ev:a.event_date,loc:esc(a.location||""),cid:a.campaign_id||0,need:esc(a.needs||""),d:apiDate(a.created_at)}));
  charityPayments=payments;
  NOT.charity=notifications.map(n=>({id:n.id,t:esc(n.title||""),m:esc(n.message||""),w:apiDate(n.created_at),h:n.link||"",rd:n.is_read}));
 }else if(role==="admin"){
  const [users,posts,allCharities,allCampaigns,approvals,stats,payments]=await Promise.all([
   api.get("/admin/users"),api.get("/admin/donation-posts"),api.get("/admin/charities"),api.get("/admin/campaigns"),api.get("/admin/approvals"),api.get("/admin/stats"),api.get("/admin/money-donations")
  ]);
  adminUsers=users;adminPosts=posts.map(postView);CH.splice(0,CH.length,...allCharities.map(h=>({id:h.id,n:esc(h.name),i:h.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(),verified:h.is_verified})));
  const reviewedCampaigns=allCampaigns.map(campaignView);
  MYC.push(...reviewedCampaigns.map(o=>({o,st:o.status})));charityPayments=payments;adminStats=stats;
  AP.push(...approvals.charities.map(h=>[esc(h.name),"Charity verification",{kind:"charity",id:h.id}]),...approvals.campaigns.map(c=>[esc(c.title),"Campaign",{kind:"campaign",id:c.id}]));
 }
}
const backendPageData=()=>{
 R.charities=()=>pg("Verified charities","Charities",CH.length?`<div class="grid">${CH.map(HCARD).join("")}</div>`:'<div class="empty">No verified charities yet.</div>');
 R.announcements=()=>pg("Announcements","From our charities",ANN.length?`<div class="grid">${ANN.map(ACARD).join("")}</div>`:'<div class="empty">No announcements yet.</div>');
 R["my-posts"]=()=>gate("donor",pg("My donation posts","Donor",`<p><a class="btn" href="#new-post">Create a donation post →</a></p>${POSTS.length?tbl(["Photo","Item","Category","Status",""],POSTS.map(p=>[thumb(p.img),p.t+(p.d?'<br><span class="mute">'+p.d+'</span>':''),p.c,tg(p.s),p.s==="Claimed"?`<button class="btn sm" onclick="acceptPost(${p.id})">Accept claim</button>`:p.s==="Available"||p.s==="Draft"?`<button class="btn sm alt" onclick="deletePost(${p.id})">Delete</button>`:""])):'<div class="empty">No posts yet.</div>'}`));
 R.services=()=>{const form=apiUser?.is_verified?`<form id="of" class="card" style="max-width:640px" onsubmit="event.preventDefault()"><h3>Post an opportunity</h3><label for="ot">Title</label><input id="ot" data-r><div class="em"></div><label for="oc">Category</label><select id="oc">${VC.map(x=>`<option>${x}</option>`).join("")}</select><label for="on">Volunteers needed</label><input id="on" type="number" min="1" data-r><div class="em"></div><label for="ow">When</label><input id="ow" placeholder="e.g. Saturday morning"><label for="ol">Location</label><input id="ol" placeholder="Area or map link"><label for="od">Description</label><textarea id="od" rows="3"></textarea><p><button class="btn" onclick="po()">Post opportunity</button></p></form>`:'<div class="empty">Your organization must be verified before it can publish volunteer opportunities.</div>';return gate("charity",pg("Request volunteers","Charity",`${form}<br><h2>My opportunities</h2><br>${VO.length?tbl(["Opportunity","Confirmed","Pending applications"],VO.map(o=>[o.t,o.need?o.have+" of "+o.need:"No fixed limit",VOLS.filter(a=>a.oid===o.id&&a.st==="Pending").length])):'<div class="empty">No opportunities yet.</div>'}<br><h2>Volunteer applications</h2><br>${VOLS.length?tbl(["Application","Details","Area","Status",""],VOLS.map(a=>[a.oid?"Opportunity #"+a.oid:"Open volunteer offer",a.n||a.t,a.l,tg(a.st),a.st==="Pending"&&apiUser?.is_verified?`<button class="btn sm" onclick="ac(${a.id})">Accept</button>`:"" ])):'<div class="empty">No volunteer applications yet.</div>'}`))};
 R.announce=()=>{const form=apiUser?.is_verified?`<form id="af" class="card" style="max-width:640px" onsubmit="event.preventDefault()"><h3>Post an announcement</h3><label for="at">Title</label><input id="at" data-r><div class="em"></div><label for="am">Message</label><textarea id="am" rows="4" data-r></textarea><div class="em"></div><label for="ae">Event date (optional)</label><input id="ae" type="date"><label for="al">Location (optional)</label><input id="al"><label for="ac">Related campaign (optional)</label><select id="ac"><option value="">No campaign</option>${MYC.map(m=>`<option value="${m.o.id}">${m.o.t}</option>`).join("")}</select><label for="an">Items needed (optional)</label><input id="an"><p><button class="btn" onclick="pa2()">Publish announcement</button></p></form>`:'<div class="empty">Your organization must be verified before it can publish announcements.</div>';return gate("charity",pg("Announcements","Manage your announcements",`${form}<br><h2>Your announcements</h2><br>${myAnnouncements.length?tbl(["Title","Message","Event date","Location","Campaign"],myAnnouncements.map(a=>[a.t,a.m,apiDate(a.ev),a.loc||"-",CMPN(a.cid)||"-"])):'<div class="empty">No announcements yet.</div>'}`))};
 R.available=()=>gate("charity",pg("Available donations","Charity",AVAIL.length?tbl(["Photo","Item","Category","Donor","Location",""],AVAIL.map(p=>[thumb(p.img),p.t+(p.d?'<br><span class="mute">'+p.d+'</span>':''),p.c,"Donor",LOCH(p.loc),apiUser?.is_verified?`<button class="btn sm" onclick="claimPost(${p.id})">Claim</button>`:'<span class="mute">Verification required to claim</span>'])):'<div class="empty">Nothing available right now.</div>'));
 R.claims=()=>gate("charity",pg("My claims","Charity",CLAIMS.length?tbl(["Donation","Status",""],CLAIMS.map(c=>[c.t,tg(c.s),c.s==="Claimed"?`<button class="btn sm" onclick="reviewClaim(${c.id},'Accepted')">Accept</button> <button class="btn sm alt" onclick="reviewClaim(${c.id},'Rejected')">Reject</button>`:""])):'<div class="empty">No claims yet.</div>'));
 R["my-campaigns"]=()=>gate("charity",pg("My campaigns","Charity",MYC.length?tbl(["Campaign","Raised","Goal","Status"],MYC.map(m=>[m.o.t,E(m.o.r),E(m.o.g),tg(m.st)])):'<div class="empty">No campaigns yet.</div>'));
 R["my-donations"]=()=>gate("donor",pg("My donations","Donor",donorPayments.length?tbl(["Campaign","Amount","Date","Status"],donorPayments.map(d=>[CMPN(d.campaign_id)||"Campaign #"+d.campaign_id,E(Number(d.amount)),apiDate(d.created_at),tg("Recorded")])):'<div class="empty">No recorded donations yet.</div>'));
 R.received=()=>gate("charity",pg("Donations received","Charity",charityPayments.length?tbl(["Campaign","Amount","Date","Status"],charityPayments.map(d=>[CMPN(d.campaign_id)||"Campaign #"+d.campaign_id,E(Number(d.amount)),apiDate(d.created_at),tg("Recorded")])):'<div class="empty">No recorded donations yet.</div>'));
 R["admin-users"]=()=>gate("admin",pg("Users","Admin",adminUsers.length?tbl(["Name","Type","Status"],adminUsers.map(u=>[esc(u.name),u.role,u.role==="charity"?(u.is_verified?"Verified":"Pending verification"):"Registered"])):'<div class="empty">No users found.</div>'));
 R["admin-donations"]=()=>gate("admin",pg("Donations","Admin",adminPosts.length?tbl(["Item","Category","Donor","Status"],adminPosts.map(p=>[p.t,p.c,"Donor #"+p.donor_id,tg(p.s)])):'<div class="empty">No donation posts found.</div>'));
 R["admin-charities"]=()=>gate("admin",pg("Charities","Admin",CH.length?tbl(["Charity","Verification"],CH.map(h=>[h.n,tg(h.verified?"Verified":"Pending")])):'<div class="empty">No charities found.</div>'));
 R["admin-approvals"]=()=>gate("admin",pg("Approvals","Admin",AP.length?tbl(["Request","Type",""],AP.map((a,i)=>[a[0],a[1],`<button class="btn sm" onclick="apv(${i},true)">Approve</button> <button class="btn sm alt" onclick="apv(${i},false)">Reject</button>`])):'<div class="empty">All caught up.</div>'));
 R.admin=()=>gate("admin",pg("Platform overview","Admin",`<div class="grid">${[["users","Total users"],["donation_posts","Donation posts"],["campaigns","Campaigns"],["pending_approvals","Pending approvals"]].map(x=>`<div class="card stat"><b>${adminStats[x[0]]||0}</b>${x[1]}</div>`).join("")}</div>`));
};
backendPageData();
const updateIdentity=user=>{
 apiUser=user;role=user.role;
 const parts=(user.name||"User").trim().split(/\s+/),initials=parts.slice(0,2).map(x=>x[0]).join("").toUpperCase();
 WHO[role]=[initials,parts[0]];
};
const showApiError=e=>apiError(e);
const originalPhotoPreview=pv;
window.lgo=async function(){
 const email=$("#lem"),password=$("#lpw"),em=email.value.trim();
 if(!em||!password.value){toast("Enter your email and password");return}
 try{const user=await api.login(em,password.value);updateIdentity(user);await refreshBackendData();toast("Welcome back");LS=null;go(user.role==="admin"?"admin":"home");}
 catch(e){showApiError(e)}
};
window.sgo=async function(){
 let ok=true;SF[SR].forEach(f=>{const el=$("#s_"+f[0]),value=el.value.trim(),digits=value.replace(/\D/g,"");let error="";
  if(f[0]==="pw")error=!el.value?"Enter a password.":el.value.length<8?"Use at least 8 characters.":"";
  else if(!value)error="Enter your "+f[5]+".";
  else if(f[0]==="email"&&!/^\S+@\S+\.\S+$/.test(value))error="Enter a valid email address.";
  else if(f[0]==="nid"&&!/^\d{14}$/.test(value))error="National ID must be 14 digits.";
  else if(f[0]==="phone"&&!/^\d{11}$/.test(value))error="Phone number must be 11 digits.";
  el.classList.toggle("err",!!error);el.closest(".fld").nextElementSibling.textContent=error;if(error)ok=false;
 });
 if(!ok){toast("Please fix the highlighted fields");return}
 const value=id=>{const el=$("#s_"+id);return el?el.value.trim():null};
 try{const user=await api.register({name:value("name"),email:value("email"),password:$("#s_pw").value,role:SR,national_id:value("nid"),phone:value("phone"),address:value("addr")});
  updateIdentity(user);await refreshBackendData();SS=null;toast("Account created");go(user.role==="admin"?"admin":"home");
 }catch(e){showApiError(e)}
};
window.pv=function(input){
 const generation=++photoGeneration,file=input.files&&input.files[0];originalPhotoPreview(input);photoPath=null;
 if(!file){photoUpload=Promise.resolve();return}
 photoUpload=api.uploadPhoto(file).then(result=>{if(generation===photoGeneration)photoPath=result.photo_path;}).catch(error=>{if(generation===photoGeneration){photoPath=null;showApiError(error)}});
};
window.np2=async function(category,status){
 const fields=CF[category],form=$("#pf");let valid=status==="Draft"?!!$("#f0").value.trim():v(form);
 if(status==="Draft"&&!valid){$("#f0").classList.add("err");$("#f0").nextElementSibling.textContent="This field is required."}
 const selectedPhoto=$("#ph").files.length>0;
 if(status==="Available"&&!selectedPhoto){$("#phe").textContent="Add a photo so charities can see it.";valid=false}
 fields.forEach((field,i)=>{if(field[1]==="date"){const el=$("#f"+i);if(el.value&&el.value<td()){el.classList.add("err");el.nextElementSibling.textContent="Expiry date must be today or later.";valid=false}}});
 if(!valid){toast("Please fix the highlighted fields");return}
 try{
  await photoUpload;
  if(selectedPhoto&&!photoPath){toast("The photo could not be uploaded. Please try again.");return}
  if(!selectedPhoto){photoPath=null}
  const detailFields={};fields.forEach((field,i)=>detailFields[field[0]]=$("#f"+i).value);
  const title=$("#f0").value.trim();
  await api.post("/donation-posts",{category,title,details:{fields:detailFields,description:$("#dt").value.trim()},photo_path:photoPath,location:$("#pl").value.trim(),status});
  photoPath=null;await refreshBackendData();toast(status==="Draft"?"Draft saved":"Donation posted");go("my-posts");
 }catch(e){showApiError(e)}
};
window.deletePost=async id=>{try{await api.delete("/donation-posts/"+id);await refreshBackendData();route();toast("Donation post deleted")}catch(e){showApiError(e)}};
window.acceptPost=async id=>{try{await api.post("/donation-posts/"+id+"/accept-claim",{});await refreshBackendData();route();toast("Claim accepted")}catch(e){showApiError(e)}};
window.claimPost=async id=>{try{await api.post("/claims",{post_id:id});await refreshBackendData();route();toast("Claim sent to donor")}catch(e){showApiError(e)}};
window.reviewClaim=async(id,status)=>{try{await api.patch("/claims/"+id,{status});await refreshBackendData();route();toast("Claim "+status.toLowerCase())}catch(e){showApiError(e)}};
window.cc2=async function(){
 if(!v($("#cf"))){toast("Please fix the highlighted fields");return}
 try{await api.post("/charity/campaigns",{title:$("#ct").value.trim(),category:$("#cc").value,goal:$("#cg2").value,deadline:$("#cdl").value,description:$("#cd").value.trim()||null});
  await refreshBackendData();toast("Campaign submitted for approval");go("my-campaigns");
 }catch(e){showApiError(e)}
};
window.po=async function(){
 if(!v($("#of"))){toast("Please fix the highlighted fields");return}
 try{await api.post("/charity/opportunities",{title:$("#ot").value.trim(),category:$("#oc").value,needed:Number($("#on").value),when_text:$("#ow").value.trim(),location:$("#ol").value.trim(),description:$("#od").value.trim()});
  await refreshBackendData();toast("Opportunity posted");route();
 }catch(e){showApiError(e)}
};
window.vs2=async function(id){
 if(!v($("#vf"))){toast("Please fix the highlighted fields");return}
 const note=(($("#vod")||$("#vt"))?.value||"").trim();
 try{await api.post("/volunteer-applications",{opportunity_id:id,date:$("#vd").value||null,hours:$("#vh").value,area:$("#va").value.trim(),note:note||null});
  await refreshBackendData();toast("Volunteer application sent");go("volunteer");
 }catch(e){showApiError(e)}
};
window.vc2=async function(){
 if(!v($("#vf"))){toast("Please fix the highlighted fields");return}
 const start=$("#vd").value,end=$("#ve").value;
 if(end&&start&&end<start){$("#ve").classList.add("err");$("#ve").nextElementSibling.textContent="End date must be on or after the start date.";return}
 try{await api.post("/volunteer-applications",{opportunity_id:null,date:start||null,hours:$("#vh").value,area:$("#va").value.trim(),note:"Offer: "+$("#vot").value.trim()+"; "+($("#vod")||$("#vt")).value.trim()});
  await refreshBackendData();toast("Volunteer offer sent");go("volunteer");
 }catch(e){showApiError(e)}
};
window.cv=async function(index){const application=VOLS[index];if(!application)return;try{await api.delete("/volunteer-applications/"+application.id);await refreshBackendData();route();toast("Volunteer application cancelled")}catch(e){showApiError(e)}};
window.ac=async function(applicationId){try{await api.patch("/charity/volunteer-applications/"+applicationId,{status:"Accepted"});await refreshBackendData();route();toast("Volunteer application accepted")}catch(e){showApiError(e)}};
window.pa2=async function(){
 if(!v($("#af"))){toast("Please fix the highlighted fields");return}
 try{await api.post("/charity/announcements",{title:$("#at").value.trim(),message:$("#am").value.trim(),event_date:$("#ae").value||null,location:$("#al").value.trim()||null,campaign_id:Number($("#ac").value)||null,needs:$("#an").value.trim()||null});
  await refreshBackendData();toast("Announcement posted");go("announce");
 }catch(e){showApiError(e)}
};
window.apv=async function(index,approved){
 const item=AP[index];if(!item||!item[2])return;
 try{
  if(item[2].kind==="campaign")await api.patch("/admin/campaigns/"+item[2].id+"/review",{status:approved?"Active":"Rejected"});
  else await api.patch("/admin/charities/"+item[2].id+"/verification",{is_verified:approved});
  await refreshBackendData();route();toast(approved?"Approved":"Rejected");
 }catch(e){showApiError(e)}
};
window.nall=async function(){
 try{await Promise.all((NOT[role]||[]).filter(n=>!n.rd).map(n=>api.patch("/notifications/"+n.id,{is_read:true})));await refreshBackendData();nup()}
 catch(e){showApiError(e)}
};
window.nopen=async function(id){
 const notification=(NOT[role]||[]).find(n=>n.id===id);if(!notification)return;
 try{if(!notification.rd)await api.patch("/notifications/"+id,{is_read:true});await refreshBackendData();NPO=false;nup();if(notification.h)go(notification.h)}
 catch(e){showApiError(e)}
};




function setCurrentUser(user){if(user){updateIdentity(user)}else{api.logout();apiUser=null;role="public"}}
async function initializeApplication(){
 try{
  const stored=api.currentUser();
  if(stored){try{setCurrentUser(await api.restore())}catch(error){api.logout();role="public";toast("Your session expired. Please log in again.")}}
  await refreshBackendData();
 }catch(error){clearApiData();toast("Could not load data from the API: "+error.message)}
 route();
}
let navigationRequest=0;
addEventListener("hashchange",()=>{
 const requestId=++navigationRequest;
 refreshBackendData().then(()=>{if(requestId===navigationRequest)route()}).catch(error=>{if(requestId===navigationRequest){showApiError(error);route()}});
});
initializeApplication();

document.addEventListener('input', (e) => {
  if (e.target.id === 's_phone') {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11);
  }
});
