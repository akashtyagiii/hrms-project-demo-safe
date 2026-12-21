// HRMS Project — sanitized demo server. Fake seed data only, no real company data.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = process.env.PORT || 4173, SECRET = 'demo-only-secret-change-me';

const users = [
  {id:1,name:'Demo Admin',email:'demo@example.com',password:'demo1234',role:'admin',dept:'Human Resources',title:'HR Administrator',status:'Active',joined:'2024-01-15',location:'Gurugram'},
  {id:2,name:'Priya Sharma',email:'priya@example.com',password:'demo1234',role:'manager',dept:'Engineering',title:'Engineering Manager',status:'Active',joined:'2023-06-01',location:'Gurugram'},
  {id:3,name:'Rahul Verma',email:'rahul@example.com',password:'demo1234',role:'employee',dept:'Engineering',title:'Software Engineer',status:'Active',joined:'2024-08-12',location:'Remote'},
  {id:4,name:'Sneha Patel',email:'sneha@example.com',password:'demo1234',role:'employee',dept:'Design',title:'Product Designer',status:'Active',joined:'2024-03-04',location:'Gurugram'},
  {id:5,name:'Arjun Mehta',email:'arjun@example.com',password:'demo1234',role:'employee',dept:'Engineering',title:'QA Engineer',status:'On Leave',joined:'2025-01-20',location:'Noida'},
  {id:6,name:'Kavya Singh',email:'kavya@example.com',password:'demo1234',role:'manager',dept:'Sales',title:'Sales Lead',status:'Active',joined:'2023-11-06',location:'Delhi'},
  {id:7,name:'Vikram Rao',email:'vikram@example.com',password:'demo1234',role:'employee',dept:'Finance',title:'Accountant',status:'Active',joined:'2024-05-27',location:'Gurugram'},
  {id:8,name:'Ananya Iyer',email:'ananya@example.com',password:'demo1234',role:'employee',dept:'Marketing',title:'Content Strategist',status:'Probation',joined:'2026-11-02',location:'Remote'},
];
let leaves = [
  {id:1,employee:'Rahul Verma',type:'Casual',from:'2026-12-24',to:'2026-12-26',days:3,status:'Pending',reason:'Family trip'},
  {id:2,employee:'Sneha Patel',type:'Sick',from:'2026-12-20',to:'2026-12-20',days:1,status:'Approved',reason:'Fever'},
  {id:3,employee:'Arjun Mehta',type:'Earned',from:'2026-12-18',to:'2026-12-23',days:4,status:'Approved',reason:'Personal work'},
  {id:4,employee:'Kavya Singh',type:'Casual',from:'2026-12-29',to:'2026-12-30',days:2,status:'Pending',reason:'Year-end break'},
];
let attendance = [
  {id:1,employee:'Priya Sharma',date:'2026-12-21',in:'09:12',out:'—',status:'Present',hours:'—'},
  {id:2,employee:'Rahul Verma',date:'2026-12-21',in:'09:32',out:'—',status:'Present',hours:'—'},
  {id:3,employee:'Sneha Patel',date:'2026-12-21',in:'09:45',out:'—',status:'Late',hours:'—'},
  {id:4,employee:'Kavya Singh',date:'2026-12-21',in:'09:05',out:'—',status:'Present',hours:'—'},
  {id:5,employee:'Arjun Mehta',date:'2026-12-21',in:'—',out:'—',status:'On Leave',hours:'0h'},
  {id:6,employee:'Vikram Rao',date:'2026-12-21',in:'09:20',out:'—',status:'Present',hours:'—'},
];
let inventory = [
  {id:1,item:'MacBook Pro 14"',tag:'AST-1001',assignedTo:'Rahul Verma',status:'Assigned',condition:'Excellent'},
  {id:2,item:'Dell Monitor 27"',tag:'AST-1002',assignedTo:'—',status:'Available',condition:'Good'},
  {id:3,item:'Sony Headphones',tag:'AST-1003',assignedTo:'Sneha Patel',status:'Assigned',condition:'Excellent'},
  {id:4,item:'iPhone 15 (Test)',tag:'AST-1004',assignedTo:'Arjun Mehta',status:'Assigned',condition:'Good'},
  {id:5,item:'Ergonomic Chair',tag:'AST-1005',assignedTo:'—',status:'Available',condition:'New'},
  {id:6,item:'ThinkPad X1',tag:'AST-1006',assignedTo:'—',status:'Maintenance',condition:'Repair'},
];
let expenses = [
  {id:1,employee:'Rahul Verma',category:'Travel',amount:2450,date:'2026-12-18',status:'Pending',note:'Client visit cab + meals'},
  {id:2,employee:'Kavya Singh',category:'Client Meeting',amount:5800,date:'2026-12-17',status:'Approved',note:'Lunch with client'},
  {id:3,employee:'Sneha Patel',category:'Software',amount:1299,date:'2026-12-15',status:'Reimbursed',note:'Design tool subscription'},
  {id:4,employee:'Vikram Rao',category:'Office Supplies',amount:860,date:'2026-12-19',status:'Pending',note:'Stationery'},
];
let tickets = [
  {id:1,title:'VPN not connecting',raisedBy:'Rahul Verma',priority:'High',status:'Open',category:'IT Support'},
  {id:2,title:'Payslip for November missing',raisedBy:'Sneha Patel',priority:'Medium',status:'In Progress',category:'Payroll'},
  {id:3,title:'New monitor request',raisedBy:'Ananya Iyer',priority:'Low',status:'Open',category:'Assets'},
  {id:4,title:'Leave balance mismatch',raisedBy:'Arjun Mehta',priority:'Medium',status:'Resolved',category:'HR'},
];
const payroll = users.slice(1,7).map((u,i)=>({employee:u.name,dept:u.dept,gross:65000+i*9000,deductions:4200+i*350,net:65000+i*9000-(4200+i*350),status:i<4?'Processed':'Pending',month:'Dec 2026'}));
const recruitment = [
  {stage:'Applied',candidates:[{name:'Candidate A',role:'Frontend Developer'},{name:'Candidate B',role:'QA Engineer'}]},
  {stage:'Screening',candidates:[{name:'Candidate C',role:'Backend Developer'}]},
  {stage:'Interview',candidates:[{name:'Candidate D',role:'Product Designer'},{name:'Candidate E',role:'Frontend Developer'}]},
  {stage:'Offer',candidates:[{name:'Candidate F',role:'DevOps Engineer'}]},
];
const performance = [
  {employee:'Rahul Verma',goal:'Ship dashboard v2',progress:82,rating:'Exceeds'},
  {employee:'Sneha Patel',goal:'Design system rollout',progress:91,rating:'Outstanding'},
  {employee:'Arjun Mehta',goal:'Automation coverage 80%',progress:64,rating:'Meets'},
  {employee:'Kavya Singh',goal:'Q4 sales target',progress:76,rating:'Exceeds'},
];
const announcements = [
  {title:'Year-end holiday calendar published',date:'2026-12-20',tag:'HR'},
  {title:'New health insurance partner from Jan 2027',date:'2026-12-18',tag:'Benefits'},
  {title:'Office closed on 25 Dec — Merry Christmas',date:'2026-12-16',tag:'Notice'},
];
const documents = [
  {name:'Employee Handbook 2026',type:'Policy',updated:'2026-11-01'},
  {name:'Leave Policy',type:'Policy',updated:'2026-10-15'},
  {name:'Code of Conduct',type:'Compliance',updated:'2026-09-01'},
  {name:'Offer Letter Template',type:'Template',updated:'2026-12-01'},
  {name:'POSH Policy',type:'Compliance',updated:'2026-08-20'},
];
const onboarding = [
  {name:'Ananya Iyer',role:'Content Strategist',progress:70,pending:'ID card, Laptop setup'},
  {name:'New Joiner (Jan)',role:'Software Engineer',progress:25,pending:'Documents, Bank details'},
];

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function sign(u){const h=b64({alg:'HS256',typ:'JWT'}),p=b64({sub:u.id,role:u.role,name:u.name,dept:u.dept,title:u.title,exp:Date.now()+3600000});const s=crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url');return h+'.'+p+'.'+s}
function auth(req){try{const t=(req.headers.authorization||'').replace('Bearer ','');const[h,p,s]=t.split('.');if(crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url')!==s)return null;const d=JSON.parse(Buffer.from(p,'base64url'));return d.exp>Date.now()?d:null}catch{return null}}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(d?JSON.parse(d):{})}catch{r({})}})})}

const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,'http://x');const routed=url.searchParams.get('path');const pathname=routed?'/api/'+routed:url.pathname;
  if (pathname === '/') { res.writeHead(200,{'Content-Type':'text/html'}); return res.end(fs.readFileSync(path.join(__dirname,'index.html'))); }
  if (pathname === '/api/login' && req.method === 'POST') {
    const b = await body(req);
    const u = users.find(x => x.email === b.email && x.password === b.password);
    return u ? send(res,200,{token:sign(u),user:{name:u.name,role:u.role}}) : send(res,401,{error:'Invalid demo credentials'});
  }
  const me = auth(req); if (!me) return send(res,401,{error:'Login required'});
  if (pathname === '/api/dashboard') return send(res,200,{
    me, employees: users.map(({password,...u})=>u), leaves, attendance, inventory, expenses, tickets,
    payroll, recruitment, performance, announcements, documents, onboarding,
    stats:{employees:users.length,pendingLeaves:leaves.filter(l=>l.status==='Pending').length,
      presentToday:attendance.filter(a=>a.status==='Present'||a.status==='Late').length,
      assets:inventory.length, openTickets:tickets.filter(t=>t.status!=='Resolved').length,
      pendingExpenses:expenses.filter(e=>e.status==='Pending').length,
      payrollTotal:payroll.reduce((s,p)=>s+p.net,0)}
  });
  if (pathname === '/api/leaves' && req.method === 'POST') {
    const b = await body(req);
    const l = {id:Date.now(),employee:me.name,type:b.type||'Casual',from:b.from,to:b.to,days:b.days||1,status:'Pending',reason:b.reason||'—'};
    leaves.unshift(l); return send(res,201,l);
  }
  if (pathname.startsWith('/api/leaves/') && req.method === 'PATCH') {
    if (!['admin','manager'].includes(me.role)) return send(res,403,{error:'RBAC: only admin/manager can approve leave'});
    const id = +pathname.split('/')[3], b = await body(req);
    const l = leaves.find(x=>x.id===id); if (l) l.status = b.status;
    return send(res,200,l);
  }
  if (pathname.startsWith('/api/expenses/') && req.method === 'PATCH') {
    if (!['admin','manager'].includes(me.role)) return send(res,403,{error:'RBAC: only admin/manager can approve expenses'});
    const id = +pathname.split('/')[3], b = await body(req);
    const e = expenses.find(x=>x.id===id); if (e) e.status = b.status;
    return send(res,200,e);
  }
  if (pathname.startsWith('/api/tickets/') && req.method === 'PATCH') {
    const id = +pathname.split('/')[3], b = await body(req);
    const t = tickets.find(x=>x.id===id); if (t) t.status = b.status;
    return send(res,200,t);
  }
  if (pathname === '/api/attendance/clock' && req.method === 'POST') {
    const now = new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false});
    let a = attendance.find(x=>x.employee===me.name && x.out==='—' && x.in!=='—');
    if (a) { a.out = now; } else { a = {id:Date.now(),employee:me.name,date:new Date().toISOString().slice(0,10),in:now,out:'—',status:'Present',hours:'—'}; attendance.unshift(a); }
    return send(res,200,a);
  }
  if (pathname === '/api/inventory' && req.method === 'POST') {
    if (me.role !== 'admin') return send(res,403,{error:'RBAC: only admin can add assets'});
    const b = await body(req);
    const i = {id:Date.now(),item:b.item,tag:'AST-'+Math.floor(1000+Math.random()*9000),assignedTo:b.assignedTo||'—',status:b.assignedTo?'Assigned':'Available',condition:'New'};
    inventory.unshift(i); return send(res,201,i);
  }
  send(res,404,{error:'Not found'});
});
if (require.main === module) server.listen(PORT, () => console.log('HRMS Project demo http://localhost:' + PORT));
module.exports = server;
