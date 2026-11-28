import { 
  getAccounts, 
  upsertAccount, 
  addSyncJob, 
  updateSyncJob,
  getChannelSnapshots,
  addChannelSnapshot, 
  upsertVideoSnapshot 
} from './db.js';
import { 
  fetchChannelMetadata, 
  fetchVideos, 
  fetchAnalytics 
} from './api-connector.js';
import { getDB, saveDB } from '../../db.js';

export async function runChannelSync(channelId: string): Promise<void> {
  const accounts = getAccounts();
  const account = accounts.find((a) => a.id === channelId);
  if (!account) {
    throw new Error(`No connected account found with channel ID: ${channelId}`);
  }

  // Create a tracking sync job record
  const jobId = `job-${Date.now()}`;
  addSyncJob({
    id: jobId,
    channelId,
    status: 'running',
    startedAt: new Date().toISOString(),
    recordsSyncedCount: 0
  });

  // Run the fetch in background (non-blocking)
  // Inside the promise, handle error catches so we update the job with failures
  Promise.resolve().then(async () => {
    try {
      const nowString = new Date().toISOString();
      const lastSync = (account as any).lastSyncTimestamp; // Incremental Sync timestamp check

      // K2: snapshot terakhir SEBELUM sync ini, untuk menghitung selisih (diff)
      // dari data nyata — bukan konstanta karangan. Diambil sebelum
      // addChannelSnapshot di bawah menambahkan snapshot baru.
      const prevSnapshots = getChannelSnapshots(channelId);
      const prevSnapshot = prevSnapshots.length > 0 ? prevSnapshots[prevSnapshots.length - 1] : undefined;

      // 1. Fetch channel info
      const channelMeta = await fetchChannelMetadata(account.accessToken, account.refreshToken);
      
      // Update account info based on fresh fetch
      account.channelName = channelMeta.name;
      account.handle = channelMeta.handle;
      account.avatar = channelMeta.avatar;
      (account as any).lastSyncTimestamp = nowString;
      upsertAccount(account);

      // 2. Fetch channel analytics metrics
      const analytics = await fetchAnalytics(account.accessToken, account.refreshToken, channelId, lastSync);

      // Save YouTube Channel snapshot in DB
      addChannelSnapshot({
        id: `snap-${Date.now()}`,
        channelId,
        timestamp: nowString,
        subscribers: channelMeta.subscribers,
        views: analytics.views,
        watchTime: analytics.watchTimeHours,
        ctr: analytics.averageCtr
      });

      // 3. Fetch recent videos (Incremental filter check)
      const videos = await fetchVideos(account.accessToken, account.refreshToken);
      let newVideosCount = 0;

      for (const vid of videos) {
        // Incremental sync logic: If the video was published before last synctimestamp and we have seen it,
        // we can still update its metrics, but count it as synced
        if (lastSync && new Date(vid.publishedAt).getTime() < new Date(lastSync).getTime()) {
          // It's an existing video, we update snapshot metrics
        } else {
          newVideosCount++;
        }

        upsertVideoSnapshot({
          id: `vsnap-${vid.id}`,
          videoId: vid.id,
          channelId,
          timestamp: nowString,
          title: vid.title,
          description: vid.description,
          publishedAt: vid.publishedAt,
          views: vid.views,
          likes: vid.likes,
          comments: vid.comments,
          ctr: analytics.averageCtr, // Match channel-level or video-level CTR
          tags: vid.tags
        });
      }

      // 4. Update the active dashboard and main DB structure for immediate backward-compatibility UI response!
      const mainDb = getDB();
      
      // Merge into mainDb.channel
      // K2: selisih (diff) dihitung dari snapshot sync sebelumnya; bila belum ada
      // snapshot sebelumnya, diff = 0 (belum diketahui) — bukan konstanta karangan
      // (sebelumnya: subscribersDiff 4200, viewsDiff 15400, ctrDiff 0.3).
      // Field yang tidak disediakan API (returningViewers) dipertahankan dari nilai
      // terakhir yang diketahui, bukan dihitung dari rasio karangan (subs * 0.35).
      const round1 = (n: number) => Math.round(n * 10) / 10;
      mainDb.channel = {
        id: channelMeta.id,
        name: channelMeta.name,
        handle: channelMeta.handle,
        avatar: channelMeta.avatar,
        subscribers: channelMeta.subscribers,
        subscribersDiff: prevSnapshot ? channelMeta.subscribers - prevSnapshot.subscribers : 0,
        views: analytics.views,
        viewsDiff: prevSnapshot ? analytics.views - prevSnapshot.views : 0,
        watchTime: analytics.watchTimeHours,
        watchTimeDiff: prevSnapshot ? round1(analytics.watchTimeHours - prevSnapshot.watchTime) : 0,
        ctr: analytics.averageCtr,
        ctrDiff: prevSnapshot ? round1(analytics.averageCtr - prevSnapshot.ctr) : 0,
        impression: analytics.averageCtr > 0
          ? Math.round(analytics.views / (analytics.averageCtr / 100))
          : (mainDb.channel.impression || 0),
        returningViewers: mainDb.channel.returningViewers || 0,
        niche: mainDb.channel.niche || "Connected YouTube Channel",
        isConnected: true
      };

      // Add or update videos in mainDb.videos array
      videos.forEach((v) => {
        const existingIdx = mainDb.videos.findIndex((ev) => ev.id === v.id || ev.id === `vsnap-${v.id}`);
        const existingVideo = existingIdx >= 0 ? mainDb.videos[existingIdx] : undefined;
        // K2: durasi tonton & persentase ditonton memakai nilai nyata dari
        // YouTube Analytics bila tersedia; bila tidak, pertahankan nilai terakhir
        // yang diketahui (bukan konstanta 420 detik / retentionRate). Shares tidak
        // disediakan API — pertahankan nilai lama, bukan likes * 0.1.
        const activeVideoData = {
          id: v.id,
          title: v.title,
          description: v.description,
          publishedAt: v.publishedAt,
          views: v.views,
          ctr: analytics.averageCtr,
          averageViewDuration: analytics.averageViewDuration ?? existingVideo?.averageViewDuration ?? 0,
          averagePercentageViewed: analytics.averageViewPercentage ?? existingVideo?.averagePercentageViewed ?? 0,
          likes: v.likes,
          comments: v.comments,
          shares: existingVideo?.shares ?? 0,
          tags: v.tags,
          category: "Tech",
          hookPattern: "Starts with instant real metrics breakdown",
          titleBlueprint: "Proven title layout format"
        };

        if (existingIdx >= 0) {
          mainDb.videos[existingIdx] = activeVideoData;
        } else {
          mainDb.videos.unshift(activeVideoData);
        }
      });

      saveDB(mainDb);

      // Finish tracking job with success
      updateSyncJob(jobId, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        recordsSyncedCount: videos.length + 1 // Videos list plus Channel profile
      });

      // Synchronize through the central Telemetry Bus to update EnterpriseState
      try {
        const { ConnectorRegistry } = await import("../../connectors/core/connector-registry");
        const { TelemetryBus } = await import("../../core/telemetry/telemetry-bus");
        const youtubeConnector = ConnectorRegistry.getInstance().get("youtube-performance");
        if (youtubeConnector) {
          const envelope = await youtubeConnector.sync();
          await TelemetryBus.getInstance().publish(envelope);
          console.info("[YOUTUBE_SYNC_ENGINE] Successfully published YouTube connector telemetry through Telemetry Bus!");
        } else {
          console.warn("[YOUTUBE_SYNC_ENGINE] youtube-performance connector not registered yet.");
        }
      } catch (busErr: any) {
        console.warn("[YOUTUBE_SYNC_ENGINE] Failed to publish YouTube telemetry to Telemetry Bus:", busErr.message);
      }

    } catch (e: any) {
      console.warn("Incremental background sync failed for channel:", channelId, e);
      updateSyncJob(jobId, {
        status: 'failed',
        completedAt: new Date().toISOString(),
        error: e.message || "Unknown background syncing error"
      });
    }
  });
}
