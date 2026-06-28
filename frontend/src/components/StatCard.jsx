import React from 'react';

export default function StatCard({ title, value, subtitle, icon }) {
  return (
    <div className="simple-stat-card">
      <div className="card-lbl-row">
        <span className="card-lbl">{title}</span>
        {icon}
      </div>
      <h3>{value}</h3>
      {subtitle && <span className="trend-text text-pos">{subtitle}</span>}
    </div>
  );
}
