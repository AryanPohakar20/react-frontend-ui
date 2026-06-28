

import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  SearchIcon, DownloadIcon, PlusIcon, DollarSignIcon,
  UsersIcon, ClockIcon, ArrowUpIcon, ArrowDownIcon,
  CheckIcon, AlertCircleIcon, InfoIcon
} from '../components/Icons';
import StatCard from '../components/StatCard';

export default function DashboardPage({ user, onLogout, showToast }) {
  const location = useLocation();
  const email = location.state?.email || user?.email || 'admin@example.com';

  // Search query state
  const [searchQuery, setSearchQuery] = useState('');

  // Weekly / monthly chart filter
  const [chartPeriod, setChartPeriod] = useState('7d');

  // Transactions list state
  const [transactions, setTransactions] = useState([
    { id: 'TX-1004', customer: 'Sophia Martinez', product: 'Premium Subscription', amount: 99.00, date: 'Jun 24, 2026', status: 'Paid' },
    { id: 'TX-1003', customer: 'Marcus Vance', product: 'Developer API Kit', amount: 299.00, date: 'Jun 23, 2026', status: 'Paid' },
    { id: 'TX-1002', customer: 'Elena Rostova', product: 'Cloud Space Bundle', amount: 49.00, date: 'Jun 22, 2026', status: 'Pending' },
    { id: 'TX-1001', customer: 'Arthur Pendelton', product: 'Custom Consultation', amount: 500.00, date: 'Jun 20, 2026', status: 'Refunded' },
    { id: 'TX-1000', customer: 'Chloe Johnson', product: 'Basic Monthly Plan', amount: 19.00, date: 'Jun 19, 2026', status: 'Paid' }
  ]);

  // Activities list state
  const [activities, setActivities] = useState([
    { id: 'act-1', email: 'admin@example.com', action: 'Exported transaction ledger CSV', time: '10 mins ago' },
    { id: 'act-2', email: 'sophia@example.com', action: 'Added transaction TX-1004', time: '30 mins ago' },
    { id: 'act-3', email: 'marcus@example.com', action: 'Updated security settings', time: '2 hours ago' },
    { id: 'act-4', email: 'elena@example.com', action: 'Refunded transaction TX-1001', time: '5 hours ago' }
  ]);

  // Form states to add transaction
  const [newCustomer, setNewCustomer] = useState('');
  const [newProduct, setNewProduct] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newStatus, setNewStatus] = useState('Paid');

  // Add Transaction submit handler
  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newCustomer || !newProduct || !newAmount) {
      showToast('Please fill out all fields.', 'danger');
      return;
    }

    const val = parseFloat(newAmount);
    if (isNaN(val) || val <= 0) {
      showToast('Please enter a positive numeric amount.', 'danger');
      return;
    }

    const txId = `TX-${Math.floor(1005 + Math.random() * 9000)}`;
    const newTx = {
      id: txId,
      customer: newCustomer,
      product: newProduct,
      amount: val,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: newStatus
    };

    setTransactions([newTx, ...transactions]);
    setNewCustomer('');
    setNewProduct('');
    setNewAmount('');
    setNewStatus('Paid');
    showToast(`Added entry ${txId} successfully!`, 'success');

    // Add activity log entry
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        email: email,
        action: `Added transaction ${txId}`,
        time: 'Just now'
      },
      ...prev
    ]);
  };

  // Export CSV download action
  const handleExportCSV = () => {
    showToast('Preparing spreadsheet report...', 'info');
    setTimeout(() => {
      const header = 'Transaction ID,Customer,Product,Amount,Date,Status\n';
      const rows = transactions.map(t => `${t.id},${t.customer},${t.product},${t.amount},${t.date},${t.status}`).join('\n');
      const blob = new Blob([header + rows], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ledger-statement-${chartPeriod}.csv`;
      link.click();
      showToast('Report downloaded.', 'success');

      // Add activity log entry
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          email: email,
          action: 'Exported transaction ledger CSV',
          time: 'Just now'
        },
        ...prev
      ]);
    }, 800);
  };

  // Search transaction filter logic
  const filteredTx = transactions.filter(t => 
    t.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // SVG Chart points mapper
  const getChartDataPoints = () => {
    switch (chartPeriod) {
      case '30d':
        return {
          labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5'],
          revenue: [120, 185, 142, 210, 245],
          maxVal: 300
        };
      case '12m':
        return {
          labels: ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
          revenue: [450, 620, 580, 810, 790, 950],
          maxVal: 1000
        };
      case '7d':
      default:
        return {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          revenue: [45, 30, 65, 50, 85, 75, 110],
          maxVal: 120
        };
    }
  };

  const chartData = getChartDataPoints();
  
  // Calculate SVG line path string helper
  const drawChartLine = () => {
    const width = 500;
    const height = 140;
    const paddingX = 35;
    const paddingY = 15;
    const graphWidth = width - paddingX * 2;
    const graphHeight = height - paddingY * 2;
    
    const points = chartData.revenue.map((val, idx) => {
      const x = paddingX + (idx / (chartData.revenue.length - 1)) * graphWidth;
      const y = height - paddingY - (val / chartData.maxVal) * graphHeight;
      return { x, y };
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i-1];
      const curr = points[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }

    // Return line path & area path
    const areaPath = path + ` L ${points[points.length-1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;
    return { linePath: path, areaPath, points };
  };

  const chartPaths = drawChartLine();

  return (
    <div className="dashboard-wrapper">
      {/* Simple Top Navigation Header */}
      <header className="simple-navbar">
        <div className="navbar-brand">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" />
            <path d="M2 17L12 22L22 17" />
            <path d="M2 12L12 17L22 12" />
          </svg>
          <strong>Horizon Admin</strong>
        </div>

        <div className="navbar-controls">
          <div className="navbar-user-badge">
            <div className="badge-avatar">{user.email[0].toUpperCase()}</div>
            <span>{user.email}</span>
          </div>
          <button className="navbar-logout-btn" onClick={onLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Core Container */}
      <main className="simple-dashboard-content">
        
        {/* Welcome Greeting Row */}
        <div className="welcome-row">
          <div>
            <h2>Welcome Back, {email}!</h2>
            <p>Monitor platform statistics, track customer transactions, and audit live logs.</p>
          </div>
          <button className="btn-export-top" onClick={handleExportCSV}>
            <DownloadIcon size={14} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Simplified Stats Cards Grid */}
        <div className="simple-stats-grid">
          <StatCard
            title="Gross Revenue"
            value="$24,380.00"
            subtitle="+12% from last week"
            icon={<DollarSignIcon size={16} className="card-lbl-icon icon-rev" />}
          />
          <StatCard
            title="Active Customers"
            value="1,280"
            subtitle="+5.4% user growth"
            icon={<UsersIcon size={16} className="card-lbl-icon icon-users" />}
          />
          <StatCard
            title="Gateway Latency"
            value="14 ms"
            subtitle="Healthy uptime 99.9%"
            icon={<ClockIcon size={16} className="card-lbl-icon icon-latency" />}
          />
        </div>

        {/* Charts & Interactive Section */}
        <div className="chart-and-info-grid">
          <div className="simple-card chart-main-card">
            <div className="chart-card-header">
              <div>
                <h4>Sales Trend</h4>
                <p>Interactive weekly sales graph</p>
              </div>
              <div className="chart-period-tabs">
                <button className={chartPeriod === '7d' ? 'active' : ''} onClick={() => setChartPeriod('7d')}>7d</button>
                <button className={chartPeriod === '30d' ? 'active' : ''} onClick={() => setChartPeriod('30d')}>30d</button>
                <button className={chartPeriod === '12m' ? 'active' : ''} onClick={() => setChartPeriod('12m')}>12m</button>
              </div>
            </div>

            <div className="simple-chart-canvas">
              <svg viewBox="0 0 500 140" width="100%" height="100%">
                <defs>
                  <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid lines */}
                <line x1="35" y1="15" x2="465" y2="15" stroke="var(--border-light)" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="35" y1="55" x2="465" y2="55" stroke="var(--border-light)" strokeWidth="0.5" strokeDasharray="3 3" />
                <line x1="35" y1="95" x2="465" y2="95" stroke="var(--border-light)" strokeWidth="0.5" strokeDasharray="3 3" />

                {/* Area under line */}
                <path d={chartPaths.areaPath} fill="url(#chart-area-grad)" />

                {/* Line Path */}
                <path d={chartPaths.linePath} fill="none" stroke="var(--primary)" strokeWidth="2" />

                {/* Circles for data points */}
                {chartPaths.points.map((p, i) => (
                  <circle
                    key={`pt-${i}`}
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="#ffffff"
                    stroke="var(--primary)"
                    strokeWidth="1.5"
                    style={{ cursor: 'pointer' }}
                  >
                    <title>Value: {chartData.revenue[i]}</title>
                  </circle>
                ))}

                {/* X Axis Labels */}
                {chartData.labels.map((lbl, idx) => {
                  const px = 35 + (idx / (chartData.labels.length - 1)) * 430;
                  return (
                    <text key={`lbl-${idx}`} x={px} y="132" textAnchor="middle" fill="var(--text-muted)" fontSize="9" fontWeight="500">
                      {lbl}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Simple Inline Form to Add Transaction */}
            <div className="simple-card add-entry-card">
              <h4>Add Transaction</h4>
              <p>Insert a new operational log directly into the ledger.</p>
              
              <form onSubmit={handleAddTransaction} className="inline-add-form">
                <div className="form-group-item">
                  <input 
                    type="text" 
                    placeholder="Customer Name"
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group-item">
                  <input 
                    type="text" 
                    placeholder="Product (e.g. Pro Kit)" 
                    value={newProduct}
                    onChange={(e) => setNewProduct(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group-row">
                  <input 
                    type="number" 
                    placeholder="Amount ($)" 
                    step="0.01"
                    min="0.01"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    required 
                    style={{ flex: 2 }}
                  />
                  <select 
                    value={newStatus} 
                    onChange={(e) => setNewStatus(e.target.value)}
                    style={{ flex: 1.5 }}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                <button type="submit" className="form-add-btn">
                  Add Entry
                </button>
              </form>
            </div>

            {/* Recent Activity Section */}
            <div className="simple-card recent-activity-card">
              <div className="activity-card-header">
                <h4>Recent Activity</h4>
                <p>Live audit trail of administrative events</p>
              </div>
              <div className="activity-list">
                {activities.map((activity) => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-avatar">{activity.email[0].toUpperCase()}</div>
                    <div className="activity-details">
                      <p className="activity-text">
                        <strong>{activity.email}</strong> {activity.action}
                      </p>
                      <span className="activity-time">{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ledger Ledger Ledger List */}
        <div className="simple-card ledger-table-card">
          <div className="ledger-card-header">
            <div>
              <h4>Transaction Ledger</h4>
              <p>Search and audit administrative records</p>
            </div>
            
            {/* Table search bar */}
            <div className="ledger-search-box">
              <SearchIcon size={14} className="search-box-icon" />
              <input 
                type="text" 
                placeholder="Search name, item, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="search-clear-btn" onClick={() => setSearchQuery('')}>×</button>
              )}
            </div>
          </div>

          <div className="ledger-table-wrapper">
            <table className="simple-ledger-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.length > 0 ? (
                  filteredTx.map(tx => (
                    <tr key={tx.id}>
                      <td className="col-txid">{tx.id}</td>
                      <td className="col-customer">{tx.customer}</td>
                      <td>{tx.product}</td>
                      <td className="col-amount">${tx.amount.toFixed(2)}</td>
                      <td>{tx.date}</td>
                      <td>
                        <span className={`lbl-badge badge-${tx.status.toLowerCase()}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="table-empty-row">
                      <p>No transactions match your search filter.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
