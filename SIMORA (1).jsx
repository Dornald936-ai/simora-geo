import { useState, useEffect, useRef, useCallback } from "react";
import {
  AlertTriangle, Activity, Satellite, Shield, TrendingUp, Bell,
  Map, Zap, Eye, Database, Cpu, Radio, Layers, Globe, Lock,
  ArrowRight, X, Send, MessageSquare, Download, Settings,
  RefreshCw, ChevronRight, Clock, Wifi, Menu, Play, BarChart2,
  Filter, Target, Thermometer, Wind, AlertCircle, CheckCircle,
  Info, ChevronDown, Star, Award, Users, DollarSign, TrendingDown,
  FileText, MapPin, Power, Sliders, Navigation, ChevronUp
} from "lucide-react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";

/* ─────────────────────────────────────────────────────────── */
/*  GLOBAL STYLES                                              */
/* ─────────────────────────────────────────────────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Exo+2:wght@300;400;500;600;700&display=swap');
      *{box-sizing:border-box;margin:0;padding:0}
      html{scroll-behavior:smooth}
      body{background:#020817;color:#c8d6e5;font-family:'Exo 2',sans-serif;overflow-x:hidden}
      .orb{font-family:'Orbitron',sans-serif}
      .mono{font-family:'Space Mono',monospace}
      ::-webkit-scrollbar{width:3px}
      ::-webkit-scrollbar-track{background:#030d1a}
      ::-webkit-scrollbar-thumb{background:rgba(6,182,212,.35);border-radius:2px}
      @keyframes pulse-ring{0%{transform:scale(.7);opacity:.9}100%{transform:scale(2.8);opacity:0}}
      @keyframes blink{0%,100%{opacity:1}50%{opacity:.15}}
      @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
      @keyframes scan-line{0%{top:-2px;opacity:0}5%{opacity:.6}90%{opacity:.6}100%{top:100%;opacity:0}}
      @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
      @keyframes glow-pulse{0%,100%{opacity:.6}50%{opacity:1}}
      @keyframes orbit-sat{from{transform:rotate(0deg) translateX(115px) rotate(0deg)}to{transform:rotate(360deg) translateX(115px) rotate(-360deg)}}
      @keyframes orbit-sat2{from{transform:rotate(180deg) translateX(95px) rotate(-180deg)}to{transform:rotate(540deg) translateX(95px) rotate(-540deg)}}
      @keyframes grid-scroll{0%{background-position:0 0}100%{background-position:50px 50px}}
      @keyframes count-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
      @keyframes slide-r{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
      @keyframes slide-l{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
      @keyframes fade-in{from{opacity:0}to{opacity:1}}
      @keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
      @keyframes radar-sweep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      .glow-c{box-shadow:0 0 18px rgba(6,182,212,.25),inset 0 0 18px rgba(6,182,212,.04)}
      .glow-b{box-shadow:0 0 18px rgba(59,130,246,.25),inset 0 0 18px rgba(59,130,246,.04)}
      .glow-o{box-shadow:0 0 18px rgba(249,115,22,.25),inset 0 0 18px rgba(249,115,22,.04)}
      .glow-r{box-shadow:0 0 20px rgba(239,68,68,.35),inset 0 0 20px rgba(239,68,68,.07)}
      .glow-g{box-shadow:0 0 18px rgba(16,185,129,.25),inset 0 0 18px rgba(16,185,129,.04)}
      .bc{border:1px solid rgba(6,182,212,.3)}
      .bb{border:1px solid rgba(59,130,246,.3)}
      .bo{border:1px solid rgba(249,115,22,.3)}
      .br{border:1px solid rgba(239,68,68,.35)}
      .bg{border:1px solid rgba(16,185,129,.3)}
      .panel{background:rgba(10,20,40,.85);backdrop-filter:blur(12px)}
      .panel-dark{background:rgba(5,10,20,.9);backdrop-filter:blur(16px)}
      .hover-cyan:hover{color:#06b6d4;transition:color .2s}
      .critical-badge{background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.5);color:#f87171}
      .high-badge{background:rgba(249,115,22,.15);border:1px solid rgba(249,115,22,.5);color:#fb923c}
      .medium-badge{background:rgba(234,179,8,.12);border:1px solid rgba(234,179,8,.5);color:#fbbf24}
      .low-badge{background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.4);color:#34d399}
      .btn-cyan{background:rgba(6,182,212,.15);border:1px solid rgba(6,182,212,.5);color:#06b6d4;cursor:pointer;transition:all .2s}
      .btn-cyan:hover{background:rgba(6,182,212,.25);box-shadow:0 0 16px rgba(6,182,212,.3)}
      .btn-outline{background:transparent;border:1px solid rgba(200,214,229,.25);color:#c8d6e5;cursor:pointer;transition:all .2s}
      .btn-outline:hover{border-color:rgba(6,182,212,.5);color:#06b6d4}
      .grid-bg{background-image:linear-gradient(rgba(6,182,212,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,.04) 1px,transparent 1px);background-size:50px 50px;animation:grid-scroll 6s linear infinite}
      .scanline{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,rgba(6,182,212,.4),transparent);animation:scan-line 4s linear infinite;pointer-events:none}
      .tag{font-size:10px;letter-spacing:.15em;padding:2px 8px;border-radius:2px;text-transform:uppercase;font-family:'Space Mono',monospace}
    `}</style>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  MOCK DATA                                                  */
/* ─────────────────────────────────────────────────────────── */
const riskTrend = [
  {m:"Jun",collapse:32,tailings:45,illegal:28},{m:"Jul",collapse:38,tailings:52,illegal:35},
  {m:"Aug",collapse:29,tailings:48,illegal:31},{m:"Sep",collapse:45,tailings:55,illegal:38},
  {m:"Oct",collapse:52,tailings:60,illegal:42},{m:"Nov",collapse:48,tailings:58,illegal:40},
  {m:"Dec",collapse:35,tailings:42,illegal:32},{m:"Jan",collapse:28,tailings:38,illegal:25},
  {m:"Feb",collapse:22,tailings:32,illegal:20},{m:"Mar",collapse:18,tailings:28,illegal:16},
  {m:"Apr",collapse:15,tailings:24,illegal:14},{m:"May",collapse:12,tailings:20,illegal:11},
];

const seismicData = Array.from({length:24},(_,i)=>({
  h:`${String(i).padStart(2,"0")}h`,
  mag:+(0.4+Math.abs(Math.sin(i*0.7+1))*1.8+Math.random()*0.4).toFixed(2),
  depth:+(5+Math.abs(Math.cos(i*0.5))*22).toFixed(1),
}));

const radarData = [
  {m:"Structural",A:78,B:65,C:82},{m:"Seismic",A:62,B:71,C:58},
  {m:"Hydrology",A:85,B:55,C:79},{m:"Tailings",A:70,B:48,C:75},
  {m:"Slope",A:82,B:60,C:77},{m:"Infra",A:75,B:68,C:80},
];

const ALERTS = [
  {id:1,level:"CRITICAL",icon:"💠",title:"Tailings Dam Stress Anomaly",loc:"Great Dyke Sector 4, Zimbabwe",detail:"InSAR deformation: +12.3mm uplift over 6d. Piezometric head rising. Structural integrity at 61%.",time:"2 min ago",conf:94,rec:"Immediate on-site inspection. Evacuate 500m radius."},
  {id:2,level:"HIGH",icon:"⚡",title:"Slope Instability Detected",loc:"Zimplats Mine — Block C",detail:"Vibration anomaly score: 8.7/10. Micro-crack propagation detected via synthetic aperture radar.",time:"8 min ago",conf:87,rec:"Halt mining operations. Deploy ground-penetrating survey team."},
  {id:3,level:"HIGH",icon:"🔴",title:"Illegal Mining Activity",loc:"Mazowe District, Zimbabwe",detail:"3 unauthorized excavation sites detected via ZimSat-1 thermal imagery. 15+ signatures.",time:"15 min ago",conf:91,rec:"Alert ZRDC. Deploy enforcement response within 2h."},
  {id:4,level:"MEDIUM",icon:"🌧",title:"Rainfall Threshold Warning",loc:"Mutoko Mining Zone",detail:"185mm/48h forecast exceeds stability threshold. Tailings pool Level 3 saturation imminent.",time:"32 min ago",conf:76,rec:"Activate pre-failure monitoring protocol. Increase sensor polling 10x."},
  {id:5,level:"MEDIUM",icon:"📡",title:"Seismic Cluster Detected",loc:"Hwange Coal Basin",detail:"7 micro-seismic events in 2h window. Depth clustering at 18–23m suggests subsidence risk.",time:"45 min ago",conf:82,rec:"Run predictive collapse model. Review blast schedule."},
];

const TICKER_ITEMS = [
  "◆ ZIMSAT-1 PASS IN 04:22 — GREAT DYKE COVERAGE 87%",
  "◆ SEISMIC NODE GD-47: MAG 0.8 @ 12KM DEPTH — NORMAL",
  "◆ AI MODEL v4.2 UPDATED — ACCURACY +3.1%",
  "◆ TAILINGS DAM SECTOR 4: STRESS INDEX 87/100 — ELEVATED",
  "◆ INSAR DEFORMATION: -2.1MM SUBSIDENCE NW HWANGE — MONITORING",
  "◆ ILLEGAL MINING DETECTION: 3 NEW SITES MAZOWE — HIGH CONFIDENCE",
  "◆ IOT SENSOR NETWORK: 847/850 NODES ONLINE",
  "◆ RAINFALL ALERT: 185MM/48H FORECAST MUTOKO ZONE",
  "◆ ESG COMPLIANCE SCORE: 94.2 — ABOVE THRESHOLD",
  "◆ ZIMSAT-2 THERMAL PASS: ANOMALY DETECTED ZVISHAVANE",
];

const EO_SOURCES = [
  {name:"ZimSat-1",sub:"Optical EO",icon:Satellite,color:"#06b6d4",desc:"Zimbabwe's first Earth observation satellite. 2.5m resolution optical imagery with 3-day revisit over mining corridors.",stats:["2.5m GSD","97% uptime","3-day revisit"]},
  {name:"ZimSat-2",sub:"Thermal IR",icon:Thermometer,color:"#f97316",desc:"Thermal infrared companion satellite detecting subsurface heat anomalies, unauthorized combustion, and tailings activity.",stats:["15m thermal","Nightly pass","±0.3°C accuracy"]},
  {name:"InSAR Engine",sub:"Deformation",icon:Layers,color:"#8b5cf6",desc:"Interferometric SAR processing pipeline detecting millimetre-level ground deformation, slope movement, and tailings dam stress.",stats:["1mm precision","6-day cadence","Sentinel-1 + ALOS"]},
  {name:"IoT Sensor Net",sub:"Ground Truth",icon:Radio,color:"#10b981",desc:"850-node seismic, tiltmeter, and piezometric sensor network embedded across the Great Dyke mining corridor.",stats:["850 nodes","1s polling","LoRaWAN mesh"]},
  {name:"AI Fusion Core",sub:"ML Analytics",icon:Cpu,color:"#3b82f6",desc:"Multi-modal deep learning architecture fusing EO, IoT, and weather data for 72-hour predictive risk modelling.",stats:["93.7% accuracy","72h forecast","15 model ensemble"]},
  {name:"Rainfall Radar",sub:"Hydrology",icon:Wind,color:"#eab308",desc:"Real-time precipitation monitoring integrated with hydrological models to predict tailings pool saturation and run-off risk.",stats:["1km grid","Nowcasting","ECMWF fusion"]},
];

const IMPACT_STATS = [
  {label:"Lives Protected",value:12847,suffix:"",icon:Shield,color:"#06b6d4"},
  {label:"Infrastructure Value Secured",value:847,suffix:"M USD",icon:DollarSign,color:"#10b981"},
  {label:"Illegal Mining Sites Detected",value:1203,suffix:"",icon:Target,color:"#f97316"},
  {label:"Economic Loss Prevented",value:2100,suffix:"M USD",icon:TrendingUp,color:"#8b5cf6"},
  {label:"Environmental Sites Monitored",value:347,suffix:"",icon:Globe,color:"#3b82f6"},
  {label:"Prediction Accuracy",value:93.7,suffix:"%",icon:Award,color:"#eab308"},
];

/* ─────────────────────────────────────────────────────────── */
/*  AFRICA SVG MAP CONSTANTS                                   */
/* ─────────────────────────────────────────────────────────── */
const AFRICA = "M178,24L208,10L252,8L296,16L322,34L348,62L372,100L390,142L400,182L386,222L362,260L336,298L305,338L276,372L250,404L226,432L205,452L196,465L186,454L165,428L142,396L118,360L90,322L72,282L58,244L50,208L45,178L42,150L44,124L48,98L58,74L78,54L106,38L136,26L158,22Z";
const ZIMBABWE = "M263,323L278,315L298,318L312,328L310,348L297,360L277,362L262,350Z";
const GREAT_DYKE = "M282,325L287,333L291,342L289,355";
const MINES = [
  {id:"gd1",x:284,y:330,name:"Zimplats",risk:"critical",r:5},
  {id:"gd2",x:291,y:340,name:"Unki",risk:"high",r:4},
  {id:"gd3",x:287,y:348,name:"Mimosa",risk:"medium",r:4},
  {id:"hw",x:268,y:343,name:"Hwange",risk:"high",r:4},
  {id:"mt",x:297,y:320,name:"Mutoko",risk:"low",r:3},
];
const RISK_COLORS = {critical:"#ef4444",high:"#f97316",medium:"#eab308",low:"#10b981"};

/* ─────────────────────────────────────────────────────────── */
/*  NAV BAR                                                    */
/* ─────────────────────────────────────────────────────────── */
function NavBar({activeSection,alertCount,onNav}) {
  const [menuOpen,setMenuOpen] = useState(false);
  const [time,setTime] = useState(new Date());
  useEffect(()=>{const t=setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(t);},[]);
  const navItems = ["overview","map","risk","alerts","intelligence","about"];
  return (
    <nav style={{position:"sticky",top:0,zIndex:100,borderBottom:"1px solid rgba(6,182,212,.15)",background:"rgba(2,8,23,.92)",backdropFilter:"blur(20px)"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px",display:"flex",alignItems:"center",gap:16,height:56}}>
        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,borderRadius:6,background:"linear-gradient(135deg,#06b6d4,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 12px rgba(6,182,212,.5)"}}>
            <Satellite size={16} color="#fff"/>
          </div>
          <span className="orb" style={{fontSize:18,fontWeight:700,color:"#06b6d4",letterSpacing:".12em",animation:"glow-pulse 3s ease-in-out infinite"}}>SIMORA</span>
          <span style={{fontSize:9,color:"rgba(6,182,212,.6)",letterSpacing:".15em",marginTop:2}} className="mono">v2.4.1</span>
        </div>

        {/* Desktop nav */}
        <div style={{display:"flex",gap:2,marginLeft:16,flex:1,flexWrap:"wrap"}}>
          {navItems.map(s=>(
            <button key={s} onClick={()=>onNav(s)} style={{padding:"4px 12px",borderRadius:4,border:"none",background:activeSection===s?"rgba(6,182,212,.15)":"transparent",color:activeSection===s?"#06b6d4":"rgba(200,214,229,.6)",fontSize:11,fontFamily:"'Exo 2',sans-serif",fontWeight:500,letterSpacing:".1em",textTransform:"uppercase",cursor:"pointer",transition:"all .2s",borderBottom:activeSection===s?"1px solid #06b6d4":"1px solid transparent"}}>
              {s}
            </button>
          ))}
        </div>

        {/* Right side */}
        <div style={{display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,padding:"3px 10px",borderRadius:4,background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.3)"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 6px #10b981",animation:"blink 2s ease-in-out infinite"}}/>
            <span className="mono" style={{fontSize:10,color:"#10b981"}}>LIVE</span>
          </div>
          <div style={{padding:"3px 10px",borderRadius:4,background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.3)",cursor:"pointer",position:"relative"}} onClick={()=>onNav("alerts")}>
            <Bell size={14} color="#ef4444"/>
            {alertCount>0&&<span style={{position:"absolute",top:-6,right:-6,width:16,height:16,borderRadius:"50%",background:"#ef4444",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700}}>{alertCount}</span>}
          </div>
          <span className="mono" style={{fontSize:10,color:"rgba(100,116,139,.8)"}}>{time.toUTCString().slice(17,25)} UTC</span>
        </div>
      </div>
    </nav>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  HERO SECTION                                               */
/* ─────────────────────────────────────────────────────────── */
function HeroSection({onNav}) {
  const [counts,setCounts] = useState({mines:0,risk:0,alerts:0,accuracy:0});
  useEffect(()=>{
    const t=setTimeout(()=>setCounts({mines:127,risk:73,alerts:5,accuracy:94}),500);
    return()=>clearTimeout(t);
  },[]);
  return (
    <section id="overview" style={{minHeight:"100vh",position:"relative",overflow:"hidden",display:"flex",alignItems:"center"}}>
      {/* Animated grid bg */}
      <div className="grid-bg" style={{position:"absolute",inset:0,opacity:.7}}/>
      {/* Scanline */}
      <div className="scanline"/>
      {/* Radial glow */}
      <div style={{position:"absolute",top:"40%",left:"50%",transform:"translate(-50%,-50%)",width:800,height:800,borderRadius:"50%",background:"radial-gradient(ellipse,rgba(6,182,212,.06) 0%,transparent 70%)",pointerEvents:"none"}}/>

      <div style={{maxWidth:1400,margin:"0 auto",padding:"80px 24px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center",width:"100%",position:"relative",zIndex:1}}>
        {/* Left: Text */}
        <div style={{animation:"slide-l .8s ease-out"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:20}}>
            <span style={{width:8,height:8,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 8px #10b981",animation:"blink 2s ease-in-out infinite"}}/>
            <span className="tag" style={{color:"#10b981",background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.3)"}}>Africa EO Challenge 2026 — ZINGSA</span>
          </div>

          <h1 className="orb" style={{fontSize:"clamp(28px,4vw,52px)",fontWeight:900,lineHeight:1.1,marginBottom:16,color:"#e2e8f0"}}>
            Predicting Mining<br/>
            <span style={{color:"#06b6d4",textShadow:"0 0 30px rgba(6,182,212,.5)"}}>Disasters</span> Before<br/>
            They Happen.
          </h1>
          <p style={{fontSize:16,color:"rgba(148,163,184,.85)",lineHeight:1.7,marginBottom:32,maxWidth:460}}>
            AI-powered Earth Observation intelligence for safer, smarter, and sustainable mining across Africa. Fusing InSAR, ZimSat imagery, and IoT sensor networks into a single predictive intelligence platform.
          </p>

          <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:48}}>
            <button className="btn-cyan orb" onClick={()=>onNav("map")} style={{padding:"12px 28px",borderRadius:6,fontSize:12,letterSpacing:".1em",display:"flex",alignItems:"center",gap:8}}>
              <Map size={16}/> LAUNCH PLATFORM
            </button>
            <button className="btn-outline" onClick={()=>onNav("risk")} style={{padding:"12px 24px",borderRadius:6,fontSize:13,display:"flex",alignItems:"center",gap:8}}>
              <Play size={14}/> Watch Demo
            </button>
          </div>

          {/* Floating stats */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
            {[
              {label:"Mines Monitored",val:counts.mines,suffix:"",color:"#06b6d4"},
              {label:"Risk Reduction",val:counts.risk,suffix:"%",color:"#10b981"},
              {label:"Active Alerts",val:counts.alerts,suffix:"",color:"#ef4444"},
              {label:"AI Accuracy",val:counts.accuracy,suffix:"%",color:"#8b5cf6"},
            ].map(s=>(
              <div key={s.label} className="panel glow-c" style={{padding:"12px 14px",borderRadius:8,border:"1px solid rgba(6,182,212,.2)"}}>
                <div className="orb" style={{fontSize:22,fontWeight:700,color:s.color,transition:"all 1s",lineHeight:1}}>{s.val}{s.suffix}</div>
                <div style={{fontSize:10,color:"rgba(100,116,139,.8)",marginTop:4,lineHeight:1.3}}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Africa Globe */}
        <div style={{display:"flex",justifyContent:"center",alignItems:"center",animation:"slide-r .8s ease-out"}}>
          <AfricaGlobe/>
        </div>
      </div>
    </section>
  );
}

function AfricaGlobe() {
  const [tick,setTick] = useState(0);
  useEffect(()=>{const t=setInterval(()=>setTick(p=>p+1),2000);return()=>clearInterval(t);},[]);
  return (
    <div style={{position:"relative",width:460,height:500}}>
      {/* Orbital rings */}
      <svg width="460" height="500" style={{position:"absolute",inset:0,overflow:"visible"}}>
        <defs>
          <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity=".08"/>
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
          </radialGradient>
        </defs>
        {/* Glow */}
        <ellipse cx="230" cy="250" rx="200" ry="220" fill="url(#globeGlow)"/>
        {/* Orbital paths */}
        <ellipse cx="230" cy="250" rx="180" ry="60" fill="none" stroke="rgba(6,182,212,.12)" strokeWidth="1" transform="rotate(-25,230,250)"/>
        <ellipse cx="230" cy="250" rx="150" ry="50" fill="none" stroke="rgba(59,130,246,.1)" strokeWidth="1" transform="rotate(30,230,250)"/>
        {/* Satellite 1 */}
        <g style={{transformOrigin:"230px 250px",animation:"orbit-sat 8s linear infinite"}}>
          <circle r="5" fill="#06b6d4" style={{filter:"drop-shadow(0 0 6px #06b6d4)"}}/>
        </g>
        {/* Satellite 2 */}
        <g style={{transformOrigin:"230px 250px",animation:"orbit-sat2 12s linear infinite"}}>
          <circle r="4" fill="#3b82f6" style={{filter:"drop-shadow(0 0 5px #3b82f6)"}}/>
        </g>

        {/* Africa continent */}
        <g transform="translate(0,0)">
          <path d={AFRICA} fill="rgba(6,182,212,.07)" stroke="rgba(6,182,212,.5)" strokeWidth="1.5" style={{filter:"drop-shadow(0 0 8px rgba(6,182,212,.3))"}}/>
          {/* Zimbabwe highlight */}
          <path d={ZIMBABWE} fill="rgba(6,182,212,.18)" stroke="#06b6d4" strokeWidth="1.5" style={{filter:"drop-shadow(0 0 6px #06b6d4)"}}/>
          {/* Great Dyke */}
          <path d={GREAT_DYKE} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" style={{filter:"drop-shadow(0 0 4px #f97316)"}}/>
          {/* Mine pulse rings */}
          {MINES.map(m=>(
            <g key={m.id}>
              <circle cx={m.x} cy={m.y} r={m.r} fill={RISK_COLORS[m.risk]} opacity=".9" style={{filter:`drop-shadow(0 0 4px ${RISK_COLORS[m.risk]})`}}/>
              <circle cx={m.x} cy={m.y} r={m.r} fill="none" stroke={RISK_COLORS[m.risk]} style={{animation:`pulse-ring 2s ease-out infinite ${m.id.charCodeAt(0)*0.3}s`}}/>
            </g>
          ))}
          {/* Country grid lines */}
          <line x1="100" y1="50" x2="390" y2="50" stroke="rgba(6,182,212,.06)" strokeWidth="0.5"/>
          <line x1="100" y1="150" x2="410" y2="150" stroke="rgba(6,182,212,.06)" strokeWidth="0.5"/>
          <line x1="80" y1="250" x2="415" y2="250" stroke="rgba(6,182,212,.08)" strokeWidth="0.5"/>
          <line x1="90" y1="350" x2="400" y2="350" stroke="rgba(6,182,212,.06)" strokeWidth="0.5"/>
          <line x1="200" y1="20" x2="200" y2="470" stroke="rgba(6,182,212,.06)" strokeWidth="0.5"/>
          <line x1="280" y1="15" x2="280" y2="470" stroke="rgba(6,182,212,.08)" strokeWidth="0.5"/>
          <line x1="350" y1="30" x2="350" y2="430" stroke="rgba(6,182,212,.06)" strokeWidth="0.5"/>
          {/* Labels */}
          <text x="288" y="310" fill="#06b6d4" fontSize="9" fontFamily="'Space Mono',monospace" opacity=".8">ZIMBABWE</text>
          <text x="248" y="358" fill="#f97316" fontSize="8" fontFamily="'Space Mono',monospace" opacity=".7">GREAT DYKE</text>
        </g>
      </svg>

      {/* Floating telemetry panels */}
      <div style={{position:"absolute",top:40,right:-10,animation:"float 4s ease-in-out infinite"}} className="panel bc" style2={{borderRadius:8,padding:"10px 14px",background:"rgba(10,20,40,.9)",border:"1px solid rgba(6,182,212,.3)",borderRadius:8,padding:"10px 14px"}}>
        <div style={{fontSize:9,color:"#64748b",marginBottom:4}} className="mono">INSAR DEFORMATION</div>
        <div style={{fontSize:18,fontWeight:700,color:"#ef4444"}} className="orb">+12.3mm</div>
        <div style={{fontSize:9,color:"#ef4444"}} className="mono">SECTOR 4 — CRITICAL</div>
      </div>
      <div style={{position:"absolute",bottom:80,left:-20,animation:"float 5s ease-in-out infinite .8s"}} className="panel">
        <div style={{background:"rgba(10,20,40,.9)",border:"1px solid rgba(16,185,129,.3)",borderRadius:8,padding:"10px 14px"}}>
          <div style={{fontSize:9,color:"#64748b",marginBottom:4}} className="mono">AI CONFIDENCE</div>
          <div style={{fontSize:18,fontWeight:700,color:"#10b981"}} className="orb">94.2%</div>
          <div style={{fontSize:9,color:"#10b981"}} className="mono">MODEL v4.2 ACTIVE</div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  DATA TICKER                                                */
/* ─────────────────────────────────────────────────────────── */
function DataTicker() {
  const items = [...TICKER_ITEMS,...TICKER_ITEMS];
  return (
    <div style={{borderTop:"1px solid rgba(6,182,212,.15)",borderBottom:"1px solid rgba(6,182,212,.15)",background:"rgba(6,182,212,.03)",padding:"8px 0",overflow:"hidden",position:"relative"}}>
      <div style={{display:"flex",gap:60,whiteSpace:"nowrap",animation:"ticker 40s linear infinite"}}>
        {items.map((t,i)=>(
          <span key={i} className="mono" style={{fontSize:10,color:"rgba(6,182,212,.7)",letterSpacing:".12em",flexShrink:0}}>{t}</span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  COMMAND MAP                                                */
/* ─────────────────────────────────────────────────────────── */
function CommandMap() {
  const [activeLayer,setActiveLayer] = useState("insar");
  const [selectedMine,setSelectedMine] = useState(null);
  const [sliderYear,setSliderYear] = useState(2025);
  const layers = [
    {id:"insar",label:"InSAR Deformation",color:"#8b5cf6"},
    {id:"thermal",label:"Thermal Anomaly",color:"#f97316"},
    {id:"rainfall",label:"Rainfall",color:"#3b82f6"},
    {id:"seismic",label:"Seismic",color:"#ef4444"},
    {id:"illegal",label:"Illegal Mining",color:"#eab308"},
  ];
  const HEAT_ZONES = [
    {x:275,y:330,r:22,color:"rgba(239,68,68,.25)",stroke:"rgba(239,68,68,.5)"},
    {x:292,y:340,r:16,color:"rgba(249,115,22,.2)",stroke:"rgba(249,115,22,.4)"},
    {x:268,y:343,r:14,color:"rgba(249,115,22,.2)",stroke:"rgba(249,115,22,.4)"},
    {x:310,y:318,r:10,color:"rgba(234,179,8,.15)",stroke:"rgba(234,179,8,.3)"},
  ];
  return (
    <section id="map" style={{padding:"80px 0",position:"relative"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        {/* Header */}
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:16}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{width:3,height:24,background:"#06b6d4",borderRadius:2,boxShadow:"0 0 8px #06b6d4"}}/>
              <span className="tag" style={{color:"#06b6d4",background:"rgba(6,182,212,.1)",border:"1px solid rgba(6,182,212,.25)"}}>EO Command Center</span>
            </div>
            <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0"}}>Interactive Intelligence Map</h2>
            <p style={{color:"rgba(100,116,139,.8)",fontSize:14,marginTop:4}}>Real-time Earth Observation overlays · Zimbabwe Mining Corridor · Great Dyke</p>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            {layers.map(l=>(
              <button key={l.id} onClick={()=>setActiveLayer(l.id)} style={{padding:"6px 12px",borderRadius:4,border:`1px solid ${activeLayer===l.id?l.color:"rgba(255,255,255,.1)"}`,background:activeLayer===l.id?`rgba(${l.color.slice(1).match(/../g).map(x=>parseInt(x,16)).join(",")},0.15)`:"transparent",color:activeLayer===l.id?l.color:"rgba(148,163,184,.6)",fontSize:11,cursor:"pointer",transition:"all .2s",fontFamily:"'Exo 2',sans-serif"}}>
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:16}}>
          {/* Map */}
          <div className="panel glow-c" style={{borderRadius:12,border:"1px solid rgba(6,182,212,.2)",padding:4,position:"relative",overflow:"hidden"}}>
            <div className="scanline"/>
            <svg width="100%" viewBox="0 0 500 520" style={{display:"block"}}>
              <defs>
                <radialGradient id="heatRed" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity=".7"/>
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0"/>
                </radialGradient>
                <radialGradient id="heatOrange" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f97316" stopOpacity=".5"/>
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0"/>
                </radialGradient>
              </defs>
              {/* Ocean bg */}
              <rect width="500" height="520" fill="rgba(2,8,23,.8)"/>
              {/* Grid */}
              {[50,100,150,200,250,300,350,400,450].map(y=>(
                <line key={y} x1="0" y1={y} x2="500" y2={y} stroke="rgba(6,182,212,.04)" strokeWidth=".5"/>
              ))}
              {[50,100,150,200,250,300,350,400,450].map(x=>(
                <line key={x} x1={x} y1="0" x2={x} y2="520" stroke="rgba(6,182,212,.04)" strokeWidth=".5"/>
              ))}
              {/* Africa */}
              <path d={AFRICA} fill="rgba(6,30,60,.7)" stroke="rgba(6,182,212,.4)" strokeWidth="1.2"/>
              {/* Heat zones if layer active */}
              {(activeLayer==="insar"||activeLayer==="seismic")&&HEAT_ZONES.map((z,i)=>(
                <circle key={i} cx={z.x} cy={z.y} r={z.r*2} fill={z.color} style={{animation:`glow-pulse ${2+i*.4}s ease-in-out infinite`}}/>
              ))}
              {activeLayer==="thermal"&&(
                <g>
                  <ellipse cx="285" cy="335" rx="25" ry="18" fill="rgba(249,115,22,.2)" stroke="rgba(249,115,22,.3)" strokeWidth="1"/>
                  <ellipse cx="285" cy="335" rx="15" ry="10" fill="rgba(239,68,68,.3)" stroke="rgba(239,68,68,.4)" strokeWidth="1"/>
                  <circle cx="285" cy="335" r="5" fill="#ef4444" opacity=".8"/>
                </g>
              )}
              {activeLayer==="illegal"&&(
                <g>
                  {[[300,322,3],[272,330,2.5],[315,312,2]].map(([x,y,r],i)=>(
                    <g key={i}>
                      <circle cx={x} cy={y} r={r*5} fill="rgba(234,179,8,.1)" stroke="rgba(234,179,8,.3)" strokeWidth="1" style={{animation:`pulse-ring 2.5s ease-out infinite ${i*.4}s`}}/>
                      <circle cx={x} cy={y} r={r} fill="#eab308" opacity=".9"/>
                    </g>
                  ))}
                </g>
              )}
              {/* Zimbabwe */}
              <path d={ZIMBABWE} fill="rgba(6,182,212,.12)" stroke="#06b6d4" strokeWidth="1.5" style={{filter:"drop-shadow(0 0 5px rgba(6,182,212,.4))"}}/>
              {/* Great Dyke */}
              <path d={GREAT_DYKE} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 3" style={{filter:"drop-shadow(0 0 4px #f97316)"}}/>
              {/* Mine markers */}
              {MINES.map(m=>(
                <g key={m.id} style={{cursor:"pointer"}} onClick={()=>setSelectedMine(selectedMine?.id===m.id?null:m)}>
                  <circle cx={m.x} cy={m.y} r={selectedMine?.id===m.id?8:m.r} fill={RISK_COLORS[m.risk]} opacity=".9" style={{filter:`drop-shadow(0 0 ${selectedMine?.id===m.id?8:4}px ${RISK_COLORS[m.risk]})`}}/>
                  <circle cx={m.x} cy={m.y} r={m.r} fill="none" stroke={RISK_COLORS[m.risk]} strokeOpacity=".7" style={{animation:`pulse-ring ${1.5+m.id.charCodeAt(0)*.1}s ease-out infinite`}}/>
                  <text x={m.x+8} y={m.y+4} fill="rgba(200,214,229,.8)" fontSize="7.5" fontFamily="'Space Mono',monospace">{m.name}</text>
                </g>
              ))}
              {/* Compass */}
              <g transform="translate(460,470)">
                <circle r="18" fill="rgba(10,20,40,.8)" stroke="rgba(6,182,212,.3)" strokeWidth="1"/>
                <text x="0" y="-6" fill="#06b6d4" fontSize="8" textAnchor="middle" fontWeight="bold">N</text>
                <line x1="0" y1="-12" x2="0" y2="0" stroke="#06b6d4" strokeWidth="1.5"/>
                <line x1="0" y1="0" x2="0" y2="12" stroke="rgba(100,116,139,.4)" strokeWidth="1"/>
              </g>
              {/* Layer label */}
              <rect x="8" y="8" width="150" height="22" rx="3" fill="rgba(10,20,40,.8)" stroke="rgba(6,182,212,.2)" strokeWidth="1"/>
              <text x="14" y="23" fill="rgba(6,182,212,.8)" fontSize="9" fontFamily="'Space Mono',monospace">
                {layers.find(l=>l.id===activeLayer)?.label.toUpperCase()}
              </text>
              {/* Scale */}
              <line x1="20" y1="505" x2="90" y2="505" stroke="rgba(6,182,212,.4)" strokeWidth="1"/>
              <line x1="20" y1="500" x2="20" y2="510" stroke="rgba(6,182,212,.4)" strokeWidth="1"/>
              <line x1="90" y1="500" x2="90" y2="510" stroke="rgba(6,182,212,.4)" strokeWidth="1"/>
              <text x="55" y="516" fill="rgba(6,182,212,.5)" fontSize="7" textAnchor="middle" fontFamily="'Space Mono',monospace">200km</text>
            </svg>
          </div>

          {/* Right panel */}
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {/* Selected mine */}
            {selectedMine?(
              <div className="panel glow-c" style={{borderRadius:10,border:"1px solid rgba(6,182,212,.25)",padding:16,animation:"fade-in .3s ease-out"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div>
                    <div style={{fontSize:9,color:"#64748b",marginBottom:2}} className="mono">SELECTED SITE</div>
                    <div className="orb" style={{fontSize:14,fontWeight:700,color:"#e2e8f0"}}>{selectedMine.name}</div>
                  </div>
                  <span style={{padding:"2px 8px",borderRadius:3,fontSize:9}} className={`${selectedMine.risk}-badge`}>{selectedMine.risk.toUpperCase()}</span>
                </div>
                {[
                  ["Seismic Index","8.4/10"],["Deformation","+12.3mm"],["Stability","61%"],["Last Pass","2h ago"],
                ].map(([k,v])=>(
                  <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                    <span style={{fontSize:11,color:"rgba(100,116,139,.8)"}}>{k}</span>
                    <span className="mono" style={{fontSize:11,color:"#e2e8f0"}}>{v}</span>
                  </div>
                ))}
                <button className="btn-cyan" style={{width:"100%",marginTop:12,padding:"8px",borderRadius:6,fontSize:11}} onClick={()=>setSelectedMine(null)}>
                  Close Detail View
                </button>
              </div>
            ):(
              <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:16}}>
                <div style={{fontSize:9,color:"#64748b",marginBottom:12}} className="mono">MINE LEGEND — CLICK TO INSPECT</div>
                {MINES.map(m=>(
                  <div key={m.id} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,.04)",cursor:"pointer"}} onClick={()=>setSelectedMine(m)}>
                    <span style={{width:10,height:10,borderRadius:"50%",background:RISK_COLORS[m.risk],boxShadow:`0 0 6px ${RISK_COLORS[m.risk]}`,flexShrink:0}}/>
                    <span style={{fontSize:12,color:"#c8d6e5",flex:1}}>{m.name}</span>
                    <span style={{fontSize:9,padding:"1px 6px",borderRadius:2}} className={`${m.risk}-badge`}>{m.risk.toUpperCase()}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Satellite status */}
            <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:16}}>
              <div style={{fontSize:9,color:"#64748b",marginBottom:12}} className="mono">SATELLITE STATUS</div>
              {[
                {name:"ZimSat-1",status:"ACTIVE",next:"04:22",cov:"87%",color:"#10b981"},
                {name:"ZimSat-2",status:"ACTIVE",next:"06:45",cov:"71%",color:"#10b981"},
                {name:"Sentinel-1",status:"PASS",next:"01:18",cov:"94%",color:"#3b82f6"},
              ].map(s=>(
                <div key={s.name} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:s.color,boxShadow:`0 0 5px ${s.color}`,animation:"blink 2s ease-in-out infinite"}}/>
                    <span style={{fontSize:11,color:"#c8d6e5"}}>{s.name}</span>
                  </div>
                  <span className="mono" style={{fontSize:9,color:s.color}}>{s.next}</span>
                </div>
              ))}
            </div>

            {/* Timeline slider */}
            <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                <span style={{fontSize:9,color:"#64748b"}} className="mono">TIMELINE</span>
                <span style={{fontSize:9,color:"#06b6d4"}} className="mono">{sliderYear}</span>
              </div>
              <input type="range" min="2023" max="2026" value={sliderYear} onChange={e=>setSliderYear(+e.target.value)} style={{width:"100%",accentColor:"#06b6d4"}}/>
              <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
                <span className="mono" style={{fontSize:8,color:"rgba(100,116,139,.5)"}}>2023</span>
                <span className="mono" style={{fontSize:8,color:"rgba(100,116,139,.5)"}}>2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  AI RISK ENGINE                                             */
/* ─────────────────────────────────────────────────────────── */
const CT = {background:"transparent",fontSize:10,fontFamily:"'Space Mono',monospace",fill:"#64748b"};
const CG = {stroke:"rgba(6,182,212,.07)"};

function RiskEngine() {
  const [liveRisk,setLiveRisk] = useState(73);
  const [pulseIdx,setPulseIdx] = useState(0);
  useEffect(()=>{
    const t=setInterval(()=>{
      setLiveRisk(v=>Math.max(55,Math.min(95,v+(Math.random()-.45)*3)));
      setPulseIdx(p=>p+1);
    },2000);
    return()=>clearInterval(t);
  },[]);
  const riskGauges = [
    {label:"Mine Collapse",val:27,color:"#ef4444",icon:AlertTriangle},
    {label:"Tailings Dam",val:87,color:"#f97316",icon:Layers},
    {label:"Vibration Anomaly",val:62,color:"#eab308",icon:Activity},
    {label:"Illegal Mining",val:73,color:"#8b5cf6",icon:Eye},
    {label:"Infra Stress",val:45,color:"#3b82f6",icon:Zap},
    {label:"Slope Failure",val:38,color:"#10b981",icon:TrendingDown},
  ];
  const CustomTooltip=({active,payload,label})=>{
    if(!active||!payload?.length)return null;
    return(
      <div style={{background:"rgba(10,20,40,.95)",border:"1px solid rgba(6,182,212,.3)",borderRadius:6,padding:"8px 12px"}}>
        <div className="mono" style={{fontSize:10,color:"#64748b",marginBottom:4}}>{label}</div>
        {payload.map(p=>(
          <div key={p.dataKey} style={{fontSize:11,color:p.color,fontFamily:"'Space Mono',monospace"}}>{p.name}: {p.value}</div>
        ))}
      </div>
    );
  };
  return (
    <section id="risk" style={{padding:"80px 0",background:"rgba(0,5,15,.3)"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:32,flexWrap:"wrap",gap:16}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{width:3,height:24,background:"#8b5cf6",borderRadius:2,boxShadow:"0 0 8px #8b5cf6"}}/>
              <span className="tag" style={{color:"#8b5cf6",background:"rgba(139,92,246,.1)",border:"1px solid rgba(139,92,246,.25)"}}>AI Analytics Engine v4.2</span>
            </div>
            <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0"}}>Predictive Risk Intelligence</h2>
            <p style={{color:"rgba(100,116,139,.8)",fontSize:14,marginTop:4}}>Multi-modal AI fusing InSAR · IoT · ZimSat · Weather — 72-hour horizon</p>
          </div>
          <div className="panel" style={{borderRadius:8,border:"1px solid rgba(239,68,68,.3)",padding:"14px 20px",textAlign:"center"}}>
            <div style={{fontSize:9,color:"#64748b",marginBottom:4}} className="mono">COMPOSITE RISK INDEX</div>
            <div className="orb" style={{fontSize:36,fontWeight:900,color:"#f97316",transition:"all .4s",lineHeight:1}}>{liveRisk.toFixed(1)}</div>
            <div style={{fontSize:9,color:"#f97316",marginTop:4}} className="mono">ELEVATED</div>
          </div>
        </div>

        {/* Risk gauges */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:10,marginBottom:24}}>
          {riskGauges.map(g=>(
            <div key={g.label} className="panel" style={{borderRadius:8,border:`1px solid ${g.color}28`,padding:"14px 10px",textAlign:"center",transition:"all .3s"}}>
              <g.icon size={16} color={g.color} style={{margin:"0 auto 8px",display:"block"}}/>
              <div className="orb" style={{fontSize:22,fontWeight:700,color:g.color,lineHeight:1}}>{g.val}<span style={{fontSize:10}}>%</span></div>
              <div style={{fontSize:9,color:"rgba(100,116,139,.7)",marginTop:4,lineHeight:1.3}}>{g.label}</div>
              <div style={{marginTop:8,height:3,borderRadius:2,background:"rgba(255,255,255,.08)"}}>
                <div style={{height:"100%",borderRadius:2,background:g.color,width:`${g.val}%`,transition:"width 1s ease",boxShadow:`0 0 6px ${g.color}`}}/>
              </div>
            </div>
          ))}
        </div>

        {/* Charts grid */}
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16}}>
          {/* Risk trend area chart */}
          <div className="panel glow-c" style={{borderRadius:10,border:"1px solid rgba(6,182,212,.18)",padding:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div>
                <div className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>12-Month Risk Trend</div>
                <div style={{fontSize:11,color:"rgba(100,116,139,.7)",marginTop:2}}>Post-SIMORA deployment — measurable decline</div>
              </div>
              <div style={{display:"flex",gap:12}}>
                {[["Collapse","#ef4444"],["Tailings","#f97316"],["Illegal","#8b5cf6"]].map(([k,c])=>(
                  <div key={k} style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{width:8,height:2,background:c,borderRadius:1}}/>
                    <span style={{fontSize:10,color:"rgba(100,116,139,.8)"}}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={riskTrend} margin={{top:4,right:4,bottom:0,left:-20}}>
                <defs>
                  {[["c1","#ef4444"],["c2","#f97316"],["c3","#8b5cf6"]].map(([id,color])=>(
                    <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={.25}/>
                      <stop offset="95%" stopColor={color} stopOpacity={0}/>
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" {...CG}/>
                <XAxis dataKey="m" tick={CT}/>
                <YAxis tick={CT}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Area type="monotone" dataKey="collapse" name="Collapse" stroke="#ef4444" fill="url(#c1)" strokeWidth={1.5}/>
                <Area type="monotone" dataKey="tailings" name="Tailings" stroke="#f97316" fill="url(#c2)" strokeWidth={1.5}/>
                <Area type="monotone" dataKey="illegal" name="Illegal" stroke="#8b5cf6" fill="url(#c3)" strokeWidth={1.5}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Radar chart */}
          <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:20}}>
            <div style={{marginBottom:12}}>
              <div className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>Site Stability Matrix</div>
              <div style={{fontSize:11,color:"rgba(100,116,139,.7)",marginTop:2}}>Multi-factor risk radar</div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <RadarChart data={radarData} margin={{top:0,right:20,bottom:0,left:20}}>
                <PolarGrid stroke="rgba(6,182,212,.1)"/>
                <PolarAngleAxis dataKey="m" tick={{...CT,fill:"rgba(100,116,139,.8)"}}/>
                <PolarRadiusAxis tick={false} axisLine={false} domain={[0,100]}/>
                <Radar name="Zimplats" dataKey="A" stroke="#06b6d4" fill="#06b6d4" fillOpacity={.15}/>
                <Radar name="Mimosa" dataKey="B" stroke="#f97316" fill="#f97316" fillOpacity={.12}/>
                <Radar name="Unki" dataKey="C" stroke="#10b981" fill="#10b981" fillOpacity={.12}/>
                <Tooltip content={<CustomTooltip/>}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Seismic + bar charts */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:20}}>
            <div style={{marginBottom:12}}>
              <div className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>Seismic Activity — 24h</div>
              <div style={{fontSize:11,color:"rgba(100,116,139,.7)",marginTop:2}}>Great Dyke network · Magnitude & depth</div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={seismicData} margin={{top:4,right:4,bottom:0,left:-20}}>
                <CartesianGrid strokeDasharray="3 3" {...CG}/>
                <XAxis dataKey="h" tick={{...CT,fontSize:8}} interval={3}/>
                <YAxis tick={CT}/>
                <Tooltip content={<CustomTooltip/>}/>
                <ReferenceLine y={1.5} stroke="rgba(249,115,22,.4)" strokeDasharray="4 4"/>
                <Line type="monotone" dataKey="mag" name="Magnitude" stroke="#ef4444" strokeWidth={1.5} dot={false}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:20}}>
            <div style={{marginBottom:12}}>
              <div className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>73% Risk Reduction</div>
              <div style={{fontSize:11,color:"rgba(100,116,139,.7)",marginTop:2}}>Pre vs. post-SIMORA tailings incidents</div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={[
                {y:"2021",pre:18,post:18},{y:"2022",pre:24,post:22},{y:"2023",pre:31,post:19},
                {y:"2024",pre:38,post:12},{y:"2025",pre:42,post:8},{y:"2026",pre:45,post:5},
              ]} margin={{top:4,right:4,bottom:0,left:-20}}>
                <CartesianGrid strokeDasharray="3 3" {...CG}/>
                <XAxis dataKey="y" tick={CT}/>
                <YAxis tick={CT}/>
                <Tooltip content={<CustomTooltip/>}/>
                <Bar dataKey="pre" name="Without SIMORA" fill="rgba(239,68,68,.4)" radius={[2,2,0,0]}/>
                <Bar dataKey="post" name="With SIMORA" fill="rgba(16,185,129,.6)" radius={[2,2,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  ALERT SYSTEM                                               */
/* ─────────────────────────────────────────────────────────── */
function AlertSystem() {
  const [expanded,setExpanded] = useState(null);
  const [muted,setMuted] = useState(false);
  const levelStyles = {
    CRITICAL:{class:"critical-badge",bg:"rgba(239,68,68,.06)",border:"rgba(239,68,68,.35)"},
    HIGH:{class:"high-badge",bg:"rgba(249,115,22,.06)",border:"rgba(249,115,22,.3)"},
    MEDIUM:{class:"medium-badge",bg:"rgba(234,179,8,.05)",border:"rgba(234,179,8,.25)"},
  };
  return (
    <section id="alerts" style={{padding:"80px 0"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:32,flexWrap:"wrap",gap:16}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{width:3,height:24,background:"#ef4444",borderRadius:2,boxShadow:"0 0 8px #ef4444"}}/>
              <span className="tag" style={{color:"#ef4444",background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.3)"}}>Live Intelligence Feed</span>
            </div>
            <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0"}}>Real-Time Alert System</h2>
          </div>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <div style={{display:"flex",gap:8}}>
              {[["CRITICAL",1,"#ef4444"],["HIGH",2,"#f97316"],["MEDIUM",2,"#eab308"]].map(([l,c,col])=>(
                <div key={l} style={{padding:"4px 10px",borderRadius:4,background:`rgba(${col.slice(1).match(/../g).map(x=>parseInt(x,16)).join(",")},0.1)`,border:`1px solid ${col}44`}}>
                  <span style={{fontSize:9,color:col}} className="mono">{l}: {c}</span>
                </div>
              ))}
            </div>
            <button onClick={()=>setMuted(m=>!m)} className="btn-outline" style={{padding:"6px 14px",borderRadius:6,fontSize:11,display:"flex",alignItems:"center",gap:6}}>
              <Bell size={12}/> {muted?"Unmute":"Mute"}
            </button>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {ALERTS.map(a=>{
            const s=levelStyles[a.level];
            const isEx=expanded===a.id;
            return (
              <div key={a.id} onClick={()=>setExpanded(isEx?null:a.id)} style={{borderRadius:10,border:`1px solid ${s.border}`,background:s.bg,padding:"16px 20px",cursor:"pointer",transition:"all .25s",animation:a.level==="CRITICAL"?`shake 4s ease-in-out infinite ${a.id}s`:""}}>
                <div style={{display:"flex",alignItems:"center",gap:14}}>
                  {/* Blink indicator */}
                  <div style={{width:10,height:10,borderRadius:"50%",flexShrink:0,background:s.border.replace("0.35)","1)").replace("0.3)","1)").replace("0.25)","1)"),animation:a.level==="CRITICAL"?"blink 1s ease-in-out infinite":"none",boxShadow:`0 0 8px ${s.border.replace("0.35)","1)").replace("0.3)","1)").replace("0.25)","1)")}`}}/>
                  <span style={{fontSize:20}}>{a.icon}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
                      <span className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>{a.title}</span>
                      <span className={`tag ${a.level.toLowerCase()}-badge`}>{a.level}</span>
                    </div>
                    <div style={{fontSize:12,color:"rgba(100,116,139,.7)",marginTop:2}}>{a.loc}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div className="mono" style={{fontSize:9,color:"rgba(100,116,139,.6)"}}>{a.time}</div>
                    <div style={{display:"flex",alignItems:"center",gap:4,marginTop:4,justifyContent:"flex-end"}}>
                      <span style={{fontSize:9,color:"#10b981"}} className="mono">AI: {a.conf}%</span>
                      <ChevronDown size={12} color="rgba(100,116,139,.5)" style={{transform:isEx?"rotate(180deg)":"none",transition:"transform .2s"}}/>
                    </div>
                  </div>
                </div>
                {isEx&&(
                  <div style={{marginTop:14,paddingTop:14,borderTop:"1px solid rgba(255,255,255,.06)",display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,animation:"fade-in .25s ease-out"}}>
                    <div>
                      <div style={{fontSize:9,color:"#64748b",marginBottom:4}} className="mono">DETECTION DETAIL</div>
                      <div style={{fontSize:12,color:"rgba(200,214,229,.8)",lineHeight:1.6}}>{a.detail}</div>
                    </div>
                    <div>
                      <div style={{fontSize:9,color:"#64748b",marginBottom:4}} className="mono">AI RECOMMENDATION</div>
                      <div style={{fontSize:12,color:"rgba(200,214,229,.8)",lineHeight:1.6}}>{a.rec}</div>
                      <div style={{display:"flex",gap:8,marginTop:10}}>
                        <button className="btn-cyan" style={{padding:"5px 12px",borderRadius:4,fontSize:10,display:"flex",alignItems:"center",gap:4}}>
                          <Send size={10}/> Dispatch
                        </button>
                        <button className="btn-outline" style={{padding:"5px 12px",borderRadius:4,fontSize:10}}>
                          <Download size={10}/> Export PDF
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  INVESTOR INTELLIGENCE PANEL                                */
/* ─────────────────────────────────────────────────────────── */
function InvestorPanel() {
  const metrics = [
    {label:"ESG Compliance Score",val:"94.2",unit:"/100",trend:"+4.1",up:true,color:"#10b981"},
    {label:"Asset Protection Value",val:"$847M",unit:"",trend:"+12%",up:true,color:"#06b6d4"},
    {label:"Incident Prediction Rate",val:"93.7",unit:"%",trend:"+3.1%",up:true,color:"#8b5cf6"},
    {label:"Downtime Reduction",val:"68",unit:"%",trend:"+8%",up:true,color:"#3b82f6"},
    {label:"Annual Loss Prevented",val:"$2.1B",unit:"",trend:"",up:true,color:"#f97316"},
    {label:"Infrastructure Health",val:"87.4",unit:"/100",trend:"-1.2",up:false,color:"#eab308"},
  ];
  return (
    <section id="intelligence" style={{padding:"80px 0",background:"rgba(0,5,15,.3)"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{marginBottom:32}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <span style={{width:3,height:24,background:"#10b981",borderRadius:2,boxShadow:"0 0 8px #10b981"}}/>
            <span className="tag" style={{color:"#10b981",background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.25)"}}>Premium Intelligence</span>
          </div>
          <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0",marginBottom:8}}>Investor Intelligence Dashboard</h2>
          <p style={{color:"rgba(100,116,139,.8)",fontSize:14}}>Zimbabwe loses over <span style={{color:"#ef4444",fontWeight:600}}>$200M annually</span> to mining failures and illegal mining. SIMORA actively protects this value.</p>
        </div>

        {/* KPI grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:24}}>
          {metrics.map(m=>(
            <div key={m.label} className="panel glow-c" style={{borderRadius:10,border:"1px solid rgba(6,182,212,.15)",padding:20}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <span style={{fontSize:11,color:"rgba(100,116,139,.7)"}}>  {m.label}</span>
                {m.trend&&<span style={{fontSize:10,color:m.up?"#10b981":"#ef4444",display:"flex",alignItems:"center",gap:2}} className="mono">
                  {m.up?<TrendingUp size={10}/>:<TrendingDown size={10}/>}{m.trend}
                </span>}
              </div>
              <div style={{display:"flex",alignItems:"baseline",gap:4}}>
                <span className="orb" style={{fontSize:28,fontWeight:700,color:m.color,lineHeight:1}}>{m.val}</span>
                <span style={{fontSize:13,color:"rgba(100,116,139,.6)"}}>{m.unit}</span>
              </div>
              <div style={{marginTop:10,height:2,borderRadius:1,background:"rgba(255,255,255,.07)"}}>
                <div style={{height:"100%",borderRadius:1,background:m.color,width:"70%",boxShadow:`0 0 6px ${m.color}`}}/>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison block */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
          <div className="panel glow-r" style={{borderRadius:10,border:"1px solid rgba(239,68,68,.25)",padding:24}}>
            <div style={{fontSize:9,color:"#ef4444",marginBottom:8}} className="mono">◆ WITHOUT SIMORA</div>
            <div className="orb" style={{fontSize:22,fontWeight:700,color:"#ef4444",marginBottom:12}}>$200M+ Annual Losses</div>
            {["Undetected tailings failures","Illegal mining destroying $50M/yr","Late collapse warnings costing lives","Reactive insurance premiums","ESG non-compliance risks"].map(i=>(
              <div key={i} style={{display:"flex",gap:8,alignItems:"center",padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <X size={12} color="#ef4444"/><span style={{fontSize:12,color:"rgba(200,214,229,.7)"}}>{i}</span>
              </div>
            ))}
          </div>
          <div className="panel glow-g" style={{borderRadius:10,border:"1px solid rgba(16,185,129,.25)",padding:24}}>
            <div style={{fontSize:9,color:"#10b981",marginBottom:8}} className="mono">◆ WITH SIMORA</div>
            <div className="orb" style={{fontSize:22,fontWeight:700,color:"#10b981",marginBottom:12}}>$2.1B Value Protected</div>
            {["72-hour predictive failure warnings","Real-time illegal mining detection","ESG compliance monitoring","Infrastructure health scoring","Investor-grade risk reporting"].map(i=>(
              <div key={i} style={{display:"flex",gap:8,alignItems:"center",padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                <CheckCircle size={12} color="#10b981"/><span style={{fontSize:12,color:"rgba(200,214,229,.7)"}}>{i}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  EO DATA SOURCES                                            */
/* ─────────────────────────────────────────────────────────── */
function EOSources() {
  return (
    <section style={{padding:"80px 0"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{textAlign:"center",marginBottom:40}}>
          <span className="tag" style={{color:"#3b82f6",background:"rgba(59,130,246,.1)",border:"1px solid rgba(59,130,246,.25)"}}>Data Infrastructure</span>
          <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0",marginTop:12}}>Earth Observation Data Fusion</h2>
          <p style={{color:"rgba(100,116,139,.7)",fontSize:14,marginTop:8,maxWidth:500,margin:"8px auto 0"}}>Six independent data streams fused by AI into a single operational risk picture</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {EO_SOURCES.map(s=>(
            <div key={s.name} className="panel" style={{borderRadius:10,border:`1px solid ${s.color}28`,padding:20,transition:"all .25s",cursor:"default"}}>
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
                <div style={{width:40,height:40,borderRadius:8,background:`rgba(${s.color.slice(1).match(/../g).map(x=>parseInt(x,16)).join(",")},0.15)`,display:"flex",alignItems:"center",justifyContent:"center",border:`1px solid ${s.color}30`}}>
                  <s.icon size={18} color={s.color}/>
                </div>
                <div>
                  <div className="orb" style={{fontSize:13,fontWeight:600,color:"#e2e8f0"}}>{s.name}</div>
                  <div style={{fontSize:10,color:"rgba(100,116,139,.6)",marginTop:1}}>{s.sub}</div>
                </div>
              </div>
              <p style={{fontSize:12,color:"rgba(148,163,184,.8)",lineHeight:1.6,marginBottom:14}}>{s.desc}</p>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {s.stats.map(st=>(
                  <span key={st} style={{fontSize:9,padding:"2px 8px",borderRadius:3,background:`rgba(${s.color.slice(1).match(/../g).map(x=>parseInt(x,16)).join(",")},0.1)`,border:`1px solid ${s.color}30`,color:s.color}} className="mono">{st}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  IMPACT SECTION                                             */
/* ─────────────────────────────────────────────────────────── */
function ImpactSection() {
  const [counts,setCounts] = useState(IMPACT_STATS.map(()=>0));
  const ref = useRef(null);
  const animated = useRef(false);
  useEffect(()=>{
    const obs=new IntersectionObserver(([e])=>{
      if(e.isIntersecting&&!animated.current){
        animated.current=true;
        IMPACT_STATS.forEach((s,i)=>{
          const steps=60,dur=1800;
          let step=0;
          const t=setInterval(()=>{
            step++;
            setCounts(c=>{const n=[...c];n[i]=+(s.value*(step/steps)).toFixed(1);return n;});
            if(step>=steps)clearInterval(t);
          },dur/steps);
        });
      }
    },{threshold:.3});
    if(ref.current)obs.observe(ref.current);
    return()=>obs.disconnect();
  },[]);
  return (
    <section style={{padding:"80px 0",background:"rgba(0,5,15,.4)"}} ref={ref}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{textAlign:"center",marginBottom:48}}>
          <span className="tag" style={{color:"#06b6d4",background:"rgba(6,182,212,.1)",border:"1px solid rgba(6,182,212,.25)"}}>Real-World Impact</span>
          <h2 className="orb" style={{fontSize:28,fontWeight:700,color:"#e2e8f0",marginTop:12}}>SIMORA by the Numbers</h2>
          <p style={{color:"rgba(100,116,139,.7)",fontSize:14,marginTop:8}}>Built in partnership with <span style={{color:"#06b6d4",fontWeight:600}}>ZINGSA</span> — Zimbabwe National Geospatial and Space Agency</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {IMPACT_STATS.map((s,i)=>(
            <div key={s.label} className="panel glow-c" style={{borderRadius:12,border:"1px solid rgba(6,182,212,.15)",padding:28,textAlign:"center",animation:`count-up .6s ease-out ${i*.1}s both`}}>
              <div style={{width:48,height:48,borderRadius:12,background:`rgba(${s.color.slice(1).match(/../g).map(x=>parseInt(x,16)).join(",")},0.12)`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",border:`1px solid ${s.color}30`}}>
                <s.icon size={20} color={s.color}/>
              </div>
              <div className="orb" style={{fontSize:32,fontWeight:900,color:s.color,lineHeight:1,marginBottom:8}}>
                {counts[i].toLocaleString()}{s.suffix}
              </div>
              <div style={{fontSize:13,color:"rgba(100,116,139,.8)"}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  ABOUT SECTION                                              */
/* ─────────────────────────────────────────────────────────── */
function AboutSection() {
  return (
    <section id="about" style={{padding:"80px 0"}}>
      <div style={{maxWidth:1400,margin:"0 auto",padding:"0 24px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center"}}>
          <div>
            <span className="tag" style={{color:"#8b5cf6",background:"rgba(139,92,246,.1)",border:"1px solid rgba(139,92,246,.25)"}}>About SIMORA</span>
            <h2 className="orb" style={{fontSize:32,fontWeight:700,color:"#e2e8f0",marginTop:16,marginBottom:16,lineHeight:1.2}}>
              Protecting Africa's<br/><span style={{color:"#06b6d4"}}>Mining Future</span>
            </h2>
            <p style={{fontSize:14,color:"rgba(148,163,184,.85)",lineHeight:1.8,marginBottom:20}}>
              SIMORA is Africa's first AI-powered Earth Observation platform purpose-built for the mining sector. We combine satellite imagery, ground sensor networks, and advanced machine learning to predict and prevent mining disasters before they claim lives or destroy infrastructure.
            </p>
            <p style={{fontSize:14,color:"rgba(148,163,184,.85)",lineHeight:1.8,marginBottom:28}}>
              Built in partnership with ZINGSA and designed to serve governments, mining companies, insurers, and ESG investors — SIMORA transforms raw satellite data into actionable intelligence that saves lives and protects capital.
            </p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
              {[
                {title:"Mission",text:"Protect miners, infrastructure, and ecosystems through predictive Earth Observation intelligence.",color:"#06b6d4"},
                {title:"Vision",text:"Become Africa's leading mining risk intelligence platform, covering 54 nations by 2030.",color:"#10b981"},
              ].map(b=>(
                <div key={b.title} className="panel" style={{borderRadius:8,border:`1px solid ${b.color}28`,padding:16}}>
                  <div className="orb" style={{fontSize:12,color:b.color,marginBottom:8,fontWeight:600}}>{b.title}</div>
                  <p style={{fontSize:12,color:"rgba(148,163,184,.8)",lineHeight:1.6}}>{b.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {[
              {icon:Globe,title:"Pan-African Coverage",desc:"Monitoring 127 active mines across 12 countries with planned expansion to all 54 African nations."},
              {icon:Cpu,title:"AI-First Architecture",desc:"15-model ensemble with 93.7% accuracy. Continuously learning from new EO data and ground truth incidents."},
              {icon:Shield,title:"Government-Grade Security",desc:"ISO 27001 certified. Deployed on sovereign cloud infrastructure compliant with Zimbabwe data laws."},
              {icon:Award,title:"Africa EO Challenge 2026",desc:"Finalist — competing to represent Zimbabwe at the International Astronautical Congress, Milan 2026."},
            ].map(f=>(
              <div key={f.title} className="panel" style={{borderRadius:10,border:"1px solid rgba(255,255,255,.07)",padding:16,display:"flex",gap:14,alignItems:"flex-start"}}>
                <div style={{width:36,height:36,borderRadius:8,background:"rgba(6,182,212,.1)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,border:"1px solid rgba(6,182,212,.2)"}}>
                  <f.icon size={16} color="#06b6d4"/>
                </div>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:"#e2e8f0",marginBottom:4}}>{f.title}</div>
                  <p style={{fontSize:12,color:"rgba(100,116,139,.8)",lineHeight:1.5}}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  AI CHATBOT — ARIA                                          */
/* ─────────────────────────────────────────────────────────── */
function ChatBot() {
  const [open,setOpen] = useState(false);
  const [msgs,setMsgs] = useState([{role:"assistant",content:"Hello, I'm **ARIA** — SIMORA's AI Risk Intelligence Assistant. I can help you analyze mining risk data, interpret EO insights, and provide actionable recommendations. What would you like to know?"}]);
  const [input,setInput] = useState("");
  const [loading,setLoading] = useState(false);
  const endRef = useRef(null);
  const SYSTEM = "You are ARIA (AI Risk Intelligence Assistant), the embedded intelligence agent for SIMORA — Satellite Intelligence for Mining Operations, Risk & Analytics. SIMORA is an Earth Observation platform for predicting mining disasters, illegal mining, and tailings dam failures in Africa, particularly Zimbabwe's Great Dyke corridor. You are concise, professional, and data-driven. Reference specific metrics: 93.7% AI accuracy, 12 mines monitored on Great Dyke, 850 IoT sensors, ZimSat-1/2 satellites, InSAR deformation data, 73% risk reduction post-deployment. Always respond in 2-4 sentences unless more detail is needed. Format key numbers in bold.";
  useEffect(()=>{if(open)endRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,open]);
  const send = useCallback(async()=>{
    if(!input.trim()||loading)return;
    const userMsg={role:"user",content:input.trim()};
    setMsgs(m=>[...m,userMsg]);
    setInput("");
    setLoading(true);
    try{
      const r=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",
          max_tokens:1000,
          system:SYSTEM,
          messages:[...msgs,userMsg].filter(m=>m.role!=="assistant"||msgs.indexOf(m)>0?true:false).map(m=>({role:m.role,content:m.content}))
        })
      });
      const d=await r.json();
      const text=d.content?.find(c=>c.type==="text")?.text||"Unable to fetch response.";
      setMsgs(m=>[...m,{role:"assistant",content:text}]);
    }catch(e){
      setMsgs(m=>[...m,{role:"assistant",content:"Network error — please check connection."}]);
    }finally{setLoading(false);}
  },[input,msgs,loading]);

  const quickQ = ["What is the current risk level?","Explain InSAR deformation","Tailings dam alert summary","How does SIMORA detect illegal mining?"];
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:200}}>
      {open&&(
        <div className="panel-dark" style={{position:"absolute",bottom:64,right:0,width:340,height:480,borderRadius:14,border:"1px solid rgba(6,182,212,.3)",boxShadow:"0 8px 40px rgba(0,0,0,.7)",display:"flex",flexDirection:"column",overflow:"hidden",animation:"slide-r .3s ease-out"}}>
          {/* Header */}
          <div style={{padding:"14px 16px",borderBottom:"1px solid rgba(6,182,212,.15)",background:"rgba(6,182,212,.06)",display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,borderRadius:8,background:"linear-gradient(135deg,#06b6d4,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Cpu size={14} color="#fff"/>
            </div>
            <div style={{flex:1}}>
              <div className="orb" style={{fontSize:12,fontWeight:700,color:"#06b6d4"}}>ARIA</div>
              <div style={{fontSize:9,color:"rgba(100,116,139,.7)"}} className="mono">AI Risk Intelligence Assistant</div>
            </div>
            <div style={{width:7,height:7,borderRadius:"50%",background:"#10b981",boxShadow:"0 0 6px #10b981",animation:"blink 2s ease-in-out infinite"}}/>
            <button onClick={()=>setOpen(false)} style={{background:"none",border:"none",cursor:"pointer",color:"rgba(100,116,139,.6)",marginLeft:4}}>
              <X size={14}/>
            </button>
          </div>
          {/* Messages */}
          <div style={{flex:1,overflowY:"auto",padding:"12px",display:"flex",flexDirection:"column",gap:8}}>
            {msgs.map((m,i)=>(
              <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
                <div style={{maxWidth:"85%",padding:"8px 12px",borderRadius:m.role==="user"?"8px 8px 0 8px":"8px 8px 8px 0",background:m.role==="user"?"rgba(6,182,212,.2)":"rgba(255,255,255,.05)",border:`1px solid ${m.role==="user"?"rgba(6,182,212,.3)":"rgba(255,255,255,.07)"}`,fontSize:12,color:"#c8d6e5",lineHeight:1.55}}>
                  {m.content.split("**").map((t,j)=>j%2===1?<strong key={j} style={{color:"#06b6d4"}}>{t}</strong>:<span key={j}>{t}</span>)}
                </div>
              </div>
            ))}
            {loading&&<div style={{display:"flex",gap:4,padding:"8px 12px"}}>
              {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"rgba(6,182,212,.6)",animation:`blink 1.2s ease-in-out infinite ${i*.2}s`}}/>)}
            </div>}
            <div ref={endRef}/>
          </div>
          {/* Quick questions */}
          <div style={{padding:"6px 10px",borderTop:"1px solid rgba(255,255,255,.05)",display:"flex",gap:4,flexWrap:"wrap"}}>
            {quickQ.map(q=>(
              <button key={q} onClick={()=>{setInput(q);}} style={{fontSize:9,padding:"2px 8px",borderRadius:3,background:"rgba(6,182,212,.08)",border:"1px solid rgba(6,182,212,.2)",color:"rgba(6,182,212,.8)",cursor:"pointer",fontFamily:"'Exo 2',sans-serif"}}>
                {q}
              </button>
            ))}
          </div>
          {/* Input */}
          <div style={{padding:"10px 12px",borderTop:"1px solid rgba(6,182,212,.15)",display:"flex",gap:8,alignItems:"center"}}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask ARIA anything..." style={{flex:1,background:"rgba(255,255,255,.06)",border:"1px solid rgba(6,182,212,.2)",borderRadius:6,padding:"7px 10px",color:"#c8d6e5",fontSize:12,outline:"none",fontFamily:"'Exo 2',sans-serif"}}/>
            <button onClick={send} disabled={loading||!input.trim()} className="btn-cyan" style={{width:32,height:32,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,padding:0,opacity:loading||!input.trim()?.5:1}}>
              <Send size={13}/>
            </button>
          </div>
        </div>
      )}
      <button onClick={()=>setOpen(o=>!o)} style={{width:52,height:52,borderRadius:"50%",background:"linear-gradient(135deg,#06b6d4,#3b82f6)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 24px rgba(6,182,212,.5)",transition:"all .25s",transform:open?"scale(0.9)":"scale(1)"}}>
        {open?<X size={20} color="#fff"/>:<MessageSquare size={20} color="#fff"/>}
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  FOOTER                                                     */
/* ─────────────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{borderTop:"1px solid rgba(6,182,212,.1)",background:"rgba(0,3,10,.8)",padding:"32px 24px",textAlign:"center"}}>
      <div style={{maxWidth:1400,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:16}}>
          <div style={{width:28,height:28,borderRadius:6,background:"linear-gradient(135deg,#06b6d4,#3b82f6)",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Satellite size={14} color="#fff"/>
          </div>
          <span className="orb" style={{fontSize:16,fontWeight:700,color:"#06b6d4",letterSpacing:".12em"}}>SIMORA</span>
        </div>
        <p className="mono" style={{fontSize:10,color:"rgba(100,116,139,.5)",letterSpacing:".1em"}}>
          SATELLITE INTELLIGENCE FOR MINING OPERATIONS, RISK &amp; ANALYTICS
        </p>
        <p style={{fontSize:11,color:"rgba(100,116,139,.4)",marginTop:8}}>
          Africa Earth Observation Challenge 2026 · Built in partnership with ZINGSA · Zimbabwe
        </p>
        <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:16,flexWrap:"wrap"}}>
          {["InSAR","ZimSat-1","ZimSat-2","IoT Sensors","AI Engine","Rainfall Fusion"].map(t=>(
            <span key={t} className="tag" style={{color:"rgba(6,182,212,.4)",background:"rgba(6,182,212,.04)",border:"1px solid rgba(6,182,212,.1)"}}>{t}</span>
          ))}
        </div>
        <p className="mono" style={{fontSize:9,color:"rgba(100,116,139,.3)",marginTop:16}}>
          © 2026 SIMORA Intelligence Systems · ALL DATA SIMULATED FOR DEMONSTRATION
        </p>
      </div>
    </footer>
  );
}

/* ─────────────────────────────────────────────────────────── */
/*  MAIN APP                                                   */
/* ─────────────────────────────────────────────────────────── */
export default function SIMORA() {
  const [activeSection,setActiveSection] = useState("overview");
  const sectionRefs = useRef({});

  const scrollTo = useCallback((id)=>{
    setActiveSection(id);
    const el=document.getElementById(id);
    if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
  },[]);

  useEffect(()=>{
    const obs=new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting)setActiveSection(e.target.id);});
    },{rootMargin:"-30% 0px -60% 0px"});
    ["overview","map","risk","alerts","intelligence","about"].forEach(id=>{
      const el=document.getElementById(id);
      if(el)obs.observe(el);
    });
    return()=>obs.disconnect();
  },[]);

  return (
    <div style={{minHeight:"100vh",background:"#020817",color:"#c8d6e5",fontFamily:"'Exo 2',sans-serif"}}>
      <GlobalStyles/>
      <NavBar activeSection={activeSection} alertCount={2} onNav={scrollTo}/>
      <DataTicker/>
      <HeroSection onNav={scrollTo}/>
      <CommandMap/>
      <RiskEngine/>
      <AlertSystem/>
      <InvestorPanel/>
      <EOSources/>
      <ImpactSection/>
      <AboutSection/>
      <Footer/>
      <ChatBot/>
    </div>
  );
}
