import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import Register from "./components/Register/Register";
import "./index.css";

const API = "/djangoapp";

function Header() {
  const [username, setUsername] = useState(sessionStorage.getItem("username") || "");
  async function logout() {
    await fetch(API + "/logout");
    sessionStorage.clear();
    setUsername("");
    window.location.href = "/";
  }
  return <header className="topbar">
    <Link className="brand" to="/">AutoReview</Link>
    <nav><Link to="/dealers">Dealerships</Link><a href="http://127.0.0.1:8000/about/">About</a><a href="http://127.0.0.1:8000/contact/">Contact</a>
      {username ? <><span className="user">{username}</span><button onClick={logout}>Logout</button></> :
      <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
    </nav>
  </header>;
}

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault();
    const res = await fetch(API + "/login", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({userName:username,password})});
    const data = await res.json();
    if (res.ok && data.status === "Authenticated") {
      sessionStorage.setItem("username", data.userName);
      navigate("/dealers");
    } else alert("Login failed. Check your username and password.");
  }
  return <><Header/><main className="form-card"><h1>Welcome back</h1><form onSubmit={submit}>
    <label>Username<input required value={username} onChange={e=>setUsername(e.target.value)}/></label>
    <label>Password<input required type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <button className="primary">Login</button></form><p>New here? <Link to="/register">Create an account</Link></p></main></>;
}

function Dealers() {
  const [dealers, setDealers] = useState([]);
  const [state, setState] = useState("");
  useEffect(() => {fetch(API+"/get_dealers").then(r=>r.json()).then(d=>setDealers(d.dealers||[]));}, []);
  const states = [...new Set(dealers.map(d=>d.state))].sort();
  const shown = state ? dealers.filter(d=>d.state===state) : dealers;
  return <><Header/><main className="page"><h1>Find a dealership</h1><p>Browse dealerships and read customer experiences.</p>
    <label className="filter">Filter by state <select value={state} onChange={e=>setState(e.target.value)}><option value="">All states</option>{states.map(s=><option key={s}>{s}</option>)}</select></label>
    <div className="dealer-grid">{shown.map(d=><article className="dealer-card" key={d.id}><small>DEALER #{d.id}</small><h2><Link to={"/dealer/"+d.id}>{d.full_name}</Link></h2><p>{d.city}, {d.state}</p><p>{d.address}, {d.zip}</p><Link className="text-link" to={"/dealer/"+d.id}>View reviews →</Link>
      {sessionStorage.getItem("username") && <Link className="text-link" to={"/postreview/"+d.id}>Write a review</Link>}</article>)}</div>
    {!shown.length && <p>No dealerships found.</p>}
  </main></>;
}

function DealerDetail() {
  const {id} = useParams();
  const [dealer,setDealer] = useState(null);
  const [reviews,setReviews] = useState([]);
  useEffect(() => {
    fetch(API+"/dealer/"+id).then(r=>r.json()).then(d=>setDealer(d.dealer?.[0]||null));
    fetch(API+"/reviews/dealer/"+id).then(r=>r.json()).then(d=>setReviews(d.reviews||[]));
  }, [id]);
  return <><Header/><main className="page">{dealer ? <><small>DEALERSHIP #{dealer.id}</small><h1>{dealer.full_name}</h1><p>{dealer.address}, {dealer.city}, {dealer.state} {dealer.zip}</p>
    {sessionStorage.getItem("username") && <Link className="primary inline" to={"/postreview/"+id}>Post a review</Link>}
    <h2 className="section-title">Customer reviews</h2>{reviews.length ? <div className="review-grid">{reviews.map((r,i)=><article className="review-card" key={r.id||i}><span className={"sentiment "+r.sentiment}>{r.sentiment||"review"}</span><p>{r.review}</p><small>{r.name} · {r.car_make} {r.car_model} {r.car_year}</small></article>)}</div>:<p>No reviews yet.</p>}</> : <p>Loading dealership…</p>}</main></>;
}

function PostReview() {
  const {id} = useParams();
  const navigate = useNavigate();
  const [cars,setCars] = useState([]);
  const [review,setReview] = useState("");
  const [date,setDate] = useState("");
  const [car,setCar] = useState("");
  const [year,setYear] = useState("2023");
  useEffect(() => {fetch(API+"/get_cars").then(r=>r.json()).then(d=>setCars(d.CarModels||[]));}, []);
  async function submit(e) {
    e.preventDefault();
    if (!sessionStorage.getItem("username")) {navigate("/login"); return;}
    const [make,model] = car.split("::");
    const res = await fetch(API+"/add_review", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:sessionStorage.getItem("username"),dealership:id,review,purchase:true,purchase_date:date,car_make:make,car_model:model,car_year:year})});
    const data = await res.json();
    if (res.ok) {alert("Review submitted! Sentiment: "+data.sentiment); navigate("/dealer/"+id);}
    else alert(data.status||"Could not submit review.");
  }
  return <><Header/><main className="form-card wide"><h1>Write a dealership review</h1><form onSubmit={submit}>
    <label>Your review<textarea required rows="5" value={review} onChange={e=>setReview(e.target.value)} placeholder="Tell us about your experience"/></label>
    <label>Purchase date<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label>Car make and model<select required value={car} onChange={e=>setCar(e.target.value)}><option value="">Choose a car</option>{cars.map((c,i)=><option key={i} value={c.CarMake+"::"+c.CarModel}>{c.CarMake} {c.CarModel}</option>)}</select></label>
    <label>Car year<input required type="number" min="1990" max="2026" value={year} onChange={e=>setYear(e.target.value)}/></label>
    <button className="primary">Post Review</button></form></main></>;
}

function Home() {
  return <><Header/><main className="hero"><div><p className="eyebrow">YOUR NEXT DRIVE STARTS HERE</p><h1>Find the right dealership.<br/>Hear from real customers.</h1><p>Explore dealership information and customer reviews before you make your next move.</p><Link className="primary inline" to="/dealers">Explore dealerships</Link></div><img src="/static/car_dealership.jpg" alt="Car dealership"/></main></>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Home/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
    <Route path="/dealers" element={<Dealers/>}/><Route path="/dealer/:id" element={<DealerDetail/>}/><Route path="/postreview/:id" element={<PostReview/>}/>
    <Route path="*" element={<Home/>}/>
  </Routes>;
}
