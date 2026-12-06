const U='https://supabase.co',K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpveHVvZ2tlZm1iYnhvbWZzbGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNDE2MDIsImV4cCI6MjA5MDcxNzYwMn0.pS9wH73yN0t0l1b4-3Z6b723mE6nB_6tP4u2j9b4K5g';
const ADM=['admin@devbiz.org','devixglobalofficial@gmail.com'],RK={Admin:0,State:1,District:2,Block:3,Panchayat:4,Club:5,Public:6};
let tok=localStorage.getItem('sb_tok')||'',usr=JSON.parse(localStorage.getItem('sb_usr')||'null'),isAdmin=false,myLeader=null,mems=[],users=[],dons=[],exps=[],camps=[],setg={upi_id:'devbiz@upi'},waTxt='';
const nPh=p=>String(p||'').replace(/\D/g,'').slice(-10),hd=()=>({'apikey':K,'Authorization':'Bearer '+(tok||K),'Content-Type':'application/json','Prefer':'return=representation'});
function openTab(t){if(t==='admin'&&!isAdmin)return;document.querySelectorAll('.view').forEach(v=>v.hidden=true);document.querySelectorAll('.nav button').forEach(b=>b.classList.remove('active'));document.getElementById('v-'+t).hidden=false;document.getElementById('n-'+t).classList.add('active')}
async function dbGet(t){try{const r=await fetch(`${U}/rest/v1/${t}?select=*&order=created_at.desc`,{headers:hd()});return r.ok?await r.json():[]}catch(e){return[]}}
async function dbPost(t,b){const r=await fetch(`${U}/rest/v1/${t}`,{method:'POST',headers:hd(),body:JSON.stringify(b)});if(!r.ok)throw new Error(await r.text())}
async function dbDel(t,q){await fetch(`${U}/rest/v1/${t}?${q}`,{method:'DELETE',headers:hd()})}

async function load(){
  setQr();
  try{const s=await dbGet('settings');if(s[0])setg=s[0]}catch(e){}
  [dons,exps,camps,mems,users]=await Promise.all([dbGet('donations'),dbGet('expenses'),dbGet('campaigns'),dbGet('members'),dbGet('users')]);
  const [evs,helps,nots]=await Promise.all([dbGet('events'),dbGet('beneficiaries'),dbGet('notifications')]);
  isAdmin=false;myLeader=null;const rb=document.getElementById('u-role'),ab=document.getElementById('btn-auth'),na=document.getElementById('n-admin');
  if(usr){
    const em=(usr.email||'').toLowerCase().trim(),mt=usr.user_metadata||{},ph=nPh(mt.phone),nm=(mt.full_name||em.split('@')[0]||'Sadasya').trim();
    document.getElementById('u-name').textContent=nm;ab.textContent='Logout';ab.onclick=()=>{localStorage.clear();tok='';usr=null;load()};
    if(ADM.includes(em)||mt.role==='admin'){isAdmin=true;rb.textContent='🛡️ CENTRAL ADMIN';rb.className='badge admin';na.hidden=false}
    else{na.hidden=true;myLeader=mems.find(m=>(m.email&&m.email.toLowerCase().trim()===em)||(ph&&nPh(m.phone)===ph)||(m.name&&m.name.toLowerCase().trim()===nm.toLowerCase()));rb.textContent=myLeader?`${myLeader.level} ${myLeader.position}`:'MEMBER / DONOR';rb.className=myLeader?'badge leader':'badge'}
  }else{document.getElementById('u-name').textContent='Devbiz Foundation';rb.textContent='GUEST VISITOR';rb.className='badge';ab.textContent='Login';ab.onclick=()=>openTab('auth');na.hidden=true}
  const lb=document.getElementById('leader-box');
  if(myLeader){lb.hidden=false;document.getElementById('ld-badge').textContent=`${myLeader.level} • ${myLeader.position}`;document.getElementById('ld-area').textContent=[myLeader.club_name,myLeader.panchayat_name,myLeader.block_name,myLeader.district_name,myLeader.state_name].filter(Boolean).join(', ');document.getElementById('ld-anu').textContent=`₹${myLeader.anudan_amt||0} (${myLeader.anudan_status||'Pending'})`;document.getElementById('ld-val').textContent=myLeader.valid_till||'31-03-2027'}else lb.hidden=true;
  document.getElementById('ev-box').hidden=!(isAdmin||myLeader);
  const td=dons.reduce((s,d)=>s+Number(d.amount||0),0),te=exps.reduce((s,e)=>s+Number(e.amount||0),0);
  document.getElementById('tot-fund').textContent='₹'+td.toLocaleString('en-IN');
  if(isAdmin){
    document.getElementById('ad-don').textContent='₹'+td;document.getElementById('ad-exp').textContent='₹'+te;document.getElementById('ad-bal').textContent='₹'+(td-te);
    document.getElementById('u-cnt').textContent=users.length;
    document.getElementById('ad-users').innerHTML=users.map(u=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line);"><div><b>${u.full_name||'Member'}</b><p class="muted">${u.phone||''} • ${u.email||''}</p></div><button type="button" onclick="fillM('${(u.full_name||'').replace(/'/g,'')}','${u.phone||''}','${u.email||''}')" class="btn sm">➕ Pad</button></div>`).join('')||'<p class="muted">No users</p>';
    document.getElementById('m-cnt').textContent=mems.length;
    document.getElementById('ad-mems').innerHTML=mems.map(m=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line);"><div><b>${m.name}</b> <span class="badge leader">${m.level} ${m.position}</span><p class="muted">Anudan: ₹${m.anudan_amt||0} (${m.anudan_status||'Pending'})</p></div><button type="button" onclick="delM(${m.id})" class="btn sm danger">✕</button></div>`).join('')||'<p class="muted">No leaders</p>';
  }
  document.getElementById('list-ev').innerHTML=evs.map(e=>`<div class="card"><b>${e.title}</b> <span class="badge">${e.role_badge||''}</span><p class="muted">${e.location||''}</p>${e.photo_data?`<img src="${e.photo_data}" class="evimg">`:''}</div>`).join('')||'<p class="muted">No events</p>';
  document.getElementById('list-don').innerHTML=dons.slice(0,5).map(d=>`<div class="card row"><b>${d.donor_name||'Donor'}</b><b style="color:var(--ok);">+₹${d.amount}</b></div>`).join('')||'<p class="muted">No donations</p>';
  document.getElementById('d-camp').innerHTML='<option value="">General Fund</option>'+camps.map(c=>`<option value="${c.id}">${c.title}</option>`).join('');
  document.getElementById('list-camp').innerHTML=camps.map(c=>`<div class="card"><b>${c.title}</b><p class="muted">Goal: ₹${c.goal}</p></div>`).join('')||'<p class="muted">No campaigns</p>';
  document.getElementById('list-help').innerHTML=helps.map(h=>`<div class="card"><b>${h.name}</b> <span class="badge">${h.status||'Pending'}</span><p class="muted">${h.notes||''}</p></div>`).join('');
  document.getElementById('list-not').innerHTML=nots.map(n=>`<div class="card"><b>${n.title}</b><p class="muted">${n.message||''}</p></div>`).join('');
  renderSang();setQr();
}
function renderSang(){
  const fl=document.getElementById('f-lvl').value,mr=isAdmin?0:(myLeader?(RK[myLeader.level]||5):6);
  const vis=mems.filter(m=>{const r=RK[m.level]||5;if(!isAdmin){if(myLeader&&r<=mr)return false;if(!myLeader&&r<4)return false}return fl==='ALL'||m.level===fl});
  document.getElementById('list-sang').innerHTML=vis.map(m=>`<div class="card row"><div><b>${m.name}</b><br><span class="badge leader">${m.level} • ${m.position}</span><p class="muted">${[m.club_name,m.panchayat_name,m.block_name,m.district_name].filter(Boolean).join(', ')}</p></div><button type="button" onclick="openId(${m.id})" class="btn sm teal">🪪 ID</button></div>`).join('')||'<p class="muted">No records</p>';
}
function fillM(n,p,e){document.getElementById('m-name').value=n;document.getElementById('m-phone').value=p;document.getElementById('m-email').value=e}
function openId(id){const m=mems.find(x=>String(x.id)===String(id));if(!m)return;document.getElementById('mbody').innerHTML=`<div style="border:2px solid var(--teal);padding:12px;border-radius:12px;"><h3>DEVBIZ WELFARE FOUNDATION</h3><hr style="margin:6px 0;"><h4>${m.name}</h4><span class="badge leader">${m.level} • ${m.position}</span><p class="muted">${m.district_name||''} ${m.state_name||''}</p><p class="muted">Valid: ${m.valid_till||'31-03-2027'}</p><p style="font-size:12px;margin-top:8px;"><b>Niyukti Patra:</b> Official appointment verified.</p></div><button type="button" onclick="window.print()" class="btn sm teal" style="margin-top:8px;">Print</button>`;document.getElementById('modal').hidden=false}
function setQr(){const a=document.getElementById('d-amt').value||500,u=setg.upi_id||'devbiz@upi',uri=`upi://pay?pa=${encodeURIComponent(u)}&pn=Devbiz&am=${a}&cu=INR`;document.getElementById('upi-qr').src=`https://qrserver.com{encodeURIComponent(uri)}`;document.getElementById('upi-txt').textContent=`UPI: ${u} • ₹${a}`;document.getElementById('upi-btn').href=uri}
function shareWa(){window.open('https://wa.me')}
function exportCsv(){const r=[['Date','Name','Amount'],...dons.map(d=>[d.created_at,d.donor_name,d.amount])];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.map(x=>x.join(',')).join('\n')],{type:'text/csv'}));a.download='Audit.csv';a.click()}
function toB64(f){return new Promise(res=>{if(!f)return res('');const r=new FileReader();r.onload=e=>res(e.target.result);r.readAsDataURL(f)})}

document.getElementById('f-login').onsubmit=async e=>{e.preventDefault();const msg=document.getElementById('l-msg');msg.textContent='Login...';const r=await fetch(`${U}/auth/v1/token?grant_type=password`,{method:'POST',headers:{'apikey':K,'Content-Type':'application/json'},body:JSON.stringify({email:document.getElementById('l-email').value.trim(),password:document.getElementById('l-pass').value})});const d=await r.json();if(!r.ok){msg.textContent=d.error_description||d.msg||'Failed';return}tok=d.access_token;usr=d.user;localStorage.setItem('sb_tok',tok);localStorage.setItem('sb_usr',JSON.stringify(usr));msg.textContent='';openTab('home');load()};
