export interface ExecutiveMessage {
  id: string;
  from: string;
  subject: string;
  body: string;
  isRead: boolean;
  actionRequired: boolean;
  timestamp: string;
}

export class ExecutiveInbox {
  private static messages: ExecutiveMessage[] = [
    {
      id: "msg_auto_1",
      from: "System",
      subject: "Welcome to Autonomous CEO",
      body: "Your executive suite is ready.",
      isRead: false,
      actionRequired: false,
      timestamp: new Date().toISOString()
    }
  ];

  public static getMessages(): ExecutiveMessage[] {
    return [...this.messages];
  }

  public static markAsRead(id: string) {
    const msg = this.messages.find(m => m.id === id);
    if (msg) msg.isRead = true;
  }
}
