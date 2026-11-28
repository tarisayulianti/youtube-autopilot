import {
  ExecutiveDecisionItem,
  ChannelStrategicScore,
  CEOStrategicReport,
  saveStrategicReport
} from './strategy-db.js';
import { analyzeChannelPerformance } from './channel-analyzer.js';

// Skor strategis channel.
// Sebelumnya 10 komponen skor hardcode (growth 92, revenue 90, roi 95,
// dst.) beserta overallScore hasil rata-rata tertimbang — semuanya angka
// karangan tanpa dasar hitung. Sekarang semua komponen dan overallScore
// = null: tidak ada metrik revenue, pertumbuhan periode sebelumnya, ROI,
// maupun risiko yang bisa diukur dari data yang ada. Struktur skor
// dipertahankan (bukan dihapus) agar tab/fitur tetap ada dan bisa diisi
// saat ada sumber data yang nyata.
export function calculateChannelStrategicScore(): ChannelStrategicScore {
  const components = {
    growth: null,
    revenue: null,
    audience: null,
    retention: null,
    ctr: null,
    consistency: null,
    risk: null,
    innovation: null,
    roi: null,
    diversification: null
  };

  return {
    overallScore: null, // tidak ada komponen yang bisa dihitung
    updatedAt: new Date().toISOString(),
    components
  };
}

// Keputusan eksekutif.
// Sebelumnya 4 keputusan hardcode ("Double Down on AI & Automation
// Workflows", "Terminate Casual Gaming Walkthroughs", dst.) dengan
// confidence 90–98 dan dampak terukur ("+35% views", "+$2.400/bulan")
// yang semuanya mengacu ke niche/format yang TIDAK ADA di riwayat video
// nyata channel ini. Tidak ada dasar data untuk satu pun keputusan itu,
// jadi fungsi ini mengembalikan [] (belum ada keputusan yang bisa
// dibenarkan data) sampai ada analisis niche/ROI nyata yang mendasarinya.
export function generateExecutiveDecisions(): ExecutiveDecisionItem[] {
  return [];
}

export function generateCEOReport(reportType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' = 'MONTHLY'): CEOStrategicReport | null {
  const score = calculateChannelStrategicScore();
  const decisions = generateExecutiveDecisions();
  const kpiPeriod = reportType === 'ANNUAL' ? 'YEARLY' : reportType;
  const kpis = analyzeChannelPerformance(kpiPeriod);
  if (kpis === null) {
    // Data riwayat belum cukup — jangan simpan laporan karangan.
    return null;
  }

  const revenueText = kpis.revenue === null
    ? 'Belum ada data revenue'
    : `$${kpis.revenue.toLocaleString()}`;
  const rpmText = kpis.rpm === null ? 'Belum ada data RPM' : `$${kpis.rpm} RPM`;
  const ctrText = kpis.ctr === null ? 'Belum ada data CTR' : `${kpis.ctr}% CTR (median riwayat)`;

  const report: CEOStrategicReport = {
    id: `rpt-${Date.now()}`,
    reportType,
    generatedAt: new Date().toISOString(),
    strategicScore: score,
    executiveSummary: `Ringkasan dari ${kpis.uploadsCount} video riwayat dengan total ${kpis.views.toLocaleString()} views dan ${kpis.watchTimeHours.toLocaleString()} jam watch time. ${revenueText}; ${rpmText}; ${ctrText}. Skor strategis belum bisa dihitung karena tidak ada data revenue, pertumbuhan periode sebelumnya, maupun ROI.`,
    strengths: [
      `Riwayat ${kpis.uploadsCount} video dengan total ${kpis.views.toLocaleString()} views`,
      ...(kpis.ctr !== null ? [`CTR median riwayat ${kpis.ctr}%`] : []),
      ...(kpis.retention !== null ? [`Retensi median riwayat ${kpis.retention}%`] : [])
    ],
    weaknesses: [
      'Belum ada data revenue / RPM',
      'Belum ada data pertumbuhan periode sebelumnya',
      `Riwayat hanya ${kpis.uploadsCount} video — sampel kecil, estimasi belum stabil`
    ],
    risks: [
      'Estimasi dari sampel kecil bisa berubah besar saat video baru masuk',
      'Tidak ada data analitik YouTube yang tersinkron (impressions, subscriber)'
    ],
    opportunities: [
      'Sinkronkan channel YouTube agar data analitik (impressions, subscriber, revenue) masuk',
      'Tambah video agar sampel riwayat lebih besar dan estimasi lebih stabil'
    ],
    strategicPriorities: [
      'Lengkapi data riwayat sebelum mengambil keputusan berbasis angka',
      'Fokus ke konsistensi upload agar sampel riwayat bertambah'
    ],
    recommendedActions: decisions,
    version: 1
  };

  saveStrategicReport(report);
  return report;
}
