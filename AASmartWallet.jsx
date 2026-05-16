import { useState, useEffect, useCallback } from "react";

const COLORS = {
  navy: "#0F172A", emerald: "#10B981", emeraldDark: "#059669",
  emeraldLight: "#D1FAE5", white: "#FFFFFF", gray: "#F1F5F9",
  grayMid: "#94A3B8", grayDark: "#475569", red: "#EF4444",
  redLight: "#FEE2E2", amber: "#F59E0B", amberLight: "#FEF3C7",
  blue: "#3B82F6", blueLight: "#EFF6FF", purple: "#8B5CF6",
};

const EXPENSE_CATS = ["Makan","Jajan","Nongkrong","Transportasi","Kos","Pulsa/Internet","Belanja","Hiburan","Lainnya"];
const INCOME_CATS = ["Gaji","Uang Orang Tua","Bonus","Freelance"];

const CAT_ICONS = {
  Makan:"🍽️", Jajan:"🧋", Nongkrong:"☕", Transportasi:"🚗", Kos:"🏠",
  "Pulsa/Internet":"📱", Belanja:"🛍️", Hiburan:"🎮", Lainnya:"📦",
  Gaji:"💼", "Uang Orang Tua":"❤️", Bonus:"🎁", Freelance:"💻"
};

function fmt(n) { return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",minimumFractionDigits:0}).format(n); }
function fmtShort(n) {
  if(Math.abs(n)>=1e9) return "Rp"+(n/1e9).toFixed(1)+"M";
  if(Math.abs(n)>=1e6) return "Rp"+(n/1e6).toFixed(1)+"Jt";
  return fmt(n);
}

const INITIAL_TRX = [
  {id:1,date:"2025-05-01",type:"income",category:"Uang Orang Tua",amount:1500000,note:"Transfer bulan Mei"},
  {id:2,date:"2025-05-02",type:"expense",category:"Kos",amount:800000,note:"Bayar kos"},
  {id:3,date:"2025-05-03",type:"expense",category:"Makan",amount:45000,note:"Sarapan + makan siang"},
  {id:4,date:"2025-05-04",type:"expense",category:"Nongkrong",amount:85000,note:"Kopi sama temen"},
  {id:5,date:"2025-05-05",type:"income",category:"Freelance",amount:350000,note:"Desain logo"},
  {id:6,date:"2025-05-06",type:"expense",category:"Transportasi",amount:25000,note:"Ojek online"},
  {id:7,date:"2025-05-07",type:"expense",category:"Belanja",amount:120000,note:"Kebutuhan mandi"},
  {id:8,date:"2025-05-08",type:"expense",category:"Jajan",amount:55000,note:"Boba + snack"},
  {id:9,date:"2025-05-09",type:"expense",category:"Hiburan",amount:150000,note:"Nonton bioskop"},
  {id:10,date:"2025-05-10",type:"expense",category:"Pulsa/Internet",amount:75000,note:"Paket data"},
];

const INITIAL_BUDGETS = {Makan:500000,Jajan:200000,Nongkrong:200000,Transportasi:150000,Kos:800000,"Pulsa/Internet":100000,Belanja:300000,Hiburan:200000,Lainnya:100000};

const INITIAL_SAVINGS = [
  {id:1,name:"Laptop Baru",target:8000000,current:2000000,deadline:"2025-12-31"},
  {id:2,name:"Dana Darurat",target:5000000,current:1500000,deadline:"2025-09-30"},
];

// Mini bar chart component
function BarChart({data, max}) {
  return (
    <div style={{display:"flex",alignItems:"flex-end",gap:6,height:80}}>
      {data.map((d,i)=>(
        <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
          <div style={{width:"100%",background:COLORS.emeraldLight,borderRadius:4,height:64,display:"flex",alignItems:"flex-end"}}>
            <div style={{width:"100%",background:COLORS.emerald,borderRadius:4,height:`${Math.min(100,(d.value/max)*100)}%`,transition:"height 0.6s ease"}}/>
          </div>
          <span style={{fontSize:9,color:COLORS.grayMid}}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// Donut chart
function DonutChart({slices}) {
  const total = slices.reduce((a,s)=>a+s.value,0);
  let cum = 0;
  const r=60, cx=70, cy=70, stroke=22;
  const paths = slices.map((s,i)=>{
    const pct = s.value/total;
    const start = cum; cum+=pct;
    const a1=start*2*Math.PI-Math.PI/2, a2=(start+pct)*2*Math.PI-Math.PI/2;
    const x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
    const x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);
    const large=pct>0.5?1:0;
    return <path key={i} d={`M${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2}`}
      stroke={s.color} strokeWidth={stroke} fill="none" strokeLinecap="butt"/>;
  });
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.gray} strokeWidth={stroke}/>
      {paths}
      <text x={cx} y={cy-6} textAnchor="middle" fontSize={10} fill={COLORS.grayDark}>Total</text>
      <text x={cx} y={cy+8} textAnchor="middle" fontSize={11} fontWeight="600" fill={COLORS.navy}>{fmtShort(total)}</text>
    </svg>
  );
}

const DONUT_COLORS = ["#10B981","#3B82F6","#F59E0B","#EF4444","#8B5CF6","#EC4899","#14B8A6","#F97316","#6366F1"];

// ——— PAGES ———

function LoginPage({onLogin}) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({name:"",email:"",password:"",confirm:""});
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if(isRegister && !form.name.trim()) e.name="Nama wajib diisi";
    if(!/^[^@]+@[^@]+\.[^@]+$/.test(form.email)) e.email="Email tidak valid";
    if(form.password.length<8) e.password="Password minimal 8 karakter";
    if(isRegister && form.password!==form.confirm) e.confirm="Password tidak sama";
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const submit = ()=>{ if(validate()) onLogin({name:form.name||"Kost Student",email:form.email}); };

  return (
    <div style={{display:"flex",minHeight:"100vh",fontFamily:"'Poppins',sans-serif",background:COLORS.navy}}>
      {/* Left panel */}
      <div style={{flex:"0 0 42%",background:`linear-gradient(135deg,${COLORS.navy} 0%,#1E3A5F 50%,#064E3B 100%)`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"3rem",color:COLORS.white,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-60,right:-60,width:200,height:200,borderRadius:"50%",background:"rgba(16,185,129,0.08)"}}/>
        <div style={{position:"absolute",bottom:-40,left:-40,width:150,height:150,borderRadius:"50%",background:"rgba(59,130,246,0.08)"}}/>
        <div style={{fontSize:64,marginBottom:"1rem"}}>💼</div>
        <h1 style={{fontSize:32,fontWeight:700,margin:"0 0 0.5rem",letterSpacing:-1}}>AASmartWallet</h1>
        <p style={{fontSize:14,opacity:0.7,textAlign:"center",lineHeight:1.6,maxWidth:280}}>Smart Financial Assistant for Kost Students. Kelola keuanganmu dengan cerdas dan bebas boncos!</p>
        <div style={{marginTop:"2.5rem",display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,width:"100%",maxWidth:280}}>
          {[["💰","Catat Transaksi"],["📊","Lihat Grafik"],["🤖","AI Advisor"],["🎯","Target Tabungan"]].map(([icon,label])=>(
            <div key={label} style={{background:"rgba(255,255,255,0.06)",borderRadius:12,padding:"0.75rem",textAlign:"center",border:"1px solid rgba(255,255,255,0.1)"}}>
              <div style={{fontSize:22}}>{icon}</div>
              <div style={{fontSize:11,marginTop:4,opacity:0.8}}>{label}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Right panel */}
      <div style={{flex:1,background:COLORS.white,display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}>
        <div style={{width:"100%",maxWidth:380}}>
          <h2 style={{fontSize:26,fontWeight:700,color:COLORS.navy,marginBottom:6}}>{isRegister?"Daftar Akun":"Selamat Datang!"}</h2>
          <p style={{fontSize:13,color:COLORS.grayMid,marginBottom:"1.5rem"}}>{isRegister?"Buat akun untuk mulai kelola keuanganmu":"Masuk dan pantau keuanganmu hari ini"}</p>
          
          {isRegister && <Field label="Nama Lengkap" value={form.name} error={errors.name} onChange={v=>setForm({...form,name:v})} placeholder="Nama lengkap kamu"/>}
          <Field label="Email" value={form.email} error={errors.email} onChange={v=>setForm({...form,email:v})} placeholder="email@domain.com" type="email"/>
          <div style={{position:"relative"}}>
            <Field label="Password" value={form.password} error={errors.password} onChange={v=>setForm({...form,password:v})} placeholder="Min. 8 karakter" type={showPass?"text":"password"}/>
            <button onClick={()=>setShowPass(!showPass)} style={{position:"absolute",right:12,top:32,background:"none",border:"none",cursor:"pointer",fontSize:16,color:COLORS.grayMid}}>{showPass?"🙈":"👁️"}</button>
          </div>
          {isRegister && <Field label="Konfirmasi Password" value={form.confirm} error={errors.confirm} onChange={v=>setForm({...form,confirm:v})} placeholder="Ulangi password" type={showPass?"text":"password"}/>}
          
          <button onClick={submit} style={{width:"100%",padding:"0.85rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:10,fontSize:15,fontWeight:600,cursor:"pointer",marginTop:"0.5rem",fontFamily:"inherit",transition:"transform 0.1s"}}
            onMouseEnter={e=>e.target.style.background=COLORS.emeraldDark} onMouseLeave={e=>e.target.style.background=COLORS.emerald}>
            {isRegister?"Daftar Sekarang":"Masuk"}
          </button>
          
          <div style={{textAlign:"center",margin:"1rem 0",color:COLORS.grayMid,fontSize:13}}>atau</div>
          <button style={{width:"100%",padding:"0.75rem",background:COLORS.white,color:COLORS.navy,border:`1.5px solid ${COLORS.gray}`,borderRadius:10,fontSize:14,fontWeight:500,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <span>🇬</span> Masuk dengan Google
          </button>
          <p style={{textAlign:"center",fontSize:13,marginTop:"1.25rem",color:COLORS.grayDark}}>
            {isRegister?"Sudah punya akun? ":"Belum punya akun? "}
            <span onClick={()=>setIsRegister(!isRegister)} style={{color:COLORS.emerald,fontWeight:600,cursor:"pointer"}}>{isRegister?"Masuk":"Daftar gratis"}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({label,value,onChange,error,placeholder,type="text"}) {
  return (
    <div style={{marginBottom:"0.9rem"}}>
      <label style={{fontSize:13,fontWeight:500,color:COLORS.navy,display:"block",marginBottom:6}}>{label}</label>
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{width:"100%",padding:"0.7rem 0.85rem",border:`1.5px solid ${error?COLORS.red:COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box",color:COLORS.navy}}/>
      {error && <p style={{fontSize:11,color:COLORS.red,margin:"4px 0 0"}}>{error}</p>}
    </div>
  );
}

function Dashboard({transactions, budgets, savings}) {
  const totalIncome = transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const totalExpense = transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const balance = totalIncome - totalExpense;
  const savingPct = totalIncome>0 ? Math.round((balance/totalIncome)*100) : 0;

  // Category breakdown
  const catTotals = {};
  transactions.filter(t=>t.type==="expense").forEach(t=>{catTotals[t.category]=(catTotals[t.category]||0)+t.amount;});
  const topCats = Object.entries(catTotals).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // Weekly bar
  const days = ["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
  const weekData = days.map((d,i)=>({label:d,value:Math.round((i+1)*30000+Math.random()*50000)}));
  const maxBar = Math.max(...weekData.map(d=>d.value));

  const donutSlices = topCats.map((c,i)=>({value:c[1],color:DONUT_COLORS[i]}));

  const recentTrx = [...transactions].sort((a,b)=>b.id-a.id).slice(0,5);

  // Budget alerts
  const alerts = Object.entries(budgets).filter(([cat,limit])=>{
    const spent = catTotals[cat]||0;
    return spent > limit * 0.8;
  });

  return (
    <div>
      <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,marginBottom:"1.25rem"}}>Dashboard Keuangan 📊</h2>
      
      {alerts.length>0 && (
        <div style={{background:COLORS.amberLight,border:`1px solid ${COLORS.amber}`,borderRadius:10,padding:"0.75rem 1rem",marginBottom:"1rem"}}>
          <p style={{fontSize:12,fontWeight:600,color:"#92400E",margin:"0 0 4px"}}>⚠️ Peringatan Budget</p>
          {alerts.map(([cat,limit])=>{
            const spent=catTotals[cat]||0;
            return <p key={cat} style={{fontSize:12,color:"#78350F",margin:0}}>{CAT_ICONS[cat]} {cat}: {fmtShort(spent)} dari {fmtShort(limit)} ({Math.round(spent/limit*100)}%)</p>;
          })}
        </div>
      )}

      {/* Summary cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:"1.25rem"}}>
        {[
          {label:"Total Pemasukan",value:totalIncome,icon:"💚",color:COLORS.emerald,bg:COLORS.emeraldLight},
          {label:"Total Pengeluaran",value:totalExpense,icon:"🔴",color:COLORS.red,bg:COLORS.redLight},
          {label:"Sisa Saldo",value:balance,icon:"💰",color:COLORS.blue,bg:COLORS.blueLight},
          {label:"% Tabungan",value:savingPct+"%",icon:"🎯",color:COLORS.purple,bg:"#EDE9FE"},
        ].map(c=>(
          <div key={c.label} style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`,boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <div style={{width:36,height:36,borderRadius:8,background:c.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{c.icon}</div>
              <span style={{fontSize:11,color:COLORS.grayMid,lineHeight:1.3}}>{c.label}</span>
            </div>
            <p style={{fontSize:18,fontWeight:700,color:c.color,margin:0}}>{typeof c.value==="number"?fmtShort(c.value):c.value}</p>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:12,marginBottom:"1.25rem"}}>
        {/* Weekly bar */}
        <div style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`}}>
          <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:"0 0 0.75rem"}}>Pengeluaran Minggu Ini</p>
          <BarChart data={weekData} max={maxBar}/>
        </div>
        {/* Donut */}
        <div style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`}}>
          <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:"0 0 0.5rem"}}>Top Kategori</p>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <DonutChart slices={donutSlices}/>
            <div>
              {topCats.map((c,i)=>(
                <div key={c[0]} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:DONUT_COLORS[i]}}/>
                  <span style={{fontSize:11,color:COLORS.grayDark}}>{c[0]}</span>
                  <span style={{fontSize:11,fontWeight:600,color:COLORS.navy,marginLeft:"auto"}}>{fmtShort(c[1])}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Savings progress */}
      <div style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`,marginBottom:"1.25rem"}}>
        <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:"0 0 0.75rem"}}>🐷 Progress Target Tabungan</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
          {savings.map(s=>{
            const pct=Math.round((s.current/s.target)*100);
            return (
              <div key={s.id} style={{background:COLORS.gray,borderRadius:8,padding:"0.75rem"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                  <span style={{fontSize:12,fontWeight:600,color:COLORS.navy}}>{s.name}</span>
                  <span style={{fontSize:11,color:COLORS.emerald,fontWeight:600}}>{pct}%</span>
                </div>
                <div style={{background:"#E2E8F0",borderRadius:99,height:6,marginBottom:4}}>
                  <div style={{width:`${pct}%`,height:"100%",background:COLORS.emerald,borderRadius:99,transition:"width 0.6s ease"}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between"}}>
                  <span style={{fontSize:10,color:COLORS.grayMid}}>{fmtShort(s.current)}</span>
                  <span style={{fontSize:10,color:COLORS.grayMid}}>{fmtShort(s.target)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent transactions */}
      <div style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`}}>
        <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:"0 0 0.75rem"}}>Transaksi Terbaru</p>
        {recentTrx.map(t=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0",borderBottom:`1px solid ${COLORS.gray}`}}>
            <div style={{width:36,height:36,borderRadius:8,background:t.type==="income"?COLORS.emeraldLight:COLORS.redLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>{CAT_ICONS[t.category]}</div>
            <div style={{flex:1}}>
              <p style={{fontSize:12,fontWeight:500,color:COLORS.navy,margin:0}}>{t.category}</p>
              <p style={{fontSize:10,color:COLORS.grayMid,margin:0}}>{t.date}</p>
            </div>
            <span style={{fontSize:13,fontWeight:600,color:t.type==="income"?COLORS.emerald:COLORS.red}}>{t.type==="income"?"+":"-"}{fmtShort(t.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Transactions({transactions, setTransactions}) {
  const [form, setForm] = useState({date:new Date().toISOString().split("T")[0],type:"expense",category:"Makan",amount:"",note:""});
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [nextId, setNextId] = useState(100);

  const addTrx = () => {
    if(!form.amount||isNaN(form.amount)) return;
    setTransactions(prev=>[...prev,{...form,id:nextId,amount:parseInt(form.amount)}]);
    setNextId(p=>p+1);
    setForm({date:new Date().toISOString().split("T")[0],type:"expense",category:"Makan",amount:"",note:""});
    setShowForm(false);
  };

  const deleteTrx = (id) => setTransactions(prev=>prev.filter(t=>t.id!==id));

  const filtered = filter==="all"?transactions:transactions.filter(t=>t.type===filter);
  const sorted = [...filtered].sort((a,b)=>b.id-a.id);

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}>
        <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,margin:0}}>Transaksi 💸</h2>
        <button onClick={()=>setShowForm(!showForm)} style={{padding:"0.5rem 1rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
          {showForm?"✕ Tutup":"+ Tambah"}
        </button>
      </div>

      {showForm && (
        <div style={{background:COLORS.white,borderRadius:12,padding:"1.25rem",border:`1px solid ${COLORS.gray}`,marginBottom:"1rem",boxShadow:"0 4px 12px rgba(0,0,0,0.06)"}}>
          <p style={{fontSize:14,fontWeight:600,color:COLORS.navy,margin:"0 0 1rem"}}>Tambah Transaksi Baru</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div>
              <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>Tanggal</label>
              <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}/>
            </div>
            <div>
              <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>Jenis</label>
              <select value={form.type} onChange={e=>setForm({...form,type:e.target.value,category:e.target.value==="income"?"Gaji":"Makan"})} style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}>
                <option value="expense">Pengeluaran</option>
                <option value="income">Pemasukan</option>
              </select>
            </div>
            <div>
              <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>Kategori</label>
              <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}>
                {(form.type==="expense"?EXPENSE_CATS:INCOME_CATS).map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>Nominal (Rp)</label>
              <input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="50000" style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}/>
            </div>
          </div>
          <div style={{marginTop:12}}>
            <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>Catatan (opsional)</label>
            <input type="text" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Keterangan transaksi..." style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}/>
          </div>
          <button onClick={addTrx} style={{marginTop:12,padding:"0.65rem 1.5rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Simpan Transaksi</button>
        </div>
      )}

      {/* Filter */}
      <div style={{display:"flex",gap:8,marginBottom:"1rem"}}>
        {["all","income","expense"].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{padding:"0.4rem 0.9rem",background:filter===f?COLORS.navy:COLORS.white,color:filter===f?COLORS.white:COLORS.grayDark,border:`1px solid ${filter===f?COLORS.navy:COLORS.gray}`,borderRadius:99,fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:filter===f?600:400}}>
            {f==="all"?"Semua":f==="income"?"Pemasukan":"Pengeluaran"}
          </button>
        ))}
      </div>

      <div style={{background:COLORS.white,borderRadius:12,border:`1px solid ${COLORS.gray}`,overflow:"hidden"}}>
        {sorted.map((t,i)=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"0.75rem 1rem",borderBottom:i<sorted.length-1?`1px solid ${COLORS.gray}`:"none"}}>
            <div style={{width:40,height:40,borderRadius:10,background:t.type==="income"?COLORS.emeraldLight:COLORS.redLight,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{CAT_ICONS[t.category]}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:0}}>{t.category}</p>
                <span style={{fontSize:10,background:t.type==="income"?COLORS.emeraldLight:COLORS.redLight,color:t.type==="income"?COLORS.emeraldDark:COLORS.red,padding:"1px 6px",borderRadius:99}}>
                  {t.type==="income"?"Masuk":"Keluar"}
                </span>
              </div>
              <p style={{fontSize:11,color:COLORS.grayMid,margin:0}}>{t.note||"—"} • {t.date}</p>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <p style={{fontSize:14,fontWeight:700,color:t.type==="income"?COLORS.emerald:COLORS.red,margin:0}}>{t.type==="income"?"+":"-"}{fmtShort(t.amount)}</p>
              <button onClick={()=>deleteTrx(t.id)} style={{fontSize:10,color:COLORS.grayMid,background:"none",border:"none",cursor:"pointer",padding:0}}>hapus</button>
            </div>
          </div>
        ))}
        {sorted.length===0 && <div style={{padding:"2rem",textAlign:"center",color:COLORS.grayMid,fontSize:13}}>Belum ada transaksi</div>}
      </div>
    </div>
  );
}

function Budget({transactions, budgets, setBudgets}) {
  const catTotals = {};
  transactions.filter(t=>t.type==="expense").forEach(t=>{catTotals[t.category]=(catTotals[t.category]||0)+t.amount;});

  const [editing, setEditing] = useState(null);
  const [tempVal, setTempVal] = useState("");

  return (
    <div>
      <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,marginBottom:"0.5rem"}}>Budget Bulanan 🎯</h2>
      <p style={{fontSize:12,color:COLORS.grayMid,marginBottom:"1.25rem"}}>Klik nominal untuk mengubah limit budget per kategori</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:12}}>
        {EXPENSE_CATS.map(cat=>{
          const limit=budgets[cat]||0;
          const spent=catTotals[cat]||0;
          const pct=limit>0?Math.min(100,Math.round(spent/limit*100)):0;
          const over=spent>limit;
          const warn=pct>=80;
          const barColor=over?COLORS.red:warn?COLORS.amber:COLORS.emerald;
          return (
            <div key={cat} style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${over?COLORS.red:COLORS.gray}`,boxShadow:"0 1px 4px rgba(0,0,0,0.04)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:20}}>{CAT_ICONS[cat]}</span>
                  <span style={{fontSize:13,fontWeight:600,color:COLORS.navy}}>{cat}</span>
                </div>
                {over && <span style={{fontSize:10,background:COLORS.redLight,color:COLORS.red,padding:"2px 8px",borderRadius:99,fontWeight:600}}>MELEBIHI!</span>}
              </div>
              <div style={{background:"#E2E8F0",borderRadius:99,height:6,marginBottom:8}}>
                <div style={{width:`${pct}%`,height:"100%",background:barColor,borderRadius:99,transition:"width 0.6s"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontSize:11,color:COLORS.grayDark}}>{fmtShort(spent)} / {editing===cat?(
                  <input autoFocus value={tempVal} onChange={e=>setTempVal(e.target.value)}
                    onBlur={()=>{setBudgets(p=>({...p,[cat]:parseInt(tempVal)||limit}));setEditing(null);}}
                    onKeyDown={e=>{if(e.key==="Enter"){setBudgets(p=>({...p,[cat]:parseInt(tempVal)||limit}));setEditing(null);}}}
                    style={{width:90,fontSize:11,border:`1px solid ${COLORS.emerald}`,borderRadius:4,padding:"1px 4px"}}/>
                ):(
                  <span style={{cursor:"pointer",color:COLORS.blue,textDecoration:"underline"}} onClick={()=>{setEditing(cat);setTempVal(String(limit));}}>{fmtShort(limit)}</span>
                )}</span>
                <span style={{fontSize:11,fontWeight:600,color:barColor}}>{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Savings({savings, setSavings}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({name:"",target:"",current:"",deadline:""});

  const add = () => {
    if(!form.name||!form.target) return;
    setSavings(p=>[...p,{id:Date.now(),name:form.name,target:parseInt(form.target),current:parseInt(form.current)||0,deadline:form.deadline}]);
    setForm({name:"",target:"",current:"",deadline:""});
    setShowForm(false);
  };
  const remove = id => setSavings(p=>p.filter(s=>s.id!==id));
  const addFunds = (id, amount) => setSavings(p=>p.map(s=>s.id===id?{...s,current:Math.min(s.target,s.current+amount)}:s));

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.25rem"}}>
        <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,margin:0}}>Target Tabungan 🐷</h2>
        <button onClick={()=>setShowForm(!showForm)} style={{padding:"0.5rem 1rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{showForm?"✕ Tutup":"+ Target Baru"}</button>
      </div>

      {showForm && (
        <div style={{background:COLORS.white,borderRadius:12,padding:"1.25rem",border:`1px solid ${COLORS.gray}`,marginBottom:"1rem"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[["Nama Target","name","text","Contoh: Laptop Baru"],["Target (Rp)","target","number","5000000"],["Sudah Terkumpul (Rp)","current","number","0"],["Deadline","deadline","date",""]].map(([label,key,type,ph])=>(
              <div key={key}>
                <label style={{fontSize:12,color:COLORS.grayDark,display:"block",marginBottom:4}}>{label}</label>
                <input type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={ph}
                  style={{width:"100%",padding:"0.6rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}}/>
              </div>
            ))}
          </div>
          <button onClick={add} style={{marginTop:12,padding:"0.65rem 1.5rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Simpan Target</button>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:12}}>
        {savings.map(s=>{
          const pct=Math.round((s.current/s.target)*100);
          const done=pct>=100;
          return (
            <div key={s.id} style={{background:COLORS.white,borderRadius:12,padding:"1.25rem",border:`1px solid ${done?COLORS.emerald:COLORS.gray}`,position:"relative"}}>
              {done && <div style={{position:"absolute",top:12,right:12,fontSize:20}}>🎉</div>}
              <p style={{fontSize:15,fontWeight:700,color:COLORS.navy,margin:"0 0 4px"}}>{s.name}</p>
              {s.deadline && <p style={{fontSize:11,color:COLORS.grayMid,margin:"0 0 12px"}}>Deadline: {s.deadline}</p>}
              <div style={{background:"#E2E8F0",borderRadius:99,height:10,marginBottom:8}}>
                <div style={{width:`${pct}%`,height:"100%",background:done?COLORS.emerald:COLORS.blue,borderRadius:99,transition:"width 0.6s"}}/>
              </div>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
                <span style={{fontSize:12,color:COLORS.grayDark}}>{fmtShort(s.current)}</span>
                <span style={{fontSize:12,fontWeight:700,color:done?COLORS.emerald:COLORS.blue}}>{pct}%</span>
                <span style={{fontSize:12,color:COLORS.grayDark}}>{fmtShort(s.target)}</span>
              </div>
              {!done && (
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {[10000,50000,100000].map(amt=>(
                    <button key={amt} onClick={()=>addFunds(s.id,amt)} style={{padding:"0.35rem 0.7rem",background:COLORS.emeraldLight,color:COLORS.emeraldDark,border:"none",borderRadius:6,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+{fmtShort(amt)}</button>
                  ))}
                </div>
              )}
              <button onClick={()=>remove(s.id)} style={{marginTop:8,fontSize:11,color:COLORS.grayMid,background:"none",border:"none",cursor:"pointer",padding:0,display:"block"}}>Hapus target</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AIAdvisor({transactions, budgets, savings}) {
  const [messages, setMessages] = useState([
    {role:"assistant",content:"Halo! Aku adalah AI Financial Advisor kamu 🤖💚\n\nAku bisa menganalisis kondisi keuanganmu, memberikan tips hemat, deteksi pemborosan, dan memberikan motivasi. Klik tombol di bawah atau tanyakan apa saja seputar keuanganmu!"}
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const buildContext = useCallback(() => {
    const totalIncome = transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
    const totalExpense = transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
    const balance = totalIncome - totalExpense;
    const catTotals = {};
    transactions.filter(t=>t.type==="expense").forEach(t=>{catTotals[t.category]=(catTotals[t.category]||0)+t.amount;});
    const topCat = Object.entries(catTotals).sort((a,b)=>b[1]-a[1])[0];
    const budgetWarnings = Object.entries(budgets).filter(([cat,limit])=>(catTotals[cat]||0)>limit).map(([cat])=>cat);
    const savingProgress = savings.map(s=>`${s.name}: ${Math.round(s.current/s.target*100)}%`).join(", ");
    return `Data keuangan pengguna:
- Total pemasukan bulan ini: Rp${totalIncome.toLocaleString("id-ID")}
- Total pengeluaran bulan ini: Rp${totalExpense.toLocaleString("id-ID")}
- Sisa saldo: Rp${balance.toLocaleString("id-ID")}
- Kategori pengeluaran terbesar: ${topCat?`${topCat[0]} (Rp${topCat[1].toLocaleString("id-ID")})`:"-"}
- Budget yang melebihi limit: ${budgetWarnings.length>0?budgetWarnings.join(", "):"tidak ada"}
- Progress target tabungan: ${savingProgress||"-"}
- Rincian pengeluaran per kategori: ${Object.entries(catTotals).map(([k,v])=>`${k}: Rp${v.toLocaleString("id-ID")}`).join(", ")}`;
  }, [transactions, budgets, savings]);

  const ask = async (question) => {
    const q = question || input.trim();
    if(!q) return;
    setInput("");
    setMessages(prev=>[...prev,{role:"user",content:q}]);
    setLoading(true);
    try {
      const ctx = buildContext();
      const resp = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:`Kamu adalah AI Financial Advisor untuk aplikasi AASmartWallet, asisten keuangan untuk anak kost Indonesia. Berikan analisis, saran, dan motivasi yang relevan, spesifik, dan praktis dalam Bahasa Indonesia yang ramah dan semangat. Gunakan emoji secukupnya. Fokus pada data keuangan yang diberikan. Jika pengguna boros, berikan peringatan dengan baik. Jika bagus, puji mereka. Berikan tips konkret yang bisa langsung diterapkan. ${ctx}`,
          messages:[...messages.filter(m=>m.role==="user"||m.role==="assistant").slice(-6),{role:"user",content:q}]
        })
      });
      const data = await resp.json();
      const reply = data.content?.map(c=>c.text||"").join("")||"Maaf, tidak bisa mendapat respons.";
      setMessages(prev=>[...prev,{role:"assistant",content:reply}]);
    } catch(e) {
      setMessages(prev=>[...prev,{role:"assistant",content:"Maaf, terjadi error saat menghubungi AI. Pastikan API key sudah terhubung dan coba lagi."}]);
    }
    setLoading(false);
  };

  const QUICK = ["Analisis kondisi keuanganku","Bagaimana pengeluaranku bulan ini?","Berikan tips hemat untuk anak kost","Apakah aku sudah mencapai target tabungan?"];

  return (
    <div>
      <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,marginBottom:"1rem"}}>AI Financial Advisor 🤖</h2>
      <div style={{background:COLORS.white,borderRadius:12,border:`1px solid ${COLORS.gray}`,overflow:"hidden"}}>
        {/* Chat area */}
        <div style={{height:380,overflowY:"auto",padding:"1rem",display:"flex",flexDirection:"column",gap:12}}>
          {messages.map((m,i)=>(
            <div key={i} style={{display:"flex",alignItems:"flex-start",gap:8,flexDirection:m.role==="user"?"row-reverse":"row"}}>
              <div style={{width:32,height:32,borderRadius:"50%",background:m.role==="user"?COLORS.blue:COLORS.emerald,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0,color:COLORS.white,fontWeight:700}}>
                {m.role==="user"?"U":"AI"}
              </div>
              <div style={{maxWidth:"75%",background:m.role==="user"?COLORS.navy:COLORS.gray,color:m.role==="user"?COLORS.white:COLORS.navy,borderRadius:m.role==="user"?"12px 4px 12px 12px":"4px 12px 12px 12px",padding:"0.65rem 0.9rem",fontSize:13,lineHeight:1.6,whiteSpace:"pre-wrap"}}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:32,height:32,borderRadius:"50%",background:COLORS.emerald,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:COLORS.white,fontWeight:700}}>AI</div>
              <div style={{background:COLORS.gray,borderRadius:"4px 12px 12px 12px",padding:"0.65rem 0.9rem",fontSize:13,color:COLORS.grayMid}}>Sedang menganalisis... ⏳</div>
            </div>
          )}
        </div>
        {/* Quick prompts */}
        <div style={{padding:"0.5rem 1rem",borderTop:`1px solid ${COLORS.gray}`,display:"flex",gap:6,flexWrap:"wrap"}}>
          {QUICK.map(q=>(
            <button key={q} onClick={()=>ask(q)} disabled={loading} style={{padding:"0.3rem 0.7rem",background:COLORS.emeraldLight,color:COLORS.emeraldDark,border:"none",borderRadius:99,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>✨ {q}</button>
          ))}
        </div>
        {/* Input */}
        <div style={{padding:"0.75rem 1rem",borderTop:`1px solid ${COLORS.gray}`,display:"flex",gap:8}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")ask();}} placeholder="Tanya seputar keuanganmu..." disabled={loading}
            style={{flex:1,padding:"0.6rem 0.9rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",outline:"none"}}/>
          <button onClick={()=>ask()} disabled={loading||!input.trim()} style={{padding:"0.6rem 1rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",opacity:loading||!input.trim()?0.5:1}}>Kirim</button>
        </div>
      </div>
    </div>
  );
}

function Report({transactions}) {
  const [period, setPeriod] = useState("monthly");
  const totalIncome = transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const totalExpense = transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const catTotals = {};
  transactions.filter(t=>t.type==="expense").forEach(t=>{catTotals[t.category]=(catTotals[t.category]||0)+t.amount;});
  const sorted = [...transactions].sort((a,b)=>b.id-a.id);
  return (
    <div>
      <h2 style={{fontSize:20,fontWeight:700,color:COLORS.navy,marginBottom:"1rem"}}>Laporan Keuangan 📈</h2>
      <div style={{display:"flex",gap:8,marginBottom:"1rem"}}>
        {["daily","weekly","monthly","yearly"].map(p=>(
          <button key={p} onClick={()=>setPeriod(p)} style={{padding:"0.4rem 0.8rem",background:period===p?COLORS.navy:COLORS.white,color:period===p?COLORS.white:COLORS.grayDark,border:`1px solid ${period===p?COLORS.navy:COLORS.gray}`,borderRadius:99,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>
            {{daily:"Harian",weekly:"Mingguan",monthly:"Bulanan",yearly:"Tahunan"}[p]}
          </button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:"1rem"}}>
        {[{label:"Pemasukan",val:totalIncome,color:COLORS.emerald,bg:COLORS.emeraldLight},{label:"Pengeluaran",val:totalExpense,color:COLORS.red,bg:COLORS.redLight},{label:"Net Balance",val:totalIncome-totalExpense,color:COLORS.blue,bg:COLORS.blueLight}].map(c=>(
          <div key={c.label} style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`,textAlign:"center"}}>
            <p style={{fontSize:11,color:COLORS.grayMid,margin:"0 0 4px"}}>{c.label}</p>
            <p style={{fontSize:18,fontWeight:700,color:c.color,margin:0}}>{fmtShort(c.val)}</p>
          </div>
        ))}
      </div>
      <div style={{background:COLORS.white,borderRadius:12,padding:"1rem",border:`1px solid ${COLORS.gray}`,marginBottom:"1rem"}}>
        <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:"0 0 0.75rem"}}>Pengeluaran per Kategori</p>
        {Object.entries(catTotals).sort((a,b)=>b[1]-a[1]).map(([cat,val],i)=>(
          <div key={cat} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
            <span style={{fontSize:16,flexShrink:0}}>{CAT_ICONS[cat]}</span>
            <span style={{fontSize:12,color:COLORS.navy,flex:1}}>{cat}</span>
            <div style={{flex:2,background:"#E2E8F0",borderRadius:99,height:6}}>
              <div style={{width:`${Math.round(val/totalExpense*100)}%`,height:"100%",background:DONUT_COLORS[i%DONUT_COLORS.length],borderRadius:99}}/>
            </div>
            <span style={{fontSize:12,fontWeight:600,color:COLORS.navy,minWidth:70,textAlign:"right"}}>{fmtShort(val)}</span>
          </div>
        ))}
      </div>
      <div style={{background:COLORS.white,borderRadius:12,border:`1px solid ${COLORS.gray}`,overflow:"hidden"}}>
        <div style={{padding:"0.75rem 1rem",borderBottom:`1px solid ${COLORS.gray}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <p style={{fontSize:13,fontWeight:600,color:COLORS.navy,margin:0}}>Riwayat Transaksi</p>
          <div style={{display:"flex",gap:6}}>
            <button style={{padding:"0.3rem 0.7rem",background:COLORS.navy,color:COLORS.white,border:"none",borderRadius:6,fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>📄 Export PDF</button>
            <button style={{padding:"0.3rem 0.7rem",background:"#059669",color:COLORS.white,border:"none",borderRadius:6,fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>📊 Export Excel</button>
          </div>
        </div>
        {sorted.slice(0,8).map((t,i)=>(
          <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"0.65rem 1rem",borderBottom:i<Math.min(sorted.length,8)-1?`1px solid ${COLORS.gray}`:"none"}}>
            <span style={{fontSize:16}}>{CAT_ICONS[t.category]}</span>
            <div style={{flex:1}}>
              <p style={{fontSize:12,fontWeight:500,color:COLORS.navy,margin:0}}>{t.category} — {t.note||"—"}</p>
              <p style={{fontSize:10,color:COLORS.grayMid,margin:0}}>{t.date}</p>
            </div>
            <span style={{fontSize:13,fontWeight:700,color:t.type==="income"?COLORS.emerald:COLORS.red}}>{t.type==="income"?"+":"-"}{fmtShort(t.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const BADGES = [
  {id:"first",icon:"🌱",label:"Pemula Hemat",desc:"Catat transaksi pertama",threshold:1,stat:"trx"},
  {id:"consistent",icon:"🔥",label:"Konsisten",desc:"10+ transaksi tercatat",threshold:10,stat:"trx"},
  {id:"saver",icon:"💎",label:"Super Saver",desc:"Tabung 30%+ dari pemasukan",threshold:30,stat:"savePct"},
  {id:"budgeter",icon:"🏆",label:"Budget Master",desc:"Tidak ada budget yang jebol",threshold:1,stat:"noBudgetOver"},
  {id:"goal",icon:"🎯",label:"Goal Getter",desc:"Punya 2+ target tabungan",threshold:2,stat:"goals"},
];

function ProfilePage({user, setUser, transactions, savings, budgets}) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: user.name||"",
    bio: user.bio||"",
    kampus: user.kampus||"",
    kota: user.kota||"",
    motto: user.motto||"",
    avatar: user.avatar||null,
  });
  const [previewAvatar, setPreviewAvatar] = useState(user.avatar||null);

  const totalIncome = transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const totalExpense = transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);
  const balance = totalIncome - totalExpense;
  const savePct = totalIncome>0?Math.round((balance/totalIncome)*100):0;
  const catTotals = {};
  transactions.filter(t=>t.type==="expense").forEach(t=>{catTotals[t.category]=(catTotals[t.category]||0)+t.amount;});
  const budgetOver = Object.entries(budgets).some(([cat,lim])=>(catTotals[cat]||0)>lim);

  const badgeStats = {trx:transactions.length, savePct, noBudgetOver:budgetOver?0:1, goals:savings.length};
  const earnedBadges = BADGES.filter(b=>badgeStats[b.stat]>=b.threshold);

  const handleAvatarChange = e => {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setPreviewAvatar(ev.target.result); setForm(f=>({...f,avatar:ev.target.result})); };
    reader.readAsDataURL(file);
  };

  const save = () => {
    setUser(u=>({...u,...form,avatar:previewAvatar}));
    setEditMode(false);
  };

  const AVATAR_EMOJIS = ["😊","😎","🤓","🦸","🧑‍💻","👩‍🎓","🧑‍🎓","👨‍💼","🦊","🐼","🐨","🦁"];
  const [emojiPicker, setEmojiPicker] = useState(false);

  const initials = (form.name||"K").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

  return (
    <div>
      {/* Hero banner */}
      <div style={{borderRadius:16,overflow:"hidden",marginBottom:"1.25rem",position:"relative",background:`linear-gradient(135deg,${COLORS.navy} 0%,#1E3A5F 50%,#064E3B 100%)`,padding:"2rem 2rem 4rem"}}>
        <div style={{position:"absolute",top:-30,right:-30,width:180,height:180,borderRadius:"50%",background:"rgba(16,185,129,0.08)"}}/>
        <div style={{position:"absolute",bottom:-20,left:80,width:120,height:120,borderRadius:"50%",background:"rgba(59,130,246,0.07)"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",position:"relative"}}>
          <p style={{fontSize:13,color:"rgba(255,255,255,0.6)",margin:0}}>Profil Saya</p>
          {!editMode
            ? <button onClick={()=>setEditMode(true)} style={{padding:"0.4rem 1rem",background:"rgba(255,255,255,0.1)",color:COLORS.white,border:"1px solid rgba(255,255,255,0.2)",borderRadius:8,fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>✏️ Edit Profil</button>
            : <div style={{display:"flex",gap:8}}>
                <button onClick={()=>{setEditMode(false);setPreviewAvatar(user.avatar||null);setForm({name:user.name||"",bio:user.bio||"",kampus:user.kampus||"",kota:user.kota||"",motto:user.motto||"",avatar:user.avatar||null});}} style={{padding:"0.4rem 0.9rem",background:"rgba(255,255,255,0.08)",color:"rgba(255,255,255,0.7)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:8,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>Batal</button>
                <button onClick={save} style={{padding:"0.4rem 1rem",background:COLORS.emerald,color:COLORS.white,border:"none",borderRadius:8,fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>💾 Simpan</button>
              </div>
          }
        </div>
      </div>

      {/* Avatar + info card overlapping banner */}
      <div style={{background:COLORS.white,borderRadius:16,padding:"1.5rem",border:`1px solid ${COLORS.gray}`,marginTop:"-3rem",position:"relative",zIndex:1,marginBottom:"1.25rem",boxShadow:"0 4px 20px rgba(0,0,0,0.06)"}}>
        <div style={{display:"flex",alignItems:"flex-end",gap:"1.25rem",flexWrap:"wrap"}}>
          {/* Avatar */}
          <div style={{position:"relative",flexShrink:0}}>
            {previewAvatar && previewAvatar.startsWith("data:")
              ? <img src={previewAvatar} alt="avatar" style={{width:90,height:90,borderRadius:"50%",objectFit:"cover",border:`3px solid ${COLORS.emerald}`}}/>
              : <div style={{width:90,height:90,borderRadius:"50%",background:`linear-gradient(135deg,${COLORS.emerald},${COLORS.blue})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:previewAvatar?36:28,fontWeight:700,color:COLORS.white,border:`3px solid ${COLORS.emerald}`}}>
                  {previewAvatar||initials}
                </div>
            }
            {editMode && (
              <div style={{position:"absolute",bottom:0,right:0,display:"flex",gap:4}}>
                <label style={{width:26,height:26,borderRadius:"50%",background:COLORS.navy,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:12}}>
                  📷<input type="file" accept="image/*" onChange={handleAvatarChange} style={{display:"none"}}/>
                </label>
                <button onClick={()=>setEmojiPicker(p=>!p)} style={{width:26,height:26,borderRadius:"50%",background:COLORS.emerald,border:"none",cursor:"pointer",fontSize:12}}>😊</button>
              </div>
            )}
            {emojiPicker && editMode && (
              <div style={{position:"absolute",top:100,left:0,background:COLORS.white,borderRadius:12,padding:"0.75rem",border:`1px solid ${COLORS.gray}`,zIndex:10,display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:4,width:180,boxShadow:"0 8px 24px rgba(0,0,0,0.12)"}}>
                {AVATAR_EMOJIS.map(e=>(
                  <button key={e} onClick={()=>{setPreviewAvatar(e);setForm(f=>({...f,avatar:e}));setEmojiPicker(false);}} style={{fontSize:22,background:"none",border:"none",cursor:"pointer",borderRadius:6,padding:2}}>{e}</button>
                ))}
              </div>
            )}
          </div>

          {/* Name & info */}
          <div style={{flex:1,minWidth:180}}>
            {editMode
              ? <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Nama lengkap" style={{fontSize:20,fontWeight:700,color:COLORS.navy,border:`1.5px solid ${COLORS.emerald}`,borderRadius:8,padding:"0.3rem 0.6rem",fontFamily:"inherit",width:"100%",boxSizing:"border-box",marginBottom:6}}/>
              : <h2 style={{fontSize:22,fontWeight:700,color:COLORS.navy,margin:"0 0 4px"}}>{user.name||"Kost Student"}</h2>
            }
            {editMode
              ? <input value={form.motto} onChange={e=>setForm(f=>({...f,motto:e.target.value}))} placeholder='Motto kamu, contoh: "Hemat hari ini, kaya masa depan! 💪"' style={{fontSize:12,color:COLORS.grayDark,border:`1px solid ${COLORS.gray}`,borderRadius:8,padding:"0.3rem 0.6rem",fontFamily:"inherit",width:"100%",boxSizing:"border-box",fontStyle:"italic"}}/>
              : user.motto && <p style={{fontSize:12,color:COLORS.grayMid,margin:0,fontStyle:"italic"}}>"{user.motto}"</p>
            }
          </div>

          {/* Quick stats */}
          <div style={{display:"flex",gap:16,flexShrink:0}}>
            {[{v:transactions.length,l:"Transaksi"},{v:savings.length,l:"Target"},{v:earnedBadges.length,l:"Badge"}].map(s=>(
              <div key={s.l} style={{textAlign:"center"}}>
                <p style={{fontSize:20,fontWeight:700,color:COLORS.navy,margin:0}}>{s.v}</p>
                <p style={{fontSize:11,color:COLORS.grayMid,margin:0}}>{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div style={{marginTop:"1.25rem",paddingTop:"1rem",borderTop:`1px solid ${COLORS.gray}`}}>
          {editMode
            ? <textarea value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} rows={3} placeholder="Ceritakan sedikit tentang dirimu — siapa kamu, apa jurusanmu, impianmu..." style={{width:"100%",padding:"0.65rem",border:`1px solid ${COLORS.gray}`,borderRadius:8,fontSize:13,fontFamily:"inherit",resize:"vertical",boxSizing:"border-box",color:COLORS.navy}}/>
            : <p style={{fontSize:13,color:COLORS.grayDark,lineHeight:1.7,margin:0}}>{user.bio||"Belum ada bio. Klik Edit Profil untuk menambahkan cerita tentang dirimu! ✨"}</p>
          }
        </div>

        {/* Detail fields */}
        <div style={{marginTop:"1rem",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[["🏫","Kampus","kampus","Nama kampusmu"],["📍","Kota","kota","Kota domisili"]].map(([icon,label,key,ph])=>(
            <div key={key} style={{display:"flex",alignItems:"center",gap:8,background:COLORS.gray,borderRadius:8,padding:"0.6rem 0.8rem"}}>
              <span style={{fontSize:16}}>{icon}</span>
              {editMode
                ? <input value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} placeholder={ph} style={{flex:1,border:"none",background:"transparent",fontSize:12,fontFamily:"inherit",color:COLORS.navy,outline:"none"}}/>
                : <span style={{fontSize:12,color:user[key]?COLORS.navy:COLORS.grayMid}}>{user[key]||ph}</span>
              }
            </div>
          ))}
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.25rem"}}>
        {/* Financial snapshot */}
        <div style={{background:COLORS.white,borderRadius:16,padding:"1.25rem",border:`1px solid ${COLORS.gray}`}}>
          <p style={{fontSize:14,fontWeight:700,color:COLORS.navy,margin:"0 0 1rem"}}>📊 Ringkasan Keuangan</p>
          {[
            {label:"Total Pemasukan",val:fmtShort(totalIncome),color:COLORS.emerald},
            {label:"Total Pengeluaran",val:fmtShort(totalExpense),color:COLORS.red},
            {label:"Sisa Saldo",val:fmtShort(balance),color:COLORS.blue},
            {label:"% Tabungan",val:savePct+"%",color:COLORS.purple},
          ].map(r=>(
            <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0.5rem 0",borderBottom:`1px solid ${COLORS.gray}`}}>
              <span style={{fontSize:12,color:COLORS.grayDark}}>{r.label}</span>
              <span style={{fontSize:13,fontWeight:700,color:r.color}}>{r.val}</span>
            </div>
          ))}
          {/* Health score */}
          <div style={{marginTop:"1rem",background:`linear-gradient(135deg,${COLORS.emeraldLight},${COLORS.blueLight})`,borderRadius:10,padding:"0.75rem",textAlign:"center"}}>
            <p style={{fontSize:11,color:COLORS.grayDark,margin:"0 0 2px"}}>Financial Health Score</p>
            <p style={{fontSize:28,fontWeight:700,color:savePct>=30?COLORS.emerald:savePct>=10?COLORS.amber:COLORS.red,margin:0}}>
              {savePct>=30?"A ⭐":savePct>=20?"B 👍":savePct>=10?"C 😐":"D ⚠️"}
            </p>
            <p style={{fontSize:10,color:COLORS.grayMid,margin:"2px 0 0"}}>{savePct>=30?"Keuangan sangat sehat!":savePct>=20?"Lumayan bagus, terus pertahankan!":savePct>=10?"Perlu ditingkatkan lagi":"Hati-hati, keuanganmu kritis!"}</p>
          </div>
        </div>

        {/* Badges */}
        <div style={{background:COLORS.white,borderRadius:16,padding:"1.25rem",border:`1px solid ${COLORS.gray}`}}>
          <p style={{fontSize:14,fontWeight:700,color:COLORS.navy,margin:"0 0 1rem"}}>🏅 Badge & Pencapaian</p>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {BADGES.map(b=>{
              const earned = badgeStats[b.stat]>=b.threshold;
              return (
                <div key={b.id} style={{display:"flex",alignItems:"center",gap:10,padding:"0.5rem 0.75rem",borderRadius:8,background:earned?COLORS.emeraldLight:"rgba(0,0,0,0.02)",border:`1px solid ${earned?COLORS.emerald:COLORS.gray}`,opacity:earned?1:0.5}}>
                  <span style={{fontSize:22,flexShrink:0}}>{b.icon}</span>
                  <div style={{flex:1}}>
                    <p style={{fontSize:12,fontWeight:600,color:earned?COLORS.navy:COLORS.grayMid,margin:0}}>{b.label}</p>
                    <p style={{fontSize:10,color:COLORS.grayMid,margin:0}}>{b.desc}</p>
                  </div>
                  {earned && <span style={{fontSize:10,background:COLORS.emerald,color:COLORS.white,padding:"2px 8px",borderRadius:99,fontWeight:600,flexShrink:0}}>✓ Dapat</span>}
                  {!earned && <span style={{fontSize:10,color:COLORS.grayMid,flexShrink:0}}>🔒</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— MAIN APP ———
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [transactions, setTransactions] = useState(INITIAL_TRX);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [savings, setSavings] = useState(INITIAL_SAVINGS);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showResetModal, setShowResetModal] = useState(false);

  const handleReset = () => {
    setTransactions([]);
    setBudgets(INITIAL_BUDGETS);
    setShowResetModal(false);
  };

  if(!user) return <LoginPage onLogin={u=>{setUser(u);setPage("dashboard");}}/>;

  const NAV = [
    {id:"dashboard",icon:"🏠",label:"Dashboard"},
    {id:"transactions",icon:"💸",label:"Transaksi"},
    {id:"budget",icon:"🎯",label:"Budget Bulanan"},
    {id:"savings",icon:"🐷",label:"Target Tabungan"},
    {id:"ai",icon:"🤖",label:"AI Advisor"},
    {id:"report",icon:"📈",label:"Laporan"},
    {id:"profile",icon:"👤",label:"Profil"},
  ];

  const totalIncome = transactions.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0);
  const totalExpense = transactions.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0);

  return (
    <div style={{display:"flex",minHeight:"100vh",background:COLORS.gray,fontFamily:"'Poppins',sans-serif"}}>
      {/* Sidebar */}
      <div style={{width:sidebarOpen?220:60,background:COLORS.navy,color:COLORS.white,transition:"width 0.2s ease",overflow:"hidden",flexShrink:0,display:"flex",flexDirection:"column"}}>
        <div style={{padding:"1.25rem 1rem",borderBottom:"1px solid rgba(255,255,255,0.08)",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:24,flexShrink:0}}>💼</span>
          {sidebarOpen && <span style={{fontSize:14,fontWeight:700,whiteSpace:"nowrap"}}>AASmartWallet</span>}
        </div>
        <nav style={{flex:1,padding:"0.75rem 0.5rem"}}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setPage(n.id)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"0.65rem 0.75rem",background:page===n.id?"rgba(16,185,129,0.15)":"transparent",color:page===n.id?COLORS.emerald:COLORS.white,border:"none",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:page===n.id?600:400,marginBottom:2,textAlign:"left",transition:"background 0.1s"}}>
              <span style={{fontSize:18,flexShrink:0}}>{n.icon}</span>
              {sidebarOpen && <span style={{whiteSpace:"nowrap"}}>{n.label}</span>}
            </button>
          ))}
        </nav>
        <div style={{padding:"1rem 0.75rem",borderTop:"1px solid rgba(255,255,255,0.08)",display:"flex",flexDirection:"column",gap:6}}>
          <button onClick={()=>setShowResetModal(true)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",background:"rgba(245,158,11,0.12)",color:"#FCD34D",border:"none",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13}}>
            <span style={{fontSize:18}}>🔄</span>
            {sidebarOpen && <span>Reset Bulan Ini</span>}
          </button>
          <button onClick={()=>setUser(null)} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"0.6rem 0.75rem",background:"rgba(239,68,68,0.1)",color:"#F87171",border:"none",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13}}>
            <span style={{fontSize:18}}>🚪</span>
            {sidebarOpen && <span>Keluar</span>}
          </button>
        </div>
      </div>

      {/* Main area */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* Top bar */}
        <div style={{background:COLORS.white,padding:"0.75rem 1.5rem",borderBottom:`1px solid ${COLORS.gray}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <button onClick={()=>setSidebarOpen(p=>!p)} style={{background:"none",border:"none",cursor:"pointer",fontSize:20,padding:4}}>☰</button>
          <div style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer"}} onClick={()=>setPage("profile")}>
            <div style={{textAlign:"right"}}>
              <p style={{fontSize:12,fontWeight:600,color:COLORS.navy,margin:0}}>{user.name||"Kost Student"}</p>
              <p style={{fontSize:10,color:COLORS.grayMid,margin:0}}>{user.email}</p>
            </div>
            {user.avatar && user.avatar.startsWith("data:")
              ? <img src={user.avatar} alt="avatar" style={{width:36,height:36,borderRadius:"50%",objectFit:"cover",border:`2px solid ${COLORS.emerald}`}}/>
              : <div style={{width:36,height:36,borderRadius:"50%",background:COLORS.emerald,display:"flex",alignItems:"center",justifyContent:"center",color:COLORS.white,fontWeight:700,fontSize:user.avatar?20:14,border:`2px solid ${COLORS.emeraldDark}`}}>
                  {user.avatar||(user.name||"K")[0].toUpperCase()}
                </div>
            }
          </div>
        </div>

        {/* Notification bar */}
        <div style={{background:`linear-gradient(90deg,${COLORS.navy},#1E3A5F)`,padding:"0.5rem 1.5rem",display:"flex",alignItems:"center",gap:12,overflowX:"auto"}}>
          {[
            totalExpense > totalIncome * 0.8 ? "⚠️ Pengeluaranmu sudah 80%+ dari pemasukan! Hati-hati." : null,
            "💡 Sisihkan Rp20.000 hari ini agar target tabungan tercapai",
            "🎉 Kamu sudah mencatat "+transactions.length+" transaksi bulan ini",
          ].filter(Boolean).map((n,i)=>(
            <span key={i} style={{fontSize:11,color:"rgba(255,255,255,0.85)",whiteSpace:"nowrap",padding:"0 8px",borderRight:"1px solid rgba(255,255,255,0.15)"}}>{n}</span>
          ))}
        </div>

        {/* Page content */}
        <div style={{flex:1,overflowY:"auto",padding:"1.5rem"}}>
          {page==="dashboard" && <Dashboard transactions={transactions} budgets={budgets} savings={savings}/>}
          {page==="transactions" && <Transactions transactions={transactions} setTransactions={setTransactions}/>}
          {page==="budget" && <Budget transactions={transactions} budgets={budgets} setBudgets={setBudgets}/>}
          {page==="savings" && <Savings savings={savings} setSavings={setSavings}/>}
          {page==="ai" && <AIAdvisor transactions={transactions} budgets={budgets} savings={savings}/>}
          {page==="report" && <Report transactions={transactions}/>}
          {page==="profile" && <ProfilePage user={user} setUser={setUser} transactions={transactions} savings={savings} budgets={budgets}/>}
        </div>
      </div>

      {showResetModal && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999}}>
          <div style={{background:COLORS.white,borderRadius:16,padding:"2rem",maxWidth:380,width:"90%",textAlign:"center"}}>
            <div style={{fontSize:48,marginBottom:"0.75rem"}}>🔄</div>
            <h3 style={{fontSize:18,fontWeight:700,color:COLORS.navy,margin:"0 0 0.5rem"}}>Reset Pencatatan Bulan Ini?</h3>
            <p style={{fontSize:13,color:COLORS.grayDark,lineHeight:1.6,margin:"0 0 1.25rem"}}>
              Semua transaksi akan dihapus dan budget dikembalikan ke default. Target tabungan <strong>tidak</strong> terpengaruh.
            </p>
            <div style={{background:COLORS.amberLight,border:`1px solid ${COLORS.amber}`,borderRadius:8,padding:"0.6rem 0.9rem",marginBottom:"1.25rem"}}>
              <p style={{fontSize:12,color:"#92400E",margin:0}}>⚠️ Tindakan ini tidak bisa dibatalkan!</p>
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setShowResetModal(false)} style={{flex:1,padding:"0.75rem",background:COLORS.gray,color:COLORS.navy,border:"none",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Batal</button>
              <button onClick={handleReset} style={{flex:1,padding:"0.75rem",background:COLORS.red,color:COLORS.white,border:"none",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Ya, Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
