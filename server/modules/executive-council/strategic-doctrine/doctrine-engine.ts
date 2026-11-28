import { getDoctrineDB } from './doctrine-db';
import { StrategicDoctrine } from './strategic-types';

export interface DoctrineAlignmentReport {
  alignmentScore: number; // 0-100
  constitutionAligned: boolean;
  alignedArticles: number[];
  violatedArticles: number[];
  justification: string;
}

export function evaluateDoctrineAlignment(title: string, description: string): DoctrineAlignmentReport {
  const db = getDoctrineDB();
  const activeDoctrines = db.strategic_doctrines.filter(d => d.status === 'active');
  const constitution = db.executive_constitutions || [];

  const lowerTitle = title.toLowerCase();
  const lowerDesc = description.toLowerCase();

  const alignedArticles: number[] = [];
  const violatedArticles: number[] = [];
  let scoreAccumulator = 0;
  let matchesCount = 0;

  // Let's check alignment with active doctrines:
  activeDoctrines.forEach(doc => {
    // Basic semantic keyword matching
    const keywords = doc.title.toLowerCase().split(" ").concat(doc.category.toLowerCase().split(" "));
    const hasKeywordMatch = keywords.some(kw => kw.length > 3 && (lowerTitle.includes(kw) || lowerDesc.includes(kw)));

    // Let's find corresponding article
    const article = constitution.find(art => art.derivedFromDoctrineId === doc.id);

    if (hasKeywordMatch) {
      matchesCount++;
      // It's positive alignment!
      scoreAccumulator += doc.confidence;
      if (article) {
        alignedArticles.push(article.articleNumber);
      }
    } else {
      // Natural passive alignment (defaults to standard support)
      scoreAccumulator += (doc.confidence * 0.85);
    }
  });

  // Strict checks for violations
  // Article 3 says: strictly reject engagement maximization routines that compromise brand trust / Clickbait title overloading
  const isClickbaitCase = lowerTitle.includes('cognitive') || lowerTitle.includes('overload') || lowerTitle.includes('clickbait') || lowerTitle.includes('override');
  
  if (isClickbaitCase) {
    const article3 = constitution.find(art => art.articleNumber === 3);
    if (article3) {
      violatedArticles.push(3);
    }
    // High deduction
    scoreAccumulator = Math.max(20, scoreAccumulator - 45);
  }

  // Calculate final percentage
  const divisor = activeDoctrines.length || 1;
  let alignmentScore = Math.round(scoreAccumulator / divisor);
  
  // Guarantee range is bounds compliant
  alignmentScore = Math.min(100, Math.max(0, alignmentScore));

  const constitutionAligned = violatedArticles.length === 0;

  let justification = "Proposal aligns perfectly with established corporate long-horizon doctrines.";
  if (violatedArticles.length > 0) {
    justification = `CRITICAL WARNING: Proposal violates Strategic Constitution Article(s): ${violatedArticles.join(', ')}. Action risks brand integrity decay.`;
  } else if (alignedArticles.length > 0) {
    justification = `Validated in accordance with Strategic Constitution Article(s): ${alignedArticles.join(', ')}.`;
  }

  return {
    alignmentScore,
    constitutionAligned,
    alignedArticles,
    violatedArticles,
    justification
  };
}
