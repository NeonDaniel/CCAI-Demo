import React, { useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { X, Users } from 'lucide-react';
import Toggle from './Toggle';
import { useAppConfig } from '../contexts/AppConfigContext';

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
};

const modal = {
  background: 'var(--bg-primary)', borderRadius: 16, padding: 0, width: 560,
  maxWidth: '95vw', maxHeight: '85vh', overflow: 'hidden',
  boxShadow: 'var(--shadow-xl, 0 20px 60px rgba(0,0,0,0.25))',
  display: 'flex', flexDirection: 'column',
};

const header = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: '20px 24px', borderBottom: '1px solid var(--border-primary)',
};

const tabRow = {
  display: 'flex', gap: 4, padding: '12px 16px 0',
  borderBottom: '1px solid var(--border-primary)',
};

const tabBtn = (active) => ({
  display: 'flex', alignItems: 'center', gap: 8,
  padding: '10px 14px', background: 'transparent',
  border: 'none', borderBottom: active ? '2px solid var(--accent-primary, #6366f1)' : '2px solid transparent',
  color: active ? 'var(--accent-primary, #6366f1)' : 'var(--text-secondary)',
  cursor: 'pointer', fontSize: 13.5, fontWeight: 500,
  marginBottom: -1,
});

const body = { padding: 24, overflowY: 'auto', flex: 1 };

const SettingsModal = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('advisors');
  const { advisors, isAdvisorEnabled, setAdvisorEnabled } = useAppConfig();

  // Prevent close-on-text-select (mousedown-in, mouseup-out drag)
  const mouseDownOnOverlay = useRef(false);
  const onOverlayDown = (e) => { mouseDownOnOverlay.current = e.target === e.currentTarget; };
  const onOverlayUp = (e) => {
    if (mouseDownOnOverlay.current && e.target === e.currentTarget) onClose();
    mouseDownOnOverlay.current = false;
  };

  const advisorEntries = Object.entries(advisors || {});
  const enabledCount = advisorEntries.filter(([id]) => isAdvisorEnabled(id)).length;
  const setAll = (enabled) => {
    advisorEntries.forEach(([id]) => setAdvisorEnabled(id, enabled));
  };

  return ReactDOM.createPortal(
    <div style={overlay} onMouseDown={onOverlayDown} onMouseUp={onOverlayUp}>
      <div style={modal}>
        <div style={header}>
          <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 18 }}>Settings</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4, display: 'flex' }} aria-label="Close settings">
            <X size={20} />
          </button>
        </div>

        <div style={tabRow}>
          <button style={tabBtn(activeTab === 'advisors')} onClick={() => setActiveTab('advisors')}>
            <Users size={15} /> Advisors
          </button>
        </div>

        <div style={body}>
          {activeTab === 'advisors' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
                    Active advisors
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {enabledCount} of {advisorEntries.length} active · turn an advisor off to keep them out of your conversations
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => setAll(true)} style={miniBtn}>Enable all</button>
                  <button onClick={() => setAll(false)} style={miniBtn}>Disable all</button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {advisorEntries.length === 0 && (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
                    No advisors configured.
                  </div>
                )}
                {advisorEntries.map(([id, advisor]) => {
                  const IconComponent = advisor.icon;
                  const enabled = isAdvisorEnabled(id);
                  return (
                    <div
                      key={id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '12px 4px',
                        borderTop: '1px solid var(--border-primary)',
                        opacity: enabled ? 1 : 0.55,
                        transition: 'opacity .15s ease',
                      }}
                    >
                      <div
                        style={{
                          width: 36, height: 36, borderRadius: 8,
                          background: advisor.bgColor, color: advisor.color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0, overflow: 'hidden',
                        }}
                      >
                        {advisor.avatarUrl
                          ? <img src={advisor.avatarUrl} alt={advisor.name} style={{ width: 36, height: 36, objectFit: 'cover' }}/>
                          : <IconComponent size={18}/>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {advisor.name}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {advisor.description || advisor.role || ''}
                        </div>
                      </div>
                      <Toggle
                        checked={enabled}
                        onChange={(next) => setAdvisorEnabled(id, next)}
                        label={`Toggle ${advisor.name}`}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

const miniBtn = {
  background: 'transparent',
  border: '1px solid var(--border-primary)',
  color: 'var(--text-secondary)',
  fontSize: 12,
  padding: '5px 10px',
  borderRadius: 6,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

export default SettingsModal;
