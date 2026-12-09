import React, { useId } from 'react';

const colors = ['#aaa381', '#94a49d', '#ba9d8c', '#a49eb1', '#83a0b2'];

export function Curve({ forecast, selected }) {
  const gradientId = useId();
  const width = 560;
  const height = 198;
  const left = 35;
  const top = 14;
  const bottom = 166;
  const maximum = Math.max(20, Math.ceil(Math.max(...selected.flatMap(item => item.sales), ...forecast.weeks) / 20) * 20);
  const x = week => left + (width - left - 16) * week / 7;
  const y = value => bottom - (bottom - top) * value / maximum;
  const line = series => series.map((value, index) => `${index ? 'L' : 'M'}${x(index)},${y(value)}`).join(' ');
  return <svg className="curve" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weekly unit forecast with selected comparable sales curves">
    <defs><linearGradient id={gradientId} x1="0%" x2="0%" y1="0%" y2="100%"><stop stopColor="#648439" stopOpacity=".18"/><stop offset="1" stopColor="#648439" stopOpacity=".015"/></linearGradient></defs>
    {[0, .25, .5, .75, 1].map(tick => <g key={tick}>
      <text x="22" y={y(maximum * tick) + 4} textAnchor="end">{Math.round(maximum * tick)}</text>
      <path d={`M${left} ${y(maximum * tick)} H${width - 16}`} stroke="#e6e9df" strokeDasharray={tick ? '4 4' : undefined}/>
    </g>)}
    <path d={`${line(forecast.weeks)} L${x(7)},${bottom}H${x(0)}Z`} fill={`url(#${gradientId})`}/>
    {selected.map((item, index) => <path key={item.id} d={line(item.sales)} fill="none" stroke={colors[index]} strokeWidth="1.25" opacity=".62" strokeDasharray="4 3"><title>{item.name}</title></path>)}
    <path d={line(forecast.weeks)} fill="none" stroke="#426924" strokeWidth="2.8" strokeLinejoin="round"/>
    {forecast.weeks.map((value, index) => <g key={index}>
      <circle cx={x(index)} cy={y(value)} r="3.3" stroke="#fff" strokeWidth="1.4" fill="#426924"><title>Week {index + 1} · {value.toFixed(1)} units</title></circle>
      <text x={x(index)} y="188" textAnchor="middle">W{index + 1}</text>
    </g>)}
  </svg>;
}
