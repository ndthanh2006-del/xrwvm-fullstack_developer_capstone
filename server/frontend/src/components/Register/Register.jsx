import React, {useState} from "react";
import {Link, useNavigate} from "react-router-dom";

export default function Register() {
  const [form,setForm] = useState({userName:"",firstName:"",lastName:"",email:"",password:""});
  const navigate = useNavigate();
  function change(e) {setForm({...form,[e.target.name]:e.target.value});}
  async function submit(e) {
    e.preventDefault();
    const res = await fetch("/djangoapp/registration",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
    const data = await res.json();
    if (res.ok) {alert("Account created. Please log in.");navigate("/login");}
    else alert(data.status||"Registration failed.");
  }
  return <><header className="topbar"><Link className="brand" to="/">AutoReview</Link><nav><Link to="/dealers">Dealerships</Link><Link to="/login">Login</Link></nav></header>
    <main className="form-card"><h1>Create your account</h1><form onSubmit={submit}>
      <label>Username<input name="userName" required value={form.userName} onChange={change}/></label>
      <label>First Name<input name="firstName" required value={form.firstName} onChange={change}/></label>
      <label>Last Name<input name="lastName" required value={form.lastName} onChange={change}/></label>
      <label>Email<input name="email" type="email" required value={form.email} onChange={change}/></label>
      <label>Password<input name="password" type="password" minLength="8" required value={form.password} onChange={change}/></label>
      <button className="primary">Register</button></form><p>Already registered? <Link to="/login">Login</Link></p></main></>;
}
