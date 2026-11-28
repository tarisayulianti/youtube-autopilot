# 334 Collaboration Runtime Flow

## Runtime Workflow Lifecycle

1. **Hierarchy Context Resolution**: Every incoming action resolves the bound Organization → Department → Team → Project → Workspace → Channel hierarchy.
2. **Task Creation & Assignment**: A task is initialized in `DRAFT` or `REVIEW` state by an operator or automated agent.
3. **Approval Escalation**: If the task involves publishing, rendering, or strategy change, an `ApprovalRequest` is enqueued in the Approval Center.
4. **Approval / CEO Override**: Approvers or the AI CEO (via Executive Override) sign off on the request.
5. **Activity & Notification Dispatch**: An audit trail record is written to `ActivityEngine` and in-app notifications are dispatched via `NotificationEngine`.
6. **Presence Propagation**: Real-time presence updates reflect active user states across projects and channels.
