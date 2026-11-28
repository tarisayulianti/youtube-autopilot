import { SimulatedScenario } from './simulation-types.js';

export function runScenarioGeneration(
  originalTitle: string,
  originalTopic: string,
  originalThumbStyle: string,
  originalTime: string,
  originalFormat: string
): SimulatedScenario[] {
  const list: SimulatedScenario[] = [];
  const baseId = 'sc-gen-' + Date.now();

  // 1. Clean the title and topic words to assemble relevant variation fillers
  const topicClean = originalTopic || 'AI Development';
  
  // Extract key action nouns for titles
  let titleCore = originalTitle;
  if (originalTitle.toLowerCase().startsWith('how to ')) {
    titleCore = originalTitle.substring(7);
  }
  
  // High CTR templates
  const titleTemplates = [
    `How I Learned ${topicClean} In 30 Days`,
    `Learn ${topicClean} Faster Than Most Developers`,
    `5 ${topicClean} Skills Nobody Teaches`,
    `Building A ${titleCore || 'Custom App'} From Scratch`,
    `The Cold Truth About ${topicClean} In 2026`,
    `Why I'm Moving All My Code To ${topicClean}`,
    `This Simple ${topicClean} Setup Saved My Business`
  ];

  const thumbnailStyles = [
    'Neon Outlines / Cyber Glow',
    'Clean Editorial Sans',
    'Technical Graph Overlays',
    'Minimalist Photographic'
  ];

  const publishTimes = [
    '19:00 UTC',
    '12:00 UTC',
    '04:00 UTC',
    '15:00 UTC'
  ];

  const alternativeTopics = [
    'AI Development',
    'SaaS Databases',
    'TypeScript Frameworks',
    'API Orchestration'
  ].filter(t => t !== originalTopic);

  const alternativeFormats = [
    'Tutorial',
    'Case Study',
    'Listicle',
    'Opinion Essay / Story'
  ];

  // A. Generate Title variations
  titleTemplates.forEach((t, i) => {
    list.push({
      scenarioId: `${baseId}-title-${i}`,
      title: t,
      topic: originalTopic,
      thumbnailStyle: originalThumbStyle,
      publishTime: originalTime,
      format: originalFormat,
      isAlternativeOf: 'original',
      sourceType: 'Title'
    });
  });

  // B. Generate Thumbnail style variations
  thumbnailStyles.forEach((style, i) => {
    if (style !== originalThumbStyle) {
      list.push({
        scenarioId: `${baseId}-thumb-${i}`,
        title: originalTitle,
        topic: originalTopic,
        thumbnailStyle: style,
        publishTime: originalTime,
        format: originalFormat,
        isAlternativeOf: 'original',
        sourceType: 'Thumbnail'
      });
    }
  });

  // C. Generate Publish Hour variations
  publishTimes.forEach((time, i) => {
    if (time !== originalTime) {
      list.push({
        scenarioId: `${baseId}-time-${i}`,
        title: originalTitle,
        topic: originalTopic,
        thumbnailStyle: originalThumbStyle,
        publishTime: time,
        format: originalFormat,
        isAlternativeOf: 'original',
        sourceType: 'PublishTime'
      });
    }
  });

  // D. Generate Topic variations
  alternativeTopics.slice(0, 3).forEach((topic, i) => {
    list.push({
      scenarioId: `${baseId}-topic-${i}`,
      title: originalTitle,
      topic: topic,
      thumbnailStyle: originalThumbStyle,
      publishTime: originalTime,
      format: originalFormat,
      isAlternativeOf: 'original',
      sourceType: 'Topic'
    });
  });

  // E. Generate Format variations
  alternativeFormats.forEach((format, i) => {
    if (format !== originalFormat) {
      list.push({
        scenarioId: `${baseId}-fmt-${i}`,
        title: originalTitle,
        topic: originalTopic,
        thumbnailStyle: originalThumbStyle,
        publishTime: originalTime,
        format: format,
        isAlternativeOf: 'original',
        sourceType: 'Format'
      });
    }
  });

  return list;
}
