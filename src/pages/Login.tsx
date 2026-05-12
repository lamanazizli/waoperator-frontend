import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch {
      setError('Email və ya şifrə yanlışdır');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display:'flex', height:'100vh', fontFamily:'Inter, sans-serif' }}>
      {/* Sol panel */}
      <div style={{ width:'40%', background:'#0F6E56', display:'flex', flexDirection:'column', justifyContent:'center', padding:'48px' }}>
        <h1 style={{ color:'#fff', fontSize:24, fontWeight:700, marginBottom:8 }}>WA Operator</h1>
        <p style={{ color:'#A0D9C9', fontSize:15, marginBottom:48 }}>Müştəri mesajlarını asan idarə edin</p>
        {[
          'Manual + AI operator dəstəyi',
          'Operator təsdiqli CRM inteqrasiyası',
          'Real-time statistika və hesabatlar'
        ].map((f,i) => (
          <div key={i} style={{ color:'#C8EBE3', fontSize:14, marginBottom:12 }}>✦ &nbsp;{f}</div>
        ))}
      </div>
      {/* Sağ panel */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', background:'#fff' }}>
        <div style={{ width:380 }}>
          <h2 style={{ fontSize:28, fontWeight:700, color:'#111827', marginBottom:8 }}>Xoş gəldiniz</h2>
          <p style={{ color:'#6B7280', fontSize:14, marginBottom:32 }}>Operator hesabınıza daxil olun</p>
          {error && (
            <div style={{ background:'#FEF2F2', border:'1px solid #FCA5A5', borderRadius:8, padding:'10px 14px', color:'#DC2626', fontSize:13, marginBottom:16 }}>
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:'block', fontSize:12, fontWeight:500, color:'#374151', marginBottom:6 }}>E-poçt</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="admin@company.az"
                style={{ width:'100%', padding:'10px 14px', border:'1px solid #D1D5DB', borderRadius:8, fontSize:13, outline:'none', boxSizing:'border-box' }}
              />
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', fontSize:12, fontWeight:500, color:'#374151', marginBottom:6 }}>Şifrə</label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••"
                style={{ width:'100%', padding:'10px 14px', border:'1px solid #D1D5DB', borderRadius:8, fontSize:13, outline:'none', boxSizing:'border-box' }}
              />
            </div>
            <button
              type="submit" disabled={loading}
              style={{ width:'100%', padding:'13px', background: loading?'#6B7280':'#0F6E56', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:600, cursor: loading?'not-allowed':'pointer' }}
            >
              {loading ? 'Yüklənir...' : 'Daxil ol'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
