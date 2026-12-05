require("dotenv").config();
const express=require("express"), session=require("express-session"), fs=require("fs"), path=require("path");
const app=express(), DB=path.join(__dirname,"payments.json");
app.use(express.json());
app.get("/",(req,res)=>res.sendFile(path.join(__dirname,"index.html")));
app.get("/admin.html",(req,res)=>res.sendFile(path.join(__dirname,"admin.html")));
app.get("/business-qr.jpg",(req,res)=>res.sendFile(path.join(__dirname,"business-qr.jpg")));
app.use(express.static(path.join(__dirname,"public")));
app.get("/",(req,res)=>{
  res.sendFile(path.join(__dirname,"index.html"));
});

app.get("/admin.html",(req,res)=>{
  res.sendFile(path.join(__dirname,"admin.html"));
});

app.get("/business-qr.jpg",(req,res)=>{
  res.sendFile(path.join(__dirname,"business-qr.jpg"));
});
app.use(session({secret:process.env.SESSION_SECRET||"change-this-secret",resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",maxAge:7*86400000}}));
function read(){try{return JSON.parse(fs.readFileSync(DB,"utf8"))}catch{return []}}
function write(x){fs.writeFileSync(DB,JSON.stringify(x,null,2))}
function admin(req,res,next){if(!req.session.isAdmin)return res.status(401).json({error:"Please log in as admin."});next()}

app.post("/api/submit-utr",(req,res)=>{
 const {utr}=req.body||{};
 if(!/^[A-Za-z0-9-]{8,30}$/.test(String(utr||"").trim())) return res.status(400).json({error:"Enter a valid UTR / transaction reference (8–30 letters or numbers)."});
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const rows=read(); rows.push({id,utr:String(utr).trim(),status:"pending",createdAt:new Date().toISOString()}); write(rows);
 req.session.submissionId=id;
 res.json({success:true,message:"Payment submitted for manual verification. Full content unlocks only after Sangam Traders confirms the credit."});
});
app.get("/api/content",(req,res)=>{
 const row=read().find(x=>x.id===req.session.submissionId);
 if(!row||row.status!=="approved") return res.status(402).json({locked:true});
 res.json({unlocked:true});
});

app.post("/api/admin/login",(req,res)=>{
 const {password}=req.body||{};
 if(!process.env.ADMIN_PASSWORD || password!==process.env.ADMIN_PASSWORD) return res.status(401).json({error:"Incorrect admin password."});
 req.session.isAdmin=true; res.json({success:true});
});
app.post("/api/admin/logout",(req,res)=>{req.session.isAdmin=false;res.json({success:true})});
app.get("/api/admin/status",(req,res)=>res.json({loggedIn:!!req.session.isAdmin}));
app.get("/api/admin/payments",admin,(req,res)=>{
 const rows=read().slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 res.json({payments:rows,summary:{total:rows.length,pending:rows.filter(x=>x.status==="pending").length,approved:rows.filter(x=>x.status==="approved").length,rejected:rows.filter(x=>x.status==="rejected").length,approvedAmount:rows.filter(x=>x.status==="approved").length*5}});
});
app.post("/api/admin/approve/:id",admin,(req,res)=>{
 const rows=read(), row=rows.find(x=>x.id===req.params.id);
 if(!row)return res.status(404).json({error:"Submission not found"});
 row.status="approved"; row.approvedAt=new Date().toISOString(); write(rows); res.json({success:true});
});
app.post("/api/admin/reject/:id",admin,(req,res)=>{
 const rows=read(), row=rows.find(x=>x.id===req.params.id);
 if(!row)return res.status(404).json({error:"Submission not found"});
 row.status="rejected"; row.rejectedAt=new Date().toISOString(); write(rows); res.json({success:true});
});
app.listen(process.env.PORT||3000,()=>console.log("Sangam Traders QR unlock running"));
