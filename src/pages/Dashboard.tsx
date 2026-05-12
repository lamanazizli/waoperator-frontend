import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Conversation, Message, Project, Template } from '../types';
import { io, Socket } from 'socket.io-client';

const CHANNEL_COLORS: Record<string, string> = {
  whatsapp: '#25D366',
  instagram: '#E1306C',
  facebook: '#1877F2',
};
const CHANNEL_LABELS: Record<string, string> = {
  whatsapp: 'WA',
  instagram: 'IG',
  facebook: 'FB',
};

export default function Dashboard() {
  const { operator, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [aiDraft, setAiDraft] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [rightTab, setRightTab] = useState<'ai'|'templates'|'info'>('ai');
  const [showCrmBanner, setShowCrmBanner] = useState(false);
  const [selectedProject, setSelectedProject] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    loadConversations();
    loadProjects();
    loadTemplates();

    socketRef.current = io('', { path: '/socket.io' });
    socketRef.current.on('new_message', ({ conversationId, message }: any) => {
      if (selected?.id === conversationId) {
        setMessages(prev => [...prev, message]);
      }
      loadConversations();
    });
    socketRef.current.on('new_conversation', () => loadConversations());

    return () => { socketRef.current?.disconnect(); };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (selected) {
      loadMessages(selected.id);
      setAiDraft('');
      setShowCrmBanner(false);
      setSelectedProject('');
    }
  }, [selected]);

  const loadConversations = async () => {
    try {
      const res = await api.get('/conversations');
      setConversations(res.data);
    } catch {}
  };

  const loadMessages = async (id: string) => {
    try {
      const res = await api.get(`/conversations/${id}/messages`);
      setMessages(res.data);
    } catch {}
  };

  const loadProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.filter((p: Project) => p.is_active));
    } catch {}
  };

  const loadTemplates = async () => {
    try {
      const res = await api.get('/templates');
      setTemplates(res.data.filter((t: Template) => t.is_active));
    } catch {}
  };

  const sendMessage = async () => {
    if (!input.trim() || !selected || sending) return;
    setSending(true);
    try {
      await api.post(`/conversations/${selected.id}/send`, { content: input });
      setInput('');
      loadMessages(selected.id);
    } catch {} finally { setSending(false); }
  };

  const getAiDraft = async () => {
    if (!selected || aiLoading) return;
    setAiLoading(true);
    setRightTab('ai');
    try {
      const res = await api.post(`/conversations/${selected.id}/ai-draft`, {});
      setAiDraft(res.data.draft);
    } catch {} finally { setAiLoading(false); }
  };

  const sendAiDraft = async () => {
    if (!aiDraft || !selected) return;
    setSending(true);
    try {
      await api.post(`/conversations/${selected.id}/send`, { content: aiDraft });
      setAiDraft('');
      loadMessages(selected.id);
    } catch {} finally { setSending(false); }
  };

  const closeConversation = async (crmAdded: boolean) => {
    if (!selected) return;
    try {
      await api.post(`/conversations/${selected.id}/close`, {
        crm_added: crmAdded,
        project_id: selectedProject || null
      });
      setShowCrmBanner(false);
      setSelected(null);
      loadConversations();
    } catch {}
  };

  const s: React.CSSProperties = { fontFamily: 'Inter, sans-serif' };

  return (
    <div style={{ display:'flex', height:'100vh', ...s }}>

      {/* ── Sol sidebar */}
      <div style={{ width:280, borderRight:'1px solid #E5E7EB', display:'flex', flexDirection:'column', background:'#fff' }}>
        <div style={{ padding:'14px 16px', borderBottom:'1px solid #F3F4F6', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontWeight:600, fontSize:15 }}>Söhbətlər</span>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ background:'#DCFCE7', color:'#166534', borderRadius:12, padding:'2px 8px', fontSize:11, fontWeight:500 }}>
              {conversations.length}
            </span>
            <button onClick={logout} style={{ background:'none', border:'none', cursor:'pointer', color:'#9CA3AF', fontSize:12 }}>Çıx</button>
          </div>
        </div>
        <div style={{ flex:1, overflowY:'auto' }}>
          {conversations.length === 0 && (
            <div style={{ padding:24, textAlign:'center', color:'#9CA3AF', fontSize:13 }}>Söhbət yoxdur</div>
          )}
          {conversations.map(conv => (
            <div key={conv.id} onClick={() => setSelected(conv)}
              style={{ padding:'12px 16px', borderBottom:'1px solid #F3F4F6', cursor:'pointer',
                background: selected?.id === conv.id ? '#F0FDF4' : '#fff',
                borderLeft: selected?.id === conv.id ? '3px solid #0F6E56' : '3px solid transparent' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                <div style={{ width:20, height:20, borderRadius:5, background: CHANNEL_COLORS[conv.channel], display:'flex', alignItems:'center', justifyContent:'center', fontSize:8, color:'#fff', fontWeight:700 }}>
                  {CHANNEL_LABELS[conv.channel]}
                </div>
                <span style={{ fontWeight:600, fontSize:12, color:'#111827', flex:1 }}>
                  {conv.customer_name || conv.customer_phone}
                </span>
                <span style={{ fontSize:10, color:'#9CA3AF' }}>
                  {conv.last_message_time ? new Date(conv.last_message_time).toLocaleTimeString('az', { hour:'2-digit', minute:'2-digit' }) : ''}
                </span>
              </div>
              <div style={{ fontSize:11, color:'#6B7280', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', paddingLeft:28 }}>
                {conv.last_message || 'Mesaj yoxdur'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Mərkəz — söhbət */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', background:'#F9FAFB' }}>
        {!selected ? (
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'#9CA3AF', fontSize:14 }}>
            Sol paneldən söhbət seçin
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding:'0 16px', height:64, borderBottom:'1px solid #E5E7EB', background:'#fff', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827' }}>
                  {selected.customer_name || selected.customer_phone}
                </div>
                <div style={{ fontSize:11, color:'#9CA3AF' }}>
                  {selected.channel.charAt(0).toUpperCase()+selected.channel.slice(1)} · {selected.customer_phone}
                </div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={getAiDraft} disabled={aiLoading}
                  style={{ padding:'6px 14px', background:'#ECFDF5', color:'#065F46', border:'1px solid #A7F3D0', borderRadius:8, fontSize:12, fontWeight:500, cursor:'pointer' }}>
                  {aiLoading ? 'AI...' : '✦ AI Cavab'}
                </button>
                <button onClick={() => setShowCrmBanner(true)}
                  style={{ padding:'6px 14px', background:'#fff', color:'#374151', border:'1px solid #E5E7EB', borderRadius:8, fontSize:12, cursor:'pointer' }}>
                  Bağla
                </button>
              </div>
            </div>

            {/* Mesajlar */}
            <div style={{ flex:1, overflowY:'auto', padding:16, display:'flex', flexDirection:'column', gap:10 }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ alignSelf: msg.direction==='out' ? 'flex-end' : 'flex-start', maxWidth:'75%' }}>
                  <div style={{ padding:'10px 14px', borderRadius:12, fontSize:13, lineHeight:1.5,
                    background: msg.direction==='out' ? '#0F6E56' : '#fff',
                    color: msg.direction==='out' ? '#fff' : '#111827',
                    border: msg.direction==='in' ? '1px solid #E5E7EB' : 'none',
                    borderBottomRightRadius: msg.direction==='out' ? 3 : 12,
                    borderBottomLeftRadius: msg.direction==='in' ? 3 : 12,
                  }}>
                    {msg.content}
                  </div>
                  <div style={{ fontSize:10, color:'#9CA3AF', marginTop:3, textAlign: msg.direction==='out'?'right':'left' }}>
                    {new Date(msg.created_at).toLocaleTimeString('az', { hour:'2-digit', minute:'2-digit' })}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* CRM Banner */}
            {showCrmBanner && (
              <div style={{ margin:'0 16px 8px', padding:14, background:'#FFFBEB', border:'1px solid #FCD34D', borderRadius:12 }}>
                <div style={{ fontSize:12, fontWeight:600, color:'#92400E', marginBottom:8 }}>Bu nömrəni CRM-ə əlavə edək?</div>
                <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)}
                  style={{ width:'100%', padding:'7px 10px', border:'1px solid #FCD34D', borderRadius:8, fontSize:12, marginBottom:10, background:'#fff' }}>
                  <option value=''>Layihə seçin...</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={() => closeConversation(true)}
                    style={{ flex:1, padding:'7px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer' }}>
                    + Əlavə et
                  </button>
                  <button onClick={() => closeConversation(false)}
                    style={{ flex:1, padding:'7px', background:'#fff', color:'#374151', border:'1px solid #E5E7EB', borderRadius:8, fontSize:12, cursor:'pointer' }}>
                    Keç
                  </button>
                </div>
              </div>
            )}

            {/* Input */}
            <div style={{ padding:'10px 16px', borderTop:'1px solid #E5E7EB', background:'#fff', display:'flex', gap:8 }}>
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key==='Enter' && sendMessage()}
                placeholder="Cavab yazın..."
                style={{ flex:1, padding:'10px 14px', border:'1px solid #E5E7EB', borderRadius:10, fontSize:13, outline:'none' }} />
              <button onClick={sendMessage} disabled={sending || !input.trim()}
                style={{ padding:'10px 20px', background: sending||!input.trim() ? '#9CA3AF' : '#0F6E56', color:'#fff', border:'none', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer' }}>
                Göndər
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Sağ panel */}
      <div style={{ width:320, borderLeft:'1px solid #E5E7EB', display:'flex', flexDirection:'column', background:'#fff' }}>
        {/* Tabs */}
        <div style={{ display:'flex', borderBottom:'1px solid #F3F4F6' }}>
          {(['ai','templates','info'] as const).map(tab => (
            <button key={tab} onClick={() => setRightTab(tab)}
              style={{ flex:1, padding:'12px 0', border:'none', background:'none', cursor:'pointer', fontSize:12,
                fontWeight: rightTab===tab ? 600 : 400,
                color: rightTab===tab ? '#0F6E56' : '#9CA3AF',
                borderBottom: rightTab===tab ? '2px solid #0F6E56' : '2px solid transparent' }}>
              {tab==='ai' ? 'AI Cavab' : tab==='templates' ? 'Şablonlar' : 'Müştəri'}
            </button>
          ))}
        </div>

        {/* AI Cavab tab */}
        {rightTab==='ai' && (
          <div style={{ padding:14, flex:1 }}>
            {!selected ? (
              <div style={{ color:'#9CA3AF', fontSize:13, textAlign:'center', marginTop:40 }}>Söhbət seçin</div>
            ) : aiLoading ? (
              <div style={{ color:'#9CA3AF', fontSize:13, textAlign:'center', marginTop:40 }}>AI cavab hazırlayır...</div>
            ) : aiDraft ? (
              <div style={{ background:'#FFFBEB', border:'1px solid #FCD34D', borderRadius:12, padding:14 }}>
                <div style={{ fontSize:11, fontWeight:600, color:'#92400E', marginBottom:8 }}>AI Təklifi</div>
                <textarea value={aiDraft} onChange={e => setAiDraft(e.target.value)}
                  style={{ width:'100%', border:'none', background:'transparent', fontSize:13, color:'#374151', resize:'vertical', minHeight:80, outline:'none', lineHeight:1.5, boxSizing:'border-box' }} />
                <div style={{ display:'flex', gap:8, marginTop:10 }}>
                  <button onClick={sendAiDraft}
                    style={{ padding:'6px 14px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer' }}>
                    Göndər
                  </button>
                  <button onClick={() => { setInput(aiDraft); setAiDraft(''); }}
                    style={{ padding:'6px 14px', background:'#fff', color:'#374151', border:'1px solid #E5E7EB', borderRadius:8, fontSize:12, cursor:'pointer' }}>
                    Düzəlt
                  </button>
                  <button onClick={() => setAiDraft('')}
                    style={{ padding:'6px 14px', background:'#FEF2F2', color:'#DC2626', border:'1px solid #FCA5A5', borderRadius:8, fontSize:12, cursor:'pointer' }}>
                    Rədd et
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign:'center', marginTop:40 }}>
                <div style={{ color:'#9CA3AF', fontSize:13, marginBottom:16 }}>AI cavab almaq üçün yuxarıdakı "AI Cavab" düyməsinə basın</div>
                <button onClick={getAiDraft}
                  style={{ padding:'10px 20px', background:'#0F6E56', color:'#fff', border:'none', borderRadius:10, fontSize:13, fontWeight:600, cursor:'pointer' }}>
                  ✦ AI Cavab al
                </button>
              </div>
            )}
          </div>
        )}

        {/* Şablonlar tab */}
        {rightTab==='templates' && (
          <div style={{ flex:1, overflowY:'auto' }}>
            {templates.length===0 ? (
              <div style={{ color:'#9CA3AF', fontSize:13, textAlign:'center', marginTop:40 }}>Şablon yoxdur</div>
            ) : templates.map(tmpl => (
              <div key={tmpl.id}
                style={{ margin:'8px 12px', padding:12, border:'1px solid #E5E7EB', borderRadius:10, cursor:'pointer', borderLeft:`3px solid #${tmpl.color}` }}
                onClick={() => setInput(tmpl.content)}>
                <div style={{ fontWeight:600, fontSize:12, color:'#111827', marginBottom:4 }}>{tmpl.title}</div>
                <div style={{ fontSize:11, color:'#6B7280', lineHeight:1.5,
                  overflow:'hidden', textOverflow:'ellipsis', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' as any }}>
                  {tmpl.content}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Müştəri tab */}
        {rightTab==='info' && (
          <div style={{ padding:16, flex:1 }}>
            {!selected ? (
              <div style={{ color:'#9CA3AF', fontSize:13, textAlign:'center', marginTop:40 }}>Söhbət seçin</div>
            ) : (
              <>
                <div style={{ width:48, height:48, borderRadius:24, background:'#DBEAFE', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:600, color:'#1D4ED8', marginBottom:12 }}>
                  {(selected.customer_name || selected.customer_phone).slice(0,2).toUpperCase()}
                </div>
                <div style={{ fontWeight:600, fontSize:14, color:'#111827' }}>{selected.customer_name || selected.customer_phone}</div>
                <div style={{ fontSize:12, color:'#6B7280', marginTop:4 }}>{selected.customer_phone}</div>
                <div style={{ marginTop:16, display:'flex', flexDirection:'column', gap:12 }}>
                  {[
                    {label:'Kanal', val: selected.channel.charAt(0).toUpperCase()+selected.channel.slice(1)},
                    {label:'Mesaj sayı', val: selected.msg_count},
                    {label:'AI istifadə', val: selected.ai_used ? 'Bəli' : 'Xeyr'},
                    {label:'CRM', val: selected.crm_added ? 'Əlavə edilib' : 'Əlavə edilməyib'},
                  ].map((row,i) => (
                    <div key={i} style={{ fontSize:12 }}>
                      <div style={{ color:'#9CA3AF', marginBottom:2 }}>{row.label}</div>
                      <div style={{ fontWeight:500, color:'#111827' }}>{row.val}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
