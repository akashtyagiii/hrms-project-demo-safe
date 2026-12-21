const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||4173,SECRET='demo-only-secret-change-me';
const users=[
{id:1,name:'Demo Admin',email:'demo@example.com',password:'demo1234',role:'admin',dept:'HR'},
{id:2,name:'Priya Sharma',email:'priya@example.com',password:'demo1234',role:'manager',dept:'Engineering'},
{id:3,name:'Rahul Verma',email:'rahul@example.com',password:'demo1234',role:'employee',dept:'Engineering'},
{id:4,name:'Sneha Patel',email:'sneha@example.com',password:'demo1234',role:'employee',dept:'Design'}];
let leaves=[{id:1,employee:'Rahul Verma',type:'Casual',from:'2026-12-24',to:'2026-12-26',status:'Pending'},{id:2,employee:'Sneha Patel',type:'Sick',from:'2026-12-20',to:'2026-12-20',status:'Approved'}];
let attendance=[{id:1,employee:'Rahul Verma',date:'2026-12-21',in:'09:32',out:'—',status:'Present'},{id:2,employee:'Sneha Patel',date:'2026-12-21',in:'09:45',out:'—',status:'Present'}];
let inventory=[{id:1,item:'Laptop (Demo)',assignedTo:'Rahul Verma',status:'Assigned'},{id:2,item:'Monitor (Demo)',assignedTo:'—',status:'Available'},{id:3,item:'Headphones (Demo)',assignedTo:'Sneha Patel',status:'Assigned'}];
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
function sign(u){const h=b64({alg:'HS256',typ:'JWT'}),p=b64({sub:u.id,role:u.role,name:u.name,exp:Date.now()+3600000});const s=crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url');return h+'.'+p+'.'+s}
function auth(req){try{const t=(req.headers.authorization||'').replace('Bearer ','');const[h,p,s]=t.split('.');if(crypto.createHmac('sha256',SECRET).update(h+'.'+p).digest('base64url')!==s)return null;const d=JSON.parse(Buffer.from(p,'base64url'));return d.exp>Date.now()?d:null}catch{return null}}
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>r(d?JSON.parse(d):{}))})}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x');
 const routed=url.searchParams.get('path');
 const pathname=routed?'/api/'+routed:url.pathname;
 if(pathname==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(fs.readFileSync(path.join(__dirname,'index.html')))}
 if(pathname==='/api/login'&&req.method==='POST'){const b=await body(req);const u=users.find(x=>x.email===b.email&&x.password===b.password);return u?send(res,200,{token:sign(u),user:{name:u.name,role:u.role}}):send(res,401,{error:'Invalid demo credentials'})}
 const me=auth(req);if(!me)return send(res,401,{error:'Login required'});
 if(pathname==='/api/dashboard')return send(res,200,{me,employees:users.map(({password,...u})=>u),leaves,attendance,inventory,stats:{employees:users.length,pendingLeaves:leaves.filter(l=>l.status==='Pending').length,presentToday:attendance.filter(a=>a.status==='Present').length,assets:inventory.length}});
 if(pathname==='/api/leaves'&&req.method==='POST'){const b=await body(req);const l={id:Date.now(),employee:me.name,type:b.type||'Casual',from:b.from,to:b.to,status:'Pending'};leaves.unshift(l);return send(res,201,l)}
 if(pathname.startsWith('/api/leaves/')&&req.method==='PATCH'){if(!['admin','manager'].includes(me.role))return send(res,403,{error:'RBAC: only admin/manager can approve'});const b=await body(req);const l=leaves.find(x=>x.id==pathname.split('/')[3]);if(l)l.status=b.status;return send(res,200,l)}
 if(pathname==='/api/attendance/clock'&&req.method==='POST'){const now=new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false});let a=attendance.find(x=>x.employee===me.name);if(!a){a={id:Date.now(),employee:me.name,date:'2026-12-21',in:now,out:'—',status:'Present'};attendance.unshift(a)}else if(a.out==='—')a.out=now;return send(res,200,a)}
 if(pathname==='/api/inventory'&&req.method==='POST'){if(me.role!=='admin')return send(res,403,{error:'RBAC: only admin can add assets'});const b=await body(req);const i={id:Date.now(),item:b.item,assignedTo:b.assignedTo||'—',status:b.assignedTo?'Assigned':'Available'};inventory.unshift(i);return send(res,201,i)}
 send(res,404,{error:'Not found'});
});
if(require.main===module)server.listen(PORT,()=>console.log('HRMS Project demo http://localhost:'+PORT));
module.exports=server;
