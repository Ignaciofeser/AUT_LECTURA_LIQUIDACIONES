import React, { useState } from 'react';

interface HeaderProps {
  webhookUrl: string;
  setWebhookUrl: (url: string) => void;
  onGoHome?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  webhookUrl,
  setWebhookUrl,
  onGoHome,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [tempUrl, setTempUrl] = useState(webhookUrl);

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    setWebhookUrl(tempUrl);
    setShowConfig(false);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b select-none text-slate-100"
      style={{
        background: '#505a69', // Slate-grey from screenshot
        borderColor: 'rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Top Teal indicator line */}
      <div
        className="h-1 w-full"
        style={{
          background: 'linear-gradient(90deg, transparent, #83b39c, #83b39c, transparent)',
        }}
      />

      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Corporate Title */}
        <div 
          onClick={onGoHome}
          className="flex items-center gap-4 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <div className="relative shrink-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden"
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
              style={{ background: '#83b39c', borderColor: '#505a69' }}
            />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-white leading-tight tracking-wide">
              Validador de Liquidaciones COMEX
            </h1>
            <p className="text-[11px] font-bold tracking-wide mt-0.5" style={{ color: 'rgba(131, 179, 156, 0.9)' }}>
              Grupo Los Lazos · Proyecto IDP
            </p>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-4">
          {/* Configure Webhook Button */}
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200"
            style={{
              background: 'rgba(255, 255, 255, 0.07)',
              borderColor: showConfig ? '#83b39c' : 'rgba(255, 255, 255, 0.12)',
              color: showConfig ? '#83b39c' : '#cbd5e1',
            }}
          >
            ⚙️ Webhook
          </button>
        </div>
      </div>

      {/* Collapsible Webhook Settings panel */}
      {showConfig && (
        <div
          className="border-t px-6 py-3.5 animate-fade-in"
          style={{
            background: '#47515f',
            borderColor: 'rgba(255, 255, 255, 0.08)',
          }}
        >
          <form onSubmit={handleSaveWebhook} className="max-w-xl mx-auto flex gap-3 items-center">
            <div className="flex-1 flex flex-col gap-1">
              <label className="text-[9px] font-extrabold text-slate-300 uppercase tracking-wider">
                URL del Webhook de n8n
              </label>
              <input
                type="text"
                value={tempUrl}
                onChange={(e) => setTempUrl(e.target.value)}
                className="bg-white/10 text-xs text-white font-mono px-3 py-1.5 rounded-lg border border-white/20 focus:outline-none focus:border-[#83b39c] w-full"
                placeholder="http://localhost:5678/webhook-test/procesar"
              />
            </div>
            <div className="flex gap-2 self-end">
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-[#83b39c] text-[#505a69] rounded-lg text-xs font-bold transition-all hover:bg-[#5f8d77]"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempUrl(webhookUrl);
                  setShowConfig(false);
                }}
                className="px-3.5 py-1.5 bg-white/10 text-slate-200 rounded-lg text-xs font-bold transition-all hover:bg-white/20"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
};
