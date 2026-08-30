'use client';

import { useState } from 'react';

export default function ToolsClient() {
  const [status, setStatus] = useState('mounting');
  console.log('[DEBUG] ToolsClient render, status:', status);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  fetch('/api/tools', { signal: controller.signal })
    .then((r) => {
      console.log('[DEBUG] response:', r.status);
      clearTimeout(timeout);
      setStatus('got ' + r.status);
      return r.json();
    })
    .then((d) => {
      console.log('[DEBUG] json ok, len:', (d.tools || d).length);
      setStatus('ok ' + (d.tools || d).length);
    })
    .catch((e) => {
      console.error('[DEBUG] error:', e.name, e.message);
      clearTimeout(timeout);
      setStatus('err: ' + e.name);
    });

  return <div style={{ padding: 20 }}>Status: {status}</div>;
}
