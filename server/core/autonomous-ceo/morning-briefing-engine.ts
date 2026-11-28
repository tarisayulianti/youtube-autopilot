export interface MorningBriefing {
  date: string;
  headline: string;
  keyMetrics: { name: string; value: string; trend: 'UP' | 'DOWN' | 'FLAT' }[];
  priorities: string[];
}

export class MorningBriefingEngine {
  public static generateBriefing(): MorningBriefing {
    // K4 (28 Nov 2026): headline/metrik lama adalah karangan
    // ("All systems are operational", "$4,200", "1,250") tanpa sumber data.
    // Tanpa data nyata, briefing jujur: tidak ada metrik.
    return {
      date: new Date().toISOString(),
      headline: "Good morning. Belum ada data — hubungkan akun agar briefing berisi data nyata.",
      keyMetrics: [],
      priorities: [
        "Hubungkan akun Google/YouTube dan isi kunci API agar briefing berisi data nyata."
      ]
    };
  }
}
