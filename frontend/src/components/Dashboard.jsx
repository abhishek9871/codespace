import React, {useEffect, useState} from 'react';
import API from '../api';

export default function Dashboard(){
  const [periods, setPeriods] = useState([]);
  const [pred, setPred] = useState(null);

  useEffect(()=>{ fetchAll(); },[]);

  async function fetchAll(){
    const p = await API.get('/periods'); setPeriods(p.data);
    const pr = await API.get('/periods/predict'); setPred(pr.data.prediction);
  }

  async function add(e){
    e.preventDefault();
    const sd = e.target.start_date.value;
    const length = Number(e.target.length.value);
    await API.post('/periods',{start_date:sd, length});
    e.target.reset(); fetchAll();
  }

  async function exportCSV(){
    const res = await API.get('/periods/export',{ responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a'); a.href = url; a.download = 'periods.csv'; a.click();
  }

  return (
    <div style={{padding:20}}>
      <h2>Dashboard</h2>
      {pred && <div>
        <strong>Next period:</strong> {pred.nextPeriodStart} (avg cycle {pred.avgCycle}d) <br/>
        <strong>Fertile window:</strong> {pred.fertileWindow[0]} → {pred.fertileWindow[1]} (ovulation {pred.ovulation})
      </div>}
      <h3>Add period</h3>
      <form onSubmit={add}>
        <input name="start_date" type="date" required />
        <input name="length" type="number" placeholder="length days" defaultValue={5}/>
        <button>Add</button>
      </form>
      <button onClick={exportCSV}>Export CSV</button>
      <h3>History</h3>
      <ul>
        {periods.map(p=> <li key={p.id}>{p.start_date} — {p.length}d</li>)}
      </ul>
    </div>
  );
}
