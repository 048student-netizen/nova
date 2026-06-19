import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import InputBar from '../components/InputBar';
import client from '../api/client';

export default function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(chatId ? parseInt(chatId) : null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  /* ── Load all chats ── */
  const loadChats = useCallback(async () => {
    try {
      const { data } = await client.get('/api/chats');
      setChats(data);
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { loadChats(); }, [loadChats]);

  /* ── Load messages when chat changes ── */
  useEffect(() => {
    if (!activeChatId) { setMessages([]); return; }
    (async () => {
      try {
        const { data } = await client.get(`/api/chats/${activeChatId}`);
        setMessages(data.messages);
        navigate(`/chat/${activeChatId}`, { replace: true });
      } catch (e) { console.error(e); }
    })();
  }, [activeChatId, navigate]);

  /* ── Create new chat ── */
  const handleNewChat = useCallback(() => {
    setActiveChatId(null);
    setMessages([]);
    navigate('/chat');
  }, [navigate]);

  /* ── Delete chat ── */
  const handleDeleteChat = useCallback(async (id) => {
    try {
      await client.delete(`/api/chats/${id}`);
      setChats(prev => prev.filter(c => c.id !== id));
      if (activeChatId === id) {
        setActiveChatId(null);
        setMessages([]);
        navigate('/chat', { replace: true });
      }
    } catch (e) { console.error(e); }
  }, [activeChatId, navigate]);

  /* ── Send message ── */
  const handleSend = useCallback(async ({ text, model, imageFile, audioFile, docFile }) => {
    let cid = activeChatId;

    /* Auto-create a chat if none active */
    if (!cid) {
      try {
        const { data } = await client.post('/api/chats');
        setChats(prev => [data, ...prev]);
        cid = data.id;
        setActiveChatId(cid);
        navigate(`/chat/${cid}`, { replace: true });
      } catch (e) { console.error(e); return; }
    }

    /* Optimistic user bubble */
    const userMsg = {
      id: Date.now(), role: 'user', content: text || '[media]',
      has_image: !!imageFile, has_audio: !!audioFile, created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const fd = new FormData();
      if (text) fd.append('message', text);
      if (model) fd.append('model', model);
      if (imageFile) fd.append('image', imageFile);
      if (audioFile) fd.append('audio', audioFile);
      if (docFile) fd.append('doc', docFile);

      const { data } = await client.post(`/api/chats/${cid}/message`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const aiMsg = {
        id: data.message_id, role: 'assistant', content: data.reply,
        provider: data.provider, reason: data.reason, complexity: data.complexity,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, aiMsg]);

      /* Refresh chat list to get updated title */
      loadChats();
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now(), role: 'assistant',
        content: '⚠️ Something went wrong. Please try again.',
        provider: 'error', created_at: new Date().toISOString(),
      }]);
    } finally { setLoading(false); }
  }, [activeChatId, navigate, loadChats]);

  return (
    <div style={styles.root}>
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(v => !v)}
        onNewChat={handleNewChat}
        onSelectChat={id => { setActiveChatId(id); }}
        onDeleteChat={handleDeleteChat}
      />

      <div style={{ ...styles.main, marginLeft: sidebarOpen ? 'var(--sidebar-open)' : 'var(--sidebar-closed)' }}>
        <ChatWindow messages={messages} loading={loading} />
        <InputBar onSend={handleSend} disabled={loading} />
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', height: '100vh', background: 'var(--bg-base)', overflow: 'hidden' },
  main: {
    flex: 1, display: 'flex', flexDirection: 'column',
    transition: 'margin-left var(--dur-slow) var(--ease-out)',
    minWidth: 0,
    height: '100vh',
  },
};
