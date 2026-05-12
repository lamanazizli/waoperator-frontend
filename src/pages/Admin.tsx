import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';

interface Stats {
  total: number;
  answered: number;
  ai_used: number;
  crm_added: number;
  by_operator: Array<{
    id: string;
    name: string;
    total: number;
    messages: number;
    avg_minutes: number;
    ai_percent: number;
  }>;
}

interface Operator {
  id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  last_seen: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  is_active: boolean;
}

interface Template {
  id: string;
  title: string;
  content: string;
  color: string;
  is_active: boolean;
  use_count: number;
}

type AdminTab = 'stats' | 'operators' | 'history' | 'projects' | 'templates';

export default function Admin() {
  const { operator, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('stats');
  const [period, setPeriod] = useState('week');
  const [stats, setStats] = useState<Stats | null>(null);
  const [operators, setOperators] = useState<Operator[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);

  // Yeni operator formu
  const [newOp, setNewOp] = useState({ name:'', email:'', password:'', role:'operator' });
  const [newProject, setNewProject] = useState({ name:'', description:'', color:'0F6E56' });
  const [newTemplate, setNewTemplate] = useState({ title:'', content:'', color:'0F6E56' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { loadStats(); }, [period]);
  useEffect(() => {
    if(tab==='operators') loadOperators();
    if(tab==='projects') loadProjects();
    if(tab==='templates') loadTemplates();
  }, [tab]);

  const loadStats = async () => {
    try { const r = await api.get(`/stats?period=${period}`); setStats(r.data); } catch {}
  };
  const loadOperators = async () => {
    try { const r = await api.get('/operators'); setOperators(r.data); } catch {}
  };
  const loadProjects = async () => {
    try { const r = await api.get('/projects'); setProjects(r.data); } catch {}
  };
  const loadTemplates = async () => {
    try { const r = await api.get('/templates'); setTemplates(r.data); } catch {}
  };

  const createOperator = async () => {
    if(!newOp.name||!newOp.email||!newOp.password) return;
    setSaving(true);
    try {
      await api.post('/operators', newOp);
      setNewOp({name:'',email:'',password:'',role:'operator'});
      setMsg('Operator yaradıldı!');
      loadOperators();
    } catch { setMsg('Xəta baş verdi'); } finally { setSaving(false); setTimeout(()=>setMsg(''),3000); }
  };

  const toggleOperator = async (op: Operator) => {
    try {
      await api.put(`/operators/${op.id}`, { ...op, is_active: !op.is_active });
      loadOperators();
    } catch {}
  };

  const createProject = async () => {
    if(!newProject.name) return;
    setSaving(true);
    try {
      await api.post('/projects', newProject);
      setNewProject({name:'',description:'',color:'0F6E56'});
      setMsg('Layihə yaradıldı!');
      loadProjects();
    } catch { setMsg('Xəta baş verdi'); } finally { setSaving(false); setTimeout(()=>setMsg(''),3000); }
  };

  const toggleProject = async (p: Project) => {
    try {
      await api.put(`/projects/${p.id}`, { ...p, is_active: !p.is_active });
      loadProjects();
    } catch {}
  };

  const createTemplate = async () => {
    if(!newTemplate.title||!newTemplate.content) return;
    setSaving(true);
    try {
      await api.post('/templates', newTemplate);
      setNewTemplate({title:'',content:'',color:'0F6E56'});
      setMsg('Şablon yaradıldı!');
      loadTemplates();
    } catch { setMsg('Xəta baş verdi'); } finally { setSaving(false); setTimeout(()=>setMsg(''),3000); }
  };

  const toggleTemplate = async (t: Template) => {
    try {
      await api.put(`/templates/${t.id}`, { ...t, is_active: !t.is_active });
      loadTemplates();
    } catch {}
  };

  const deleteTemplate = async (id: string) => {
    if(!window.confirm('Silmək istəyirsiniz?')) return;
    try { await api.delete(`/templates/${id}`); loadTemplates(); } catch {}
  };

  const COLORS = ['0F6E56','7C3AED','3B82F6','F59E0B','EF4444','EC4899','10B981','6366F1'];

  const navItems: {key: AdminTab, label: string}[] = [
    {key:'stats', label:'Statistika'},
    {key:'operators', label:'Operatorlar'},
    {key:'projects', label:'Layihələr'},
    {key:'templates', label:'Şablonlar'},
  ];

  const s = { fontFamily:'Inter, sans-serif' };
  const inputStyle: React.CSSProperties = { width:'100%', padding:'9px 12px', border:'1px solid #D1D5DB', borderRadius:8, fontSize:13, outline:'none', boxSizing:'border-box' };
  const labelStyle: React.CSSProperties = { display:'block', fontSize:12, fontWeight:500, color:'#374151', marginBottom:5 };

  return (
    <div style={{ display:'flex', height:'100vh', ...s }}>

      {/* Nav */}
      <div style={{ width:220, background:'#111827', display:'flex', flexDirection:'column' }}>
        <div style={{ padding:'28px 20px 16px' }}>
          <div style={{ color:'#fff', fontWeight:700, fontSize:16 }}>WA Operator</div>
          <div style={{ color:'#6B7280', fontSize:11, marginTop:4 }}>Admin Panel</div>
        </div>
        <div style={{ height:1, background:'#374151', margin:'0 20px' }} />
        <div style={{ flex:1, paddingTop:8 }}>
          {navItems.map(item => (
            <div key={item.key} onClick={() => setTab(item.key)}
              style={{ padding:'13px 20px', cursor:'pointer', fontSize:13, display:'flex', alignItems:'center', gap:8,
                background: tab===item.key ? '#1F2937' : 'transparent',
                color: tab===item.key ? '#fff' : '#9CA3AF',
                fontWeight: tab===item.key ? 600 : 400,
                borderLeft: tab===item.key ? '3px solid #10B981' : '3px solid transparent' }}>
              {item.label}
            </div>
          ))}
        </div>
        <div style={{ padding:16, borderTop:'1px solid #374151' }}>
          <div style={{ color:'#9CA3AF', fontSize:12, marginBottom:8 }}>{operator?.name}</div>
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={() => navigate('/')}
              style={{ flex:1, padding:'7px', background:'#1F2937', color:'#9CA3AF', border:'none', borderRadius:8, fontSize:12, cursor:'pointer' }}>
              Dashboard
            </button>
            <button onClick={logout}
              style={{ flex:1, padding:'7px', background:'#1F2937', color:'#EF4444', border:'none', borderRadius:8, fontSize:12, cursor:'pointer' }}>
              Çıx
            </button>
          </div>
        </div>
      </div>

      {/* Əsas hissə */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Header */}
        <div style={{ padding:'0 24px', height:64, borderBottom:'1px solid #E5E7EB', background:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontWeight:600, fontSize:18, color:'#111827' }}>
            {navItems.find(n=>n.key===tab)?.label}
          </div>
          {tab==='stats' && (
            <select value={period} onChange={e=>setPeriod(e.target.value)}
              style={{ padding:'7px 12px', border:'1px solid #E5E7EB', borderRadius:8, fontSize:12, background:'#fff' }}>
              <option value="today">Bu gün</option>
              <option value="week">Bu həftə</option>
              <option value="month">Bu ay</option>
            </select>
          )}
          {msg && <div style={{ background:'#ECFDF5', color:'#065F46', padding:'7px 14px', borderRadius:8, fontSize:13 }}>{msg}</div>}
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:24, background:'#F5F5F3' }}>

          {/* ── STATİSTİKA */}
          {tab==='stats' && stats && (
            <>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
                {[
                  {label:'Ümumi söhbət', val:stats.total, col:'#0F6E56'},
                  {label:'Cavablandı', val:stats.answered, col:'#7C3AED'},
                  {label:'AI istifadə', val:stats.ai_used, col:'#3B82F6'},
                  {label:'CRM əlavə', val:stats.crm_added, col:'#F59E0B'},
                ].map((s2,i) => (
                  <div key={i} style={{ background:'#fff', borderRadius:12, padding:'16px 20px', boxShadow:'0 1px 3px rgba(0,0,0,0.06)', borderTop:`4px solid ${s2.col}` }}>
                    <div style={{ fontSize:11, color:'#9CA3AF', marginBottom:8 }}>{s2.label}</div>
                    <div style={{ fontSize:28, fontWeight:700, color:'#111827' }}>{s2.val}</div>
                  </div>
                ))}
              </div>

              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Operator performansı</div>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                  <thead>
                    <tr style={{ borderBottom:'1px solid #F3F4F6' }}>
                      {['Operator','Söhbət','Mesaj','Ort. vaxt','AI %'].map((h,i) => (
                        <th key={i} style={{ padding:'8px 12px', textAlign:'left', fontSize:11, fontWeight:600, color:'#9CA3AF' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.by_operator.map((op,i) => (
                      <tr key={i} style={{ borderBottom:'1px solid #F9FAFB' }}>
                        <td style={{ padding:'12px', fontWeight:500, color:'#111827' }}>{op.name}</td>
                        <td style={{ padding:'12px', color:'#374151' }}>{op.total||0}</td>
                        <td style={{ padding:'12px', color:'#374151' }}>{op.messages||0}</td>
                        <td style={{ padding:'12px', color:'#374151' }}>{op.avg_minutes ? `${op.avg_minutes} dq` : '—'}</td>
                        <td style={{ padding:'12px' }}>
                          <span style={{ background:'#EDE9FE', color:'#5B21B6', padding:'2px 8px', borderRadius:10, fontSize:11, fontWeight:500 }}>
                            {op.ai_percent||0}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* ── OPERATORLAR */}
          {tab==='operators' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:20 }}>
              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Operator siyahısı</div>
                {operators.map((op,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', padding:'12px 0', borderBottom:'1px solid #F3F4F6', gap:12 }}>
                    <div style={{ width:36, height:36, borderRadius:18, background:'#DBEAFE', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:600, color:'#1D4ED8', flexShrink:0 }}>
                      {op.name.slice(0,2).toUpperCase()}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:500, fontSize:13, color:'#111827' }}>{op.name}</div>
                      <div style={{ fontSize:11, color:'#9CA3AF' }}>{op.email}</div>
                    </div>
                    <span style={{ padding:'3px 10px', borderRadius:12, fontSize:11, fontWeight:500,
                      background: op.role==='admin'?'#EDE9FE':'#F3F4F6',
                      color: op.role==='admin'?'#5B21B6':'#374151' }}>
                      {op.role==='admin'?'Admin':'Operator'}
                    </span>
                    <button onClick={() => toggleOperator(op)}
                      style={{ padding:'5px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:11, cursor:'pointer', fontWeight:500,
                        background: op.is_active?'#FEF2F2':'#ECFDF5',
                        color: op.is_active?'#DC2626':'#065F46' }}>
                      {op.is_active ? 'Deaktiv et' : 'Aktiv et'}
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)', height:'fit-content' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Yeni operator</div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Ad Soyad</label>
                  <input value={newOp.name} onChange={e=>setNewOp({...newOp,name:e.target.value})} placeholder="Ad Soyad" style={inputStyle} />
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>E-poçt</label>
                  <input type="email" value={newOp.email} onChange={e=>setNewOp({...newOp,email:e.target.value})} placeholder="email@company.az" style={inputStyle} />
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Şifrə</label>
                  <input type="password" value={newOp.password} onChange={e=>setNewOp({...newOp,password:e.target.value})} placeholder="••••••••" style={inputStyle} />
                </div>
                <div style={{ marginBottom:20 }}>
                  <label style={labelStyle}>Rol</label>
                  <select value={newOp.role} onChange={e=>setNewOp({...newOp,role:e.target.value})} style={inputStyle}>
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <button onClick={createOperator} disabled={saving}
                  style={{ width:'100%', padding:'10px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' }}>
                  {saving ? 'Yaradılır...' : 'Operator yarat'}
                </button>
              </div>
            </div>
          )}

          {/* ── LAYİHƏLƏR */}
          {tab==='projects' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:20 }}>
              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Layihə siyahısı</div>
                {projects.map((p,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', padding:'12px 0', borderBottom:'1px solid #F3F4F6', gap:12 }}>
                    <div style={{ width:4, height:36, borderRadius:2, background:`#${p.color}`, flexShrink:0 }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:500, fontSize:13, color:'#111827' }}>{p.name}</div>
                      <div style={{ fontSize:11, color:'#9CA3AF' }}>{p.description}</div>
                    </div>
                    <button onClick={() => toggleProject(p)}
                      style={{ padding:'5px 12px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:11, cursor:'pointer', fontWeight:500,
                        background: p.is_active?'#FEF2F2':'#ECFDF5',
                        color: p.is_active?'#DC2626':'#065F46' }}>
                      {p.is_active ? 'Deaktiv et' : 'Aktiv et'}
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)', height:'fit-content' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Yeni layihə</div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Layihə adı</label>
                  <input value={newProject.name} onChange={e=>setNewProject({...newProject,name:e.target.value})} placeholder="Layihənin adı" style={inputStyle} />
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Açıqlama</label>
                  <input value={newProject.description} onChange={e=>setNewProject({...newProject,description:e.target.value})} placeholder="Qısa açıqlama" style={inputStyle} />
                </div>
                <div style={{ marginBottom:20 }}>
                  <label style={labelStyle}>Rəng</label>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {COLORS.map(c => (
                      <div key={c} onClick={() => setNewProject({...newProject,color:c})}
                        style={{ width:28, height:28, borderRadius:14, background:`#${c}`, cursor:'pointer',
                          border: newProject.color===c ? '3px solid #111827' : '3px solid transparent' }} />
                    ))}
                  </div>
                </div>
                <button onClick={createProject} disabled={saving}
                  style={{ width:'100%', padding:'10px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' }}>
                  {saving ? 'Yaradılır...' : 'Layihəni əlavə et'}
                </button>
              </div>
            </div>
          )}

          {/* ── ŞABLONLAR */}
          {tab==='templates' && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 380px', gap:20 }}>
              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Şablon siyahısı</div>
                {templates.map((t,i) => (
                  <div key={i} style={{ display:'flex', alignItems:'flex-start', padding:'12px 0', borderBottom:'1px solid #F3F4F6', gap:12 }}>
                    <div style={{ width:4, height:44, borderRadius:2, background:`#${t.color}`, flexShrink:0, marginTop:2 }} />
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:500, fontSize:13, color:'#111827', marginBottom:3 }}>{t.title}</div>
                      <div style={{ fontSize:11, color:'#6B7280', lineHeight:1.5 }}>{t.content.slice(0,80)}...</div>
                      <div style={{ fontSize:10, color:'#9CA3AF', marginTop:3 }}>{t.use_count}x istifadə</div>
                    </div>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => toggleTemplate(t)}
                        style={{ padding:'5px 10px', borderRadius:8, border:'1px solid #E5E7EB', fontSize:11, cursor:'pointer',
                          background: t.is_active?'#FEF2F2':'#ECFDF5',
                          color: t.is_active?'#DC2626':'#065F46' }}>
                        {t.is_active?'Deaktiv':'Aktiv'}
                      </button>
                      <button onClick={() => deleteTemplate(t.id)}
                        style={{ padding:'5px 10px', borderRadius:8, border:'1px solid #FCA5A5', fontSize:11, cursor:'pointer', background:'#FEF2F2', color:'#DC2626' }}>
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background:'#fff', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.06)', height:'fit-content' }}>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827', marginBottom:16 }}>Yeni şablon</div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Şablon adı</label>
                  <input value={newTemplate.title} onChange={e=>setNewTemplate({...newTemplate,title:e.target.value})} placeholder="Şablonun adı" style={inputStyle} />
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={labelStyle}>Mətn</label>
                  <textarea value={newTemplate.content} onChange={e=>setNewTemplate({...newTemplate,content:e.target.value})}
                    placeholder="Cavab mətni..." rows={4}
                    style={{ ...inputStyle, resize:'vertical' }} />
                </div>
                <div style={{ marginBottom:20 }}>
                  <label style={labelStyle}>Rəng</label>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                    {COLORS.map(c => (
                      <div key={c} onClick={() => setNewTemplate({...newTemplate,color:c})}
                        style={{ width:28, height:28, borderRadius:14, background:`#${c}`, cursor:'pointer',
                          border: newTemplate.color===c ? '3px solid #111827' : '3px solid transparent' }} />
                    ))}
                  </div>
                </div>
                <button onClick={createTemplate} disabled={saving}
                  style={{ width:'100%', padding:'10px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer' }}>
                  {saving ? 'Yaradılır...' : 'Şablonu əlavə et'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
