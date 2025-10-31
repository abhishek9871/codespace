// Simple prediction engine using historical cycle lengths
function analyzePeriods(periods) {
  if (!periods || periods.length === 0) return null;
  const dates = periods.map(p => new Date(p.start_date));
  const cycles = [];
  for (let i = 1; i < dates.length; i++) {
    const diff = Math.round((dates[i] - dates[i-1]) / (1000*60*60*24));
    cycles.push(diff);
  }
  const avgCycle = cycles.length ? Math.round(cycles.reduce((a,b)=>a+b,0)/cycles.length) : 28;
  const avgPeriodLen = Math.round(periods.reduce((a,p)=>a+p.length,0)/periods.length);
  const last = dates[dates.length-1];
  const nextStart = new Date(last);
  nextStart.setDate(last.getDate() + avgCycle);
  const ovulation = new Date(nextStart);
  ovulation.setDate(nextStart.getDate() - 14);
  const fertileStart = new Date(ovulation); fertileStart.setDate(ovulation.getDate() - 5);
  const fertileEnd = new Date(ovulation); fertileEnd.setDate(ovulation.getDate() + 1);
  return {
    avgCycle, avgPeriodLen,
    nextPeriodStart: nextStart.toISOString().slice(0,10),
    fertileWindow: [
      fertileStart.toISOString().slice(0,10),
      fertileEnd.toISOString().slice(0,10)
    ],
    ovulation: ovulation.toISOString().slice(0,10),
    confidence: Math.max(50, Math.min(95, 80 - (cycles.length ? (cycles.reduce((a,b)=>a+Math.abs(b-avgCycle),0)/cycles.length) : 0)))
  };
}

module.exports = { analyzePeriods };
