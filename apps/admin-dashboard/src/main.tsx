import React, { useEffect, useState } from "react"; import ReactDOM from "react-dom/client"; import "./styles.css"; import { activateGym, getPartnerApplications } from "./api/client";
function App(){
 const [partnerApplications,setPartnerApplications]=useState<any[]>([]);
 const load=()=>void getPartnerApplications().then(setPartnerApplications).catch(()=>setPartnerApplications([]));
 useEffect(load,[]);
 return <main><aside><b>FitPass Admin</b><nav><a className="active">Overview</a><a>Partner verification</a><a>Subscriptions</a><a>Audit logs</a></nav></aside><section><header><div><p>Platform operations</p><h1>Good morning</h1></div><button>Export report</button></header><div className="stats"><article><span>Active subscriptions</span><strong>—</strong></article><article><span>Approved gyms</span><strong>{partnerApplications.filter(g=>g.status==="approved").length}</strong></article><article><span>Today’s visits</span><strong>—</strong></article></div><div className="panel"><h2>Partner applications</h2>{partnerApplications.map(g=><div className="row" key={g.id}><strong>{g.name}</strong><span>{g.city}</span><span className="badge">{g.status}</span><button onClick={()=>void activateGym(g.id).then(load)}>Activate</button></div>)}</div></section></main>}
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
