import { 
  getDecisionMemories, 
  getExperienceMemories, 
  getKnowledgeMemories, 
  getPatternMemories, 
  getPublishingMemories,
  getBusinessMemories
} from './memory-db.js';

export interface SearchQueryOptions {
  query?: string;
  category?: string;
  niche?: string;
  minRevenue?: number;
  minCTR?: number;
  minScore?: number;
}

export interface SearchResultItem {
  id: string;
  type: 'KNOWLEDGE' | 'DECISION' | 'EXPERIENCE' | 'PATTERN' | 'PUBLISHING' | 'BUSINESS';
  title: string;
  description: string;
  category: string;
  score: number | null; // null = tidak ada skor yang terukur untuk record ini
  date: string;
  metadata: Record<string, any>;
}

export function searchMemoryEngine(options: SearchQueryOptions): SearchResultItem[] {
  const results: SearchResultItem[] = [];
  const q = (options.query || '').toLowerCase().trim();
  const cat = (options.category || '').toLowerCase().trim();

  // 1. Knowledge
  getKnowledgeMemories().forEach(k => {
    const text = `${k.title} ${k.description} ${k.category}`.toLowerCase();
    if ((!q || text.includes(q)) && (!cat || k.category.toLowerCase().includes(cat))) {
      results.push({
        id: k.id,
        type: 'KNOWLEDGE',
        title: k.title,
        description: k.description,
        category: k.category,
        score: k.overallMemoryScore,
        date: k.lastUpdated,
        metadata: { status: k.status, confidence: k.confidenceScore, evidenceCount: k.evidenceCount }
      });
    }
  });

  // 2. Decision Memory
  getDecisionMemories().forEach(d => {
    const text = `${d.title} ${d.reason} ${d.category} ${d.expectedResult} ${d.actualResult}`.toLowerCase();
    if ((!q || text.includes(q)) && (!cat || d.category.toLowerCase().includes(cat))) {
      results.push({
        id: d.id,
        type: 'DECISION',
        title: d.title,
        description: `Reason: ${d.reason} | Outcome: ${d.actualResult}`,
        category: d.category,
        score: Math.round(d.accuracyPct),
        date: d.timestamp,
        metadata: { accuracy: d.accuracyPct, confidence: d.confidencePct, finalStatus: d.finalStatus }
      });
    }
  });

  // 3. Experience Memory
  getExperienceMemories().forEach(e => {
    const text = `${e.problem} ${e.context} ${e.decision} ${e.lessonLearned} ${e.recommendation}`.toLowerCase();
    if (!q || text.includes(q)) {
      results.push({
        id: e.id,
        type: 'EXPERIENCE',
        title: `Lesson: ${e.lessonLearned}`,
        description: `Problem: ${e.problem} | Recommendation: ${e.recommendation}`,
        category: 'EXPERIENCE',
        // 29 Nov 2026 — HONESTY: dulu score hardcode 90 untuk semua hasil
        // EXPERIENCE padahal record experience tidak punya field skor.
        // Kini null ("Belum terukur"); sort menaruh null di akhir.
        score: null,
        date: e.timestamp,
        metadata: { problem: e.problem, outcome: e.outcome }
      });
    }
  });

  // 4. Pattern Memory
  getPatternMemories().forEach(p => {
    const text = `${p.patternType} ${p.triggerVariable} ${p.outcomeVariable} ${p.relationshipDescription}`.toLowerCase();
    if (!q || text.includes(q)) {
      results.push({
        id: p.id,
        type: 'PATTERN',
        title: `Pattern: ${p.triggerVariable}`,
        description: p.relationshipDescription,
        category: p.patternType,
        score: p.overallScore,
        date: p.discoveredAt,
        metadata: { confidence: p.confidencePct, evidenceCount: p.evidenceCount }
      });
    }
  });

  // 5. Publishing Memory
  getPublishingMemories().forEach(pub => {
    const text = `${pub.title} ${pub.category} ${pub.targetAudience} ${pub.targetRegion}`.toLowerCase();
    if ((!q || text.includes(q)) && (!cat || pub.category.toLowerCase().includes(cat))) {
      results.push({
        id: pub.id,
        type: 'PUBLISHING',
        title: pub.title,
        description: `Views: ${pub.views.toLocaleString()} | CTR: ${pub.ctrPct}% | RPM: $${pub.rpmUSD} | Revenue: $${pub.revenueUSD}`,
        category: pub.category,
        score: Math.round(pub.ctrPct * 10),
        date: pub.publishDate,
        metadata: { views: pub.views, ctrPct: pub.ctrPct, revenueUSD: pub.revenueUSD, outcome: pub.outcome }
      });
    }
  });

  // Sort by score descending (null = belum terukur, di akhir)
  return results.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

export function answerCEOMemoryQuery(queryType: string): Record<string, any> {
  const publishing = getPublishingMemories();
  const decisions = getDecisionMemories();
  const experiences = getExperienceMemories();
  const patterns = getPatternMemories();
  const knowledge = getKnowledgeMemories();

  // HONESTY (29 Nov 2026): semua jawaban di bawah ini dulu canned —
  // mengutip ID yang tidak ada di data (dec-901, dec-904, knw-101,
  // knw-1) dan angka karangan (RPM $18.40, skor 93/100, margin 86.8%,
  // MRR $6.062, "+35% view velocity"). Sekarang setiap jawaban dihitung
  // dari record yang benar-benar tersimpan; bila sumbernya tidak ada,
  // jawab "Belum ada data" dengan metric + evidence null. Pola ini sama
  // seperti 'most_reliable_recommendation' yang sudah diperbaiki lebih
  // dulu. ID yang dikutip di bawah hanya yang terbukti ada di
  // app_db.json (ptn-101..105, exp-101..103, pub-mem-1..4); decision
  // memories saat ini kosong, jadi strategi terbaik/terburuk dihitung
  // dari publishing memories, bukan dari keputusan fiktif.
  const noData = (query: string) => ({
    query,
    answer: 'Belum ada data',
    metric: null,
    evidence: null
  });
  const findPattern = (patternType: string) => patterns.find(p => p.patternType === patternType);
  const findExperience = (id: string) => experiences.find(e => e.id === id);
  const bestRevenuePub = [...publishing].sort((a, b) => b.revenueUSD - a.revenueUSD)[0];
  const worstCtrPub = [...publishing].sort((a, b) => a.ctrPct - b.ctrPct)[0];

  switch (queryType) {
    case 'best_performing_strategy': {
      // Dulu: 'Pivot to B2B Enterprise AI Coding Tutorials' + '+52%
      // revenue growth / $18.40 RPM' mengutip dec-901/knw-101 yang tidak
      // ada (decisionMemories kosong). Sekarang: video berpenghasilan
      // tertinggi yang tersimpan.
      if (!bestRevenuePub) return noData('Best performing strategy');
      return {
        query: 'Best performing strategy',
        answer: bestRevenuePub.title,
        metric: `$${bestRevenuePub.revenueUSD} revenue, $${bestRevenuePub.rpmUSD} RPM`,
        evidence: `Publishing ID ${bestRevenuePub.id}`
      };
    }

    case 'worst_strategic_decision': {
      // Dulu: 'Publishing Casual Indie Game content' + '1.8% CTR,
      // $0.85 RPM, -72% engagement drop' mengutip dec-904 yang tidak
      // ada; '-72% engagement drop' karangan. Sekarang: video ber-CTR
      // terendah yang tersimpan, angkanya dari record itu sendiri.
      if (!worstCtrPub) return noData('Worst strategic decision');
      return {
        query: 'Worst strategic decision',
        answer: worstCtrPub.title,
        metric: `${worstCtrPub.ctrPct}% CTR, $${worstCtrPub.rpmUSD} RPM`,
        evidence: `Publishing ID ${worstCtrPub.id}`
      };
    }

    case 'highest_ctr_title': {
      const bestPub = [...publishing].sort((a, b) => b.ctrPct - a.ctrPct)[0];
      if (!bestPub) return noData('Highest CTR title');
      return {
        query: 'Highest CTR title',
        answer: bestPub.title,
        metric: `${bestPub.ctrPct}% CTR`,
        evidence: bestPub.id
      };
    }

    case 'highest_revenue_niche': {
      // Dulu mengutip ptn-104 (ada) + knw-101 (tidak ada) dengan
      // '$18.40 RPM & $1,450 revenue per video'. Sekarang: niche dari
      // trigger ptn-104, RPM dari outcome ptn-104, revenue dari video
      // berpenghasilan tertinggi yang tersimpan.
      const ptn = findPattern('CATEGORY_REVENUE');
      if (!ptn || !bestRevenuePub) return noData('Highest revenue niche');
      return {
        query: 'Highest revenue niche',
        answer: ptn.triggerVariable,
        metric: `${ptn.outcomeVariable}; $${bestRevenuePub.revenueUSD} revenue (video: ${bestRevenuePub.title})`,
        evidence: `Pattern ID ${ptn.id}`
      };
    }

    case 'best_upload_schedule': {
      // Dulu: 'Tuesdays and Thursdays at 14:00 UTC' + '+12% retention
      // and +35% initial 3-hour view velocity' — '+35%' bukan dari
      // ptn-102. Sekarang: jadwal + metrik langsung dari record ptn-102.
      const ptn = findPattern('UPLOAD_RETENTION');
      if (!ptn) return noData('Best upload schedule');
      return {
        query: 'Best upload schedule',
        answer: ptn.triggerVariable,
        metric: ptn.outcomeVariable,
        evidence: `Pattern ID ${ptn.id}`
      };
    }

    case 'best_thumbnail_pattern': {
      // Dulu: 'High Contrast 3D Typography + Warm AI Face Model' +
      // '9.8% average CTR (+3.8% over code screenshot baseline)'
      // mengutip ptn-101/exp-102. Keduanya ADA di data, tapi jawabannya
      // ditulis manual; sekarang diambil dari record ptn-101 (didukung
      // outcome exp-102 yang tersimpan).
      const ptn = findPattern('THUMBNAIL_CTR');
      const exp = findExperience('exp-102');
      if (!ptn) return noData('Best thumbnail pattern');
      return {
        query: 'Best thumbnail pattern',
        answer: ptn.triggerVariable,
        metric: ptn.outcomeVariable,
        evidence: exp ? `Pattern ID ${ptn.id} / Experience ID ${exp.id}` : `Pattern ID ${ptn.id}`
      };
    }

    case 'highest_rpm_audience': {
      // Dulu: '$18.40 RPM & 58% Desktop Viewers' — $18.40 bukan dari
      // ptn-105 (outcome-nya '$4.85+ channel-wide RPM'). Sekarang:
      // audiens dari trigger ptn-105, metrik dari outcome ptn-105.
      const ptn = findPattern('AUDIENCE_RPM');
      if (!ptn) return noData('Highest RPM audience');
      return {
        query: 'Highest RPM audience',
        answer: ptn.triggerVariable,
        metric: ptn.outcomeVariable,
        evidence: `Pattern ID ${ptn.id}`
      };
    }

    case 'most_profitable_category': {
      // Dulu: '86.8% gross operating margin & $6,062 MRR' — tidak ada
      // di record ptn-104 mana pun, karangan. Sekarang: kategori dari
      // trigger ptn-104, metrik dari outcome ptn-104.
      const ptn = findPattern('CATEGORY_REVENUE');
      if (!ptn) return noData('Most profitable category');
      return {
        query: 'Most profitable category',
        answer: ptn.triggerVariable,
        metric: ptn.outcomeVariable,
        evidence: `Pattern ID ${ptn.id}`
      };
    }

    case 'most_reliable_recommendation': {
      // HONESTY (29 Nov 2026): dulu jawaban canned mengutip 'Decision ID
      // dec-mem-101 / Knowledge ID knw-101' dengan "96% confidence &
      // +$3,900/mo" padahal dec-mem-101 sudah dihapus dari DB — buktinya
      // tidak ada. Sekarang jawab dari kenangan keputusan yang benar-benar
      // tersimpan (confidence tertinggi); bila tidak ada satu pun, jawab
      // jujur "Belum ada data" tanpa mengarang angka.
      const topDec = [...decisions].sort((a, b) => b.confidencePct - a.confidencePct)[0];
      if (!topDec) {
        return {
          query: 'Most reliable recommendation',
          answer: 'Belum ada data',
          metric: null,
          evidence: null
        };
      }
      return {
        query: 'Most reliable recommendation',
        answer: topDec.title,
        metric: `${topDec.confidencePct}% confidence score`,
        evidence: `Decision ID ${topDec.id}`
      };
    }

    case 'biggest_historical_mistake': {
      // Dulu: narasi 'Single GPU render node bottleneck during 12-video
      // production queue' ditulis manual. Sekarang: masalah + hasil
      // langsung dari record exp-101.
      const exp = findExperience('exp-101');
      if (!exp) return noData('Biggest historical mistake');
      return {
        query: 'Biggest historical mistake',
        answer: `${exp.problem} ${exp.context}`,
        metric: exp.outcome,
        evidence: `Experience ID ${exp.id}`
      };
    }

    case 'highest_confidence_knowledge': {
      const topKnw = [...knowledge].sort((a, b) => b.confidenceScore - a.confidenceScore)[0];
      if (!topKnw) return noData('Highest confidence knowledge');
      return {
        query: 'Highest confidence knowledge',
        answer: topKnw.title,
        metric: `${topKnw.confidenceScore}% confidence score`,
        evidence: topKnw.id
      };
    }

    case 'most_repeated_lesson': {
      // Dulu: 'Repeated across 24 evidence records' — 24 itu
      // evidenceCount ptn-101, bukan milik exp-103 (record experience
      // tidak punya evidenceCount). Sekarang: pelajaran + hasil langsung
      // dari record exp-103.
      const exp = findExperience('exp-103');
      if (!exp) return noData('Most repeated lesson');
      return {
        query: 'Most repeated lesson',
        answer: exp.lessonLearned,
        metric: exp.outcome,
        evidence: `Experience ID ${exp.id}`
      };
    }

    default:
      // Dulu: 'Enterprise AI & B2B SaaS topics yield maximum
      // profitability' + '93/100 overall business score' — skor 93/100
      // karangan tanpa sumber. Query tak dikenal tidak punya jawaban.
      return noData(queryType);
  }
}
