import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import ErrorBoundary from './components/ErrorBoundary.tsx';
import './index.css';

// T1: fallback halaman penuh bila App gagal render saat boot.
// ErrorBoundary di dalam App hanya membungkus tab aktif; tanpa boundary di
// sini, error pada render awal App (atau modulnya) menghasilkan layar putih
// tanpa pesan apa pun. Style inline sengaja dipakai agar fallback tetap
// tampil meski CSS gagal dimuat.
function FullPageBootError() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        color: '#e2e8f0',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '24px',
      }}
    >
      <div style={{maxWidth: '480px', textAlign: 'center'}}>
        <h1 style={{fontSize: '18px', fontWeight: 600, marginBottom: '8px'}}>
          Aplikasi gagal dimuat
        </h1>
        <p style={{fontSize: '14px', color: '#94a3b8', marginBottom: '20px'}}>
          Terjadi kesalahan saat menampilkan dashboard. Coba muat ulang
          halaman — biasanya ini terjadi karena file aplikasi yang tersimpan
          di cache sudah kedaluwarsa.
        </p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '10px 20px',
            fontSize: '14px',
            fontWeight: 600,
            color: '#0f172a',
            background: '#e2e8f0',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Muat Ulang Halaman
        </button>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary name="YouTube AI Autopilot" fallback={<FullPageBootError />}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
