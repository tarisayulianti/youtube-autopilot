export interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  description: string;
}

export class ExecutiveTimeline {
  private static events: TimelineEvent[] = [];

  public static logEvent(title: string, description: string) {
    this.events.unshift({
      id: `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      time: new Date().toISOString(),
      title,
      description
    });
  }

  public static getTimeline(): TimelineEvent[] {
    return [...this.events];
  }
}
