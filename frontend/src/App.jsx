import React, {useState, useEffect} from 'react';
import API, { setToken } from './api';
import Dashboard from './components/Dashboard';

function App(){
  const [token, setTok] = useState(localStorage.getItem('token')||'');
  const [user, setUser] = useState(null);

  useEffect(()=> {
    if(token){ setToken(token); setUser({}); }
  }, [token]);

  async function login(e){
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    const res = await API.post('/auth/login',{email,password});
    localStorage.setItem('token', res.data.token);
    setTok(res.data.token);
    setUser(res.data.user);
  }
  async function register(e){
    e.preventDefault();
    const email = e.target.remail.value;
    const password = e.target.rpassword.value;
    const res = await API.post('/auth/register',{email,password});
    localStorage.setItem('token', res.data.token);
    setTok(res.data.token);
    setUser(res.data.user);
  }

  if (!token) return (
    <div style={{padding:20}}>
      <h2>Sign in</h2>
      <form onSubmit={login}>
        <input name="email" placeholder="email"/><br/>
        <input name="password" type="password" placeholder="password"/><br/>
        <button>Sign in</button>
      </form>
      <h3>Register</h3>
      <form onSubmit={register}>
        <input name="remail" placeholder="email"/><br/>
        <input name="rpassword" type="password" placeholder="password"/><br/>
        <button>Register</button>
      </form>
    </div>
  );

  return <Dashboard />;
}
export default App;
