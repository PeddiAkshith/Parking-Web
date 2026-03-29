import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Home, LogIn, LogOut, FileText, IndianRupee, Power, Search, RefreshCw } from 'lucide-react';

const API = 'http://localhost:8080/parking';

const Dashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ total: 0, active: 0, revenue: 0, slots: 0 });
  const [activeNodes, setActiveNodes] = useState([]);
  const [allNodes, setAllNodes] = useState([]);
  const [freeSlots, setFreeSlots] = useState([]);
  
  const [searchNum, setSearchNum] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [toast, setToast] = useState({ show: false, msg: '', type: '' });

  // Entry Form
  const [entryForm, setEntryForm] = useState({ num: '', type: 'Car', slot: '' });
  const [exitId, setExitId] = useState('');

  useEffect(() => {
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'entry') updateSlots();
    if (activeTab === 'exit') loadDashboard(); // sync active nodes
    if (activeTab === 'records') loadRecords();
  }, [activeTab]);

  const showToast = (msg, type = 'success') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: '', type: '' }), 3500);
  };

  const loadDashboard = async () => {
    try {
      const [activeRes, allRes, slotsRes] = await Promise.all([
        axios.get(`${API}/active`),
        axios.get(`${API}/all`),
        axios.get(`${API}/available-slots`)
      ]);
      const act = activeRes.data;
      const all = allRes.data;
      const slots = slotsRes.data;

      const rev = all.reduce((sum, v) => sum + (v.fee || 0), 0);
      setStats({ total: all.length, active: act.length, revenue: rev, slots: slots.length });
      setActiveNodes(act);
      setFreeSlots(slots);
    } catch (e) {}
  };

  const updateSlots = async () => {
    try {
      const res = await axios.get(`${API}/available-slots`);
      setFreeSlots(res.data);
      if (res.data.length > 0) setEntryForm(prev => ({ ...prev, slot: res.data[0] }));
    } catch (e) {}
  };

  const loadRecords = async () => {
    try {
      const res = await axios.get(`${API}/all`);
      setAllNodes(res.data);
    } catch (e) {}
  };

  const handleSearch = async () => {
    if (!searchNum) return showToast('Enter license plate!', 'error');
    try {
      const res = await axios.get(`${API}/search?number=${searchNum}`);
      if (res.data && res.data.vehicleNumber) {
        setSearchResult(res.data);
        showToast('Node located.', 'success');
      } else {
        showToast('Vehicle not found.', 'error');
      }
    } catch (e) {
      showToast('Vehicle not found.', 'error');
    }
  };

  const handleEntry = async () => {
    if (!entryForm.num || !entryForm.slot) return showToast('Invalid details', 'error');
    try {
      await axios.post(`${API}/entry`, { vehicleNumber: entryForm.num, vehicleType: entryForm.type, slotNumber: parseInt(entryForm.slot) });
      showToast('Vehicle logged successfully.', 'success');
      setEntryForm({ ...entryForm, num: '' });
      updateSlots();
    } catch (e) {
      showToast('Failed to enter vehicle.', 'error');
    }
  };

  const handleExit = async () => {
    if (!exitId || exitId === '') return;
    try {
      const res = await axios.put(`${API}/exit/${exitId}`);
      showToast(`Checkout complete. Fee: ₹${res.data.fee}`, 'success');
      setExitId('');
      loadDashboard();
    } catch (e) {
      showToast('Checkout failed.', 'error');
    }
  };

  const fmtDate = (iso) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <div className="bg-mesh"></div>

      {toast.show && (
        <div style={{ position: 'fixed', bottom: 30, right: 30, padding: '16px 24px', borderRadius: '12px', background: 'rgba(11, 17, 33, 0.9)', borderLeft: `4px solid ${toast.type === 'error' ? 'var(--danger)' : 'var(--success)'}`, zIndex: 1000, WebkitBackdropFilter: 'blur(10px)', color: 'white' }}>
          {toast.msg}
        </div>
      )}

      {/* Sidebar */}
      <aside style={{ width: '260px', background: 'rgba(11, 17, 33, 0.6)', WebkitBackdropFilter: 'blur(20px)', borderRight: '1px solid var(--glass-border)', padding: '30px 20px', display: 'flex', flexDirection: 'column', height: '100vh', position: 'fixed' }}>
        <div style={{ fontFamily: 'Outfit', fontSize: '28px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '50px' }}>
          <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🅿️</div>
          ParkOS
        </div>

        <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)', marginBottom: '12px', paddingLeft: '14px', fontWeight: 600 }}>Core Systems</div>
        <NavItem icon={<Home size={18} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <NavItem icon={<LogIn size={18} />} label="Vehicle Entry" active={activeTab === 'entry'} onClick={() => setActiveTab('entry')} />
        <NavItem icon={<LogOut size={18} />} label="Vehicle Exit" active={activeTab === 'exit'} onClick={() => setActiveTab('exit')} />
        
        <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)', marginBottom: '12px', paddingLeft: '14px', fontWeight: 600, marginTop: '24px' }}>Logs & Data</div>
        <NavItem icon={<FileText size={18} />} label="All Records" active={activeTab === 'records'} onClick={() => setActiveTab('records')} />

        <div style={{ marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', cursor: 'pointer', color: 'var(--danger)', fontWeight: 500, borderRadius: '12px' }} onClick={onLogout}>
            <Power size={18} /> System Logout
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ marginLeft: '260px', flex: 1, padding: '40px', maxWidth: '1200px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div>
            <h1 style={{ fontFamily: 'Outfit', fontSize: '32px', fontWeight: 800, letterSpacing: '-0.5px' }}>Command Center</h1>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Manage and monitor active parking nodes</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '30px', fontSize: '13px', fontWeight: 600 }}>
            <div style={{ width: '8px', height: '8px', background: stats.active >= 8 ? 'var(--danger)' : 'var(--success)', borderRadius: '50%' }}></div> 
            {stats.active >= 8 ? 'High Traffic' : 'System Online'}
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <div>
            <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(79,172,254,0.1), rgba(0,242,254,0.05))', borderLeft: '4px solid var(--accent)', display: 'flex', gap: '20px', alignItems: 'flex-end', marginBottom: '24px' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontFamily: 'Outfit', fontSize: '18px', marginBottom: '12px' }}><Search size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }}/> Locate Active Vehicle</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input type="text" placeholder="Enter License Plate (e.g. TS09AB1234)" value={searchNum} onChange={e => setSearchNum(e.target.value)} />
                  <button className="btn btn-primary" onClick={handleSearch}>Locate</button>
                </div>
              </div>
              {searchResult && (
                <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', minWidth: '250px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontWeight: 600 }}>{searchResult.vehicleNumber}</div>
                    <div style={{ textAlign: 'right', fontSize: '20px', fontWeight: 800, color: 'var(--accent)' }}>Slot {searchResult.slotNumber}</div>
                  </div>
                  <div style={{ color: 'var(--success)', fontWeight: 700, marginTop: '8px' }}>Est Fee: ₹{searchResult.fee}</div>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginBottom: '30px' }}>
              <StatBox icon="🚗" value={stats.total} label="Total Vehicles Logged" />
              <StatBox icon="🟢" value={stats.active} label="Currently Parked" />
              <StatBox icon="💳" value={`₹${stats.revenue}`} label="Revenue Generated" />
              <StatBox icon="🅿️" value={stats.slots} label="Free Slots Remaining" valueColor="var(--accent)" />
            </div>

            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontFamily: 'Outfit' }}>Active Parking Nodes</h3>
                <button className="btn btn-secondary" onClick={loadDashboard}><RefreshCw size={14} /> Sync</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Vehicle No.</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Type</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Slot</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Entry Time</th>
                  </tr>
                </thead>
                <tbody>
                  {activeNodes.map(v => (
                    <tr key={v.id}>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', fontWeight: 600 }}>{v.vehicleNumber}</td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)' }}><span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '11px', background: 'rgba(0, 242, 254, 0.1)', color: 'var(--accent)' }}>{v.vehicleType}</span></td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', color: 'var(--accent)', fontWeight: 700 }}>{v.slotNumber}</td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '13px', color: 'var(--text-muted)' }}>{fmtDate(v.entryTime)}</td>
                    </tr>
                  ))}
                  {activeNodes.length === 0 && <tr><td colSpan={4} style={{ textAlign:'center', padding: '16px', color: 'var(--text-muted)' }}>No active nodes.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'entry' && (
          <div className="glass-card" style={{ maxWidth: '600px' }}>
            <h2 style={{ fontFamily: 'Outfit', marginBottom: '24px' }}>📥 Register Vehicle Entry</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>License Plate</label>
                <input type="text" placeholder="e.g. MH12AB1234" value={entryForm.num} onChange={e => setEntryForm({...entryForm, num: e.target.value})} style={{ marginTop: '8px' }}/>
              </div>
              <div>
                <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Vehicle Class</label>
                <select value={entryForm.type} onChange={e => setEntryForm({...entryForm, type: e.target.value})} style={{ marginTop: '8px' }}>
                  <option>Car</option>
                  <option>Bike</option>
                  <option>Truck</option>
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Assign Slot</label>
              <select value={entryForm.slot} onChange={e => setEntryForm({...entryForm, slot: e.target.value})} style={{ marginTop: '8px' }}>
                <option value="">{freeSlots.length === 0 ? 'Full' : 'Select Slot...'}</option>
                {freeSlots.map(s => <option key={s} value={s}>Slot {s}</option>)}
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleEntry}>Authorize Entry →</button>
          </div>
        )}

        {activeTab === 'exit' && (
          <div className="glass-card" style={{ maxWidth: '500px' }}>
            <h2 style={{ fontFamily: 'Outfit', marginBottom: '24px' }}>📤 Process Checkout</h2>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Select Active Node</label>
            <select value={exitId} onChange={e => setExitId(e.target.value)} style={{ marginTop: '8px', marginBottom: '24px' }}>
              <option value="">Select vehicle...</option>
              {activeNodes.map(v => <option key={v.id} value={v.id}>{v.vehicleNumber} (Slot {v.slotNumber})</option>)}
            </select>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleExit}>Compute Fee & Exit →</button>
          </div>
        )}

        {activeTab === 'records' && (
          <div className="glass-card">
             <h3 style={{ fontFamily: 'Outfit', marginBottom: '16px' }}>Historical Archives</h3>
             <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Plate</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Slot</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Duration</th>
                    <th style={{ padding: '16px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--glass-border)' }}>Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {allNodes.map(v => (
                    <tr key={v.id}>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', fontWeight: 600 }}>{v.vehicleNumber}</td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>{v.slotNumber}</td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '12px', color: 'var(--text-muted)' }}>
                        In: {fmtDate(v.entryTime)}<br/>
                        Out: {v.exitTime ? fmtDate(v.exitTime) : <span style={{ color: 'var(--warning)' }}>Active</span>}
                      </td>
                      <td style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.02)', color: 'var(--success)', fontWeight: 700 }}>
                        {v.exitTime ? `₹${v.fee}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
          </div>
        )}

      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }) => (
  <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', borderRadius: '12px', color: active ? 'var(--accent)' : 'var(--text-muted)', fontSize: '14px', fontWeight: 500, cursor: 'pointer', background: active ? 'rgba(0, 242, 254, 0.1)' : 'transparent', border: active ? '1px solid rgba(0, 242, 254, 0.2)' : '1px solid transparent', marginBottom: '6px', transition: 'all 0.3s' }}>
    {icon} {label}
  </div>
);

const StatBox = ({ icon, value, label, valueColor = 'var(--text-main)' }) => (
  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <div style={{ fontSize: '24px' }}>{icon}</div>
    <div style={{ fontFamily: 'Outfit', fontSize: '36px', fontWeight: 800, color: valueColor }}>{value}</div>
    <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</div>
  </div>
);

export default Dashboard;
