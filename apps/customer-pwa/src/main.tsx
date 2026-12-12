import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";
import { useEffect, useState } from "react";
import type { Gym, Plan } from "@fitpass/shared";
import { getPlans, searchGyms } from "./api/client";

function App() {
  const [city, setCity] = useState<"Hyderabad" | "Warangal">("Hyderabad");
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  useEffect(() => {
    void searchGyms(city).then(setGyms).catch(() => setGyms([]));
    void getPlans(city).then(setPlans).catch(() => setPlans([]));
  }, [city]);
  return (
    <main>
      <header><div className="brand">Fit<span>Pass</span></div><button>Account</button></header>
      <section className="hero"><p>Move freely across Telangana</p><h1>One membership. <strong>Every workout.</strong></h1><div className="search"><select aria-label="City" value={city} onChange={event => setCity(event.target.value as "Hyderabad" | "Warangal")}><option>Hyderabad</option><option>Warangal</option></select></div></section>
      <section><h2>Nearby gyms</h2><div className="cards">{gyms.map(gym => <article key={gym.id}><span className="gym-mark">FIT</span><h3>{gym.name}</h3><p>{gym.area} · {gym.city}</p><small>{gym.facilities.join(" · ")}</small></article>)}</div></section>
      <section><h2>Membership plans</h2><div className="cards">{plans.map(plan => <article key={plan.duration}><h3>{plan.name}</h3><button>Choose plan</button></article>)}</div></section>
    </main>
  );
}
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
