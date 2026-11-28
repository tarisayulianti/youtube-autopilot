import { getAccounts, upsertAccount } from './db.js';
import { getOAuth2Client } from './oauth.js';
import { getTaskById, addHistoryEntry, getQueue, saveQueue } from './queue-db.js';
import { getDB, saveDB } from '../../db.js';
import fs from 'fs';
import { isMockSimulationActive } from '../../core/runtime/simulation-mode.js';

export interface UploadProgressState {
  taskId: string;
  videoId?: string;
  title: string;
  totalBytes: number;
  transferredBytes: number;
  progress: number;
  uploadSpeed: number; // bytes/sec
  eta: number; // seconds
  retries: number;
  stage: string;
  workerId: string;
}

let activeUploadState: UploadProgressState | null = null;

/**
 * Returns the current active upload health telemetry.
 */
export function getActiveUploadProgress(): UploadProgressState | null {
  return activeUploadState;
}

/**
 * K3: setter progress upload aktif — dipakai juga oleh googleapis-uploader
 * agar widget "YOUTUBE CONNECTOR ACTIVE" di UI menampilkan progress upload
 * nyata (bukan hanya upload resumable fetch).
 */
export function setActiveUploadProgress(state: UploadProgressState | null): void {
  activeUploadState = state;
}

/** K3: patch sebagian field progress upload aktif (tanpa mengganti objek). */
export function updateUploadProgress(patch: Partial<UploadProgressState>): void {
  if (!activeUploadState) return;
  activeUploadState = { ...activeUploadState, ...patch };
}

/**
 * OAuth Token Manager: Loads and automatically refreshes access tokens.
 */
export async function getValidAccessToken(channelId: string): Promise<string> {
  const accounts = getAccounts();
  const account = accounts.find(a => a.id === channelId);
  if (!account) {
    throw new Error(`Connected YouTube account not found for channel: ${channelId}`);
  }

  // Check if token is mock
  if (account.accessToken === 'mock_access_token_v3' || account.accessToken.startsWith('mock_access_token_') || !account.refreshToken) {
    return account.accessToken;
  }

  // Check if token is expired or close to expiry (within 5 minutes lookahead)
  const isExpired = !account.expiresAt || Date.now() + 5 * 60 * 1000 >= account.expiresAt;
  if (isExpired) {
    console.log(`[TOKEN_MANAGER] Access token expired or expiring soon for channel ${channelId}. Refreshing...`);
    const oauthClient = getOAuth2Client();
    if (!oauthClient) {
      console.warn(`[TOKEN_MANAGER] OAuth client credentials not set. Falling back to current token.`);
      return account.accessToken;
    }

    try {
      oauthClient.setCredentials({
        refresh_token: account.refreshToken
      });
      const { credentials } = await oauthClient.refreshAccessToken();
      const newAccessToken = credentials.access_token;
      const newExpiresAt = credentials.expiry_date;
      
      if (newAccessToken) {
        account.accessToken = newAccessToken;
        if (newExpiresAt) {
          account.expiresAt = newExpiresAt;
        } else {
          account.expiresAt = Date.now() + 3600 * 1000;
        }
        upsertAccount(account);
        console.log(`[TOKEN_MANAGER] Successfully refreshed and persisted token for channel: ${channelId}`);
        return newAccessToken;
      }
    } catch (err: any) {
      console.error(`[TOKEN_MANAGER] Failed to refresh token:`, err);
      throw new Error(`Token refresh failed: ${err.message}`);
    }
  }

  return account.accessToken;
}

/**
 * Utility function to sleep with backoff.
 */
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Resumable Upload Manager & Upload Progress Engine
 * Dispatches video upload, tracking chunks, retries, speed, and ETA.
 */
export async function executeResumableUpload(
  taskId: string,
  payload: {
    title: string;
    description?: string;
    tags?: string[];
    category?: string;
    language?: string;
    visibility?: 'private' | 'unlisted' | 'public';
    scheduledTime?: string;
    videoPath?: string;
    channelId: string;
  },
  workerId: string
): Promise<string> {
  const { title, description, tags, category, language, visibility, scheduledTime, videoPath, channelId } = payload;
  
  // 1. Resolve Account & Acquire Token
  const accounts = getAccounts();
  const account = accounts.find(a => a.id === channelId);
  if (!account) {
    throw new Error(`Channel account not found: ${channelId}`);
  }

  const accessToken = await getValidAccessToken(channelId);
  const isMockMode = isMockSimulationActive() || accessToken.startsWith('mock_') || accessToken === 'mock_access_token_v3' || !process.env.GOOGLE_CLIENT_ID;

  addHistoryEntry(taskId, 'Acquired OAuth Token', 'OAuth Token Manager successfully validated and loaded active credentials.', 'publisher');

  // Define video data buffer & stats
  let videoBuffer: Buffer;
  if (videoPath && fs.existsSync(videoPath)) {
    videoBuffer = fs.readFileSync(videoPath);
  } else if (isMockMode) {
    // Simulator mock: generate an in-memory small mock video representation (e.g. 2MB)
    const size = 2 * 1024 * 1024; // 2MB
    videoBuffer = Buffer.alloc(size);
    // Write fake MP4 headers
    videoBuffer.write('ftypmp42', 4);
  } else {
    // K3: mode nyata WAJIB punya file video asli. Jangan pernah mengunggah
    // byte karangan ke channel YouTube sungguhan — gagal jujur.
    activeUploadState = null;
    throw new Error(
      `File video tidak ditemukan: ${videoPath || '(videoPath kosong)'}. Upload nyata dibatalkan — tidak ada file video untuk diunggah ke YouTube.`
    );
  }

  const totalBytes = videoBuffer.length;
  const chunkSize = 256 * 1024; // 256KB chunks (perfect for granularity and progress monitoring)
  
  let transferredBytes = 0;
  let retryCount = 0;
  const maxRetries = 5;
  const uploadStartTime = Date.now();

  // Initialize progress tracking
  activeUploadState = {
    taskId,
    title,
    totalBytes,
    transferredBytes: 0,
    progress: 0,
    uploadSpeed: 0,
    eta: 9999,
    retries: 0,
    stage: 'INITIATING_SESSION',
    workerId
  };

  addHistoryEntry(taskId, 'Initiating Session', 'Creating YouTube resumable upload session on Google Accounts servers.', 'publisher');

  if (isMockMode) {
    // RUN HIGH-FIDELITY SIMULATOR
    console.log(`[MOCK_UPLOADER] Running high-fidelity resumable uploader simulator for task: ${taskId}`);
    
    // Simulate session initiation latency
    await wait(800);
    activeUploadState.stage = 'UPLOADING_CHUNKS';

    const titleLower = title.toLowerCase();
    const shouldSimulateFailure = titleLower.includes('[fail]') || titleLower.includes('[error]');

    while (transferredBytes < totalBytes) {
      // Check for cancellation
      const freshTask = getTaskById(taskId);
      if (!freshTask || freshTask.status === 'CANCELLED') {
        activeUploadState = null;
        throw new Error('Upload cancelled by operator.');
      }

      // Simulate network jitter / retry on the 3rd chunk if scheduled to retry or test robustness
      if (transferredBytes === chunkSize * 3 && titleLower.includes('[retry]') && retryCount === 0) {
        retryCount++;
        activeUploadState.retries = retryCount;
        activeUploadState.stage = 'RETRYING_CONNECTION';
        addHistoryEntry(taskId, 'Network Interruption', `Chunk upload interrupted. Initiating exponential backoff retry #${retryCount}.`, 'publisher');
        await wait(2000); // Backoff wait
        activeUploadState.stage = 'UPLOADING_CHUNKS';
        addHistoryEntry(taskId, 'Resuming Upload', `Re-established channel. Resuming upload at byte offset ${transferredBytes}.`, 'publisher');
      }

      // Simulate a hard terminal error
      if (shouldSimulateFailure && transferredBytes === chunkSize * 4) {
        activeUploadState = null;
        throw new Error('Simulation Error: Upload interrupted with terminal SocketException (500).');
      }

      // Transfer one chunk
      const nextChunkSize = Math.min(chunkSize, totalBytes - transferredBytes);
      await wait(300); // simulated transport latency for 256KB chunk
      transferredBytes += nextChunkSize;

      // Calculate speed & ETA
      const elapsedSec = (Date.now() - uploadStartTime) / 1000;
      const speed = elapsedSec > 0 ? Math.round(transferredBytes / elapsedSec) : 102400; // fallback speed
      const progressPercent = Math.round((transferredBytes / totalBytes) * 100);
      const remainingBytes = totalBytes - transferredBytes;
      const eta = speed > 0 ? Math.round(remainingBytes / speed) : 0;

      activeUploadState.transferredBytes = transferredBytes;
      activeUploadState.progress = progressPercent;
      activeUploadState.uploadSpeed = speed;
      activeUploadState.eta = eta;

      // Log progress periodically in queue-db
      const q = getQueue();
      const qIdx = q.findIndex(t => t.id === taskId);
      if (qIdx >= 0) {
        q[qIdx].progress = Math.min(95, Math.round(5 + (progressPercent * 0.85))); // leave 10% for finalization
        q[qIdx].currentStage = 'EXECUTE PUBLISH';
        q[qIdx].elapsedTime = Date.now() - uploadStartTime;
        q[qIdx].estimatedRemaining = eta * 1000;
        saveQueue(q);
      }
    }

    // Finalize
    activeUploadState.stage = 'FINALIZING_VIDEO';
    addHistoryEntry(taskId, 'Finalizing Video', 'Processing upload completion, extracting official YouTube videoId.', 'publisher');
    await wait(600);

    const mockVideoId = `yt-mock-${Math.random().toString(36).substring(2, 11)}`;
    activeUploadState = null;
    return mockVideoId;

  } else {
    // RUN REAL GOOGLE YOUTUBE RESUMABLE UPLOAD
    console.log(`[REAL_UPLOADER] Running real YouTube Resumable Upload for task: ${taskId}`);

    // Create session payload
    const metadata = {
      snippet: {
        title,
        description: description || 'Uploaded autonomously via Publishing Autopilot Worker.',
        tags: tags || [],
        categoryId: category || '22', // People & Blogs default
        defaultLanguage: language || 'en'
      },
      status: {
        privacyStatus: visibility || 'private',
        ...(scheduledTime ? { publishAt: new Date(scheduledTime).toISOString() } : {})
      }
    };

    let sessionUrl = '';
    
    // Initiate Upload Session with Retry Logic
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-Upload-Content-Length': totalBytes.toString(),
            'X-Upload-Content-Type': 'video/*'
          },
          body: JSON.stringify(metadata)
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Google Upload Initiation failed (${response.status}): ${errText}`);
        }

        const location = response.headers.get('Location');
        if (!location) {
          throw new Error('No Location header returned from resumable upload initiation.');
        }

        sessionUrl = location;
        break; // Success!
      } catch (err: any) {
        if (attempt === maxRetries) {
          activeUploadState = null;
          throw new Error(`Fatal: Failed to initiate upload session after ${maxRetries} attempts: ${err.message}`);
        }
        retryCount++;
        activeUploadState.retries = retryCount;
        const backoff = Math.pow(2, attempt) * 1000;
        console.warn(`[REAL_UPLOADER] Session initiation error: ${err.message}. Retrying in ${backoff}ms...`);
        activeUploadState.stage = 'RETRYING_CONNECTION';
        await wait(backoff);
        activeUploadState.stage = 'INITIATING_SESSION';
      }
    }

    activeUploadState.stage = 'UPLOADING_CHUNKS';

    // Upload Chunks Loop
    while (transferredBytes < totalBytes) {
      // Check cancellation
      const freshTask = getTaskById(taskId);
      if (!freshTask || freshTask.status === 'CANCELLED') {
        activeUploadState = null;
        throw new Error('Upload cancelled by operator.');
      }

      const nextChunkSize = Math.min(chunkSize, totalBytes - transferredBytes);
      const chunkBuffer = videoBuffer.subarray(transferredBytes, transferredBytes + nextChunkSize);

      let chunkSuccess = false;

      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          const response = await fetch(sessionUrl, {
            method: 'PUT',
            headers: {
              'Content-Length': nextChunkSize.toString(),
              'Content-Range': `bytes ${transferredBytes}-${transferredBytes + nextChunkSize - 1}/${totalBytes}`
            },
            body: chunkBuffer
          });

          // HTTP 308 Resume Incomplete is expected and means the chunk was received!
          // HTTP 200 or 201 means final completion!
          if (response.status === 308 || response.status === 200 || response.status === 201) {
            transferredBytes += nextChunkSize;
            chunkSuccess = true;

            // Update state
            const elapsedSec = (Date.now() - uploadStartTime) / 1000;
            const speed = elapsedSec > 0 ? Math.round(transferredBytes / elapsedSec) : 102400;
            const progressPercent = Math.round((transferredBytes / totalBytes) * 100);
            const remainingBytes = totalBytes - transferredBytes;
            const eta = speed > 0 ? Math.round(remainingBytes / speed) : 0;

            activeUploadState.transferredBytes = transferredBytes;
            activeUploadState.progress = progressPercent;
            activeUploadState.uploadSpeed = speed;
            activeUploadState.eta = eta;

            // Log progress in queue db
            const q = getQueue();
            const qIdx = q.findIndex(t => t.id === taskId);
            if (qIdx >= 0) {
              q[qIdx].progress = Math.min(95, Math.round(5 + (progressPercent * 0.85)));
              q[qIdx].currentStage = 'EXECUTE PUBLISH';
              q[qIdx].elapsedTime = Date.now() - uploadStartTime;
              q[qIdx].estimatedRemaining = eta * 1000;
              saveQueue(q);
            }

            // If final, parse videoId
            if (response.status === 200 || response.status === 201) {
              const body = await response.json();
              const videoId = body.id;
              if (!videoId) {
                throw new Error('YouTube API succeeded but returned no video ID in JSON payload.');
              }
              activeUploadState = null;
              return videoId;
            }

            break; // Proceed to next chunk
          } else if (response.status === 500 || response.status === 503) {
            throw new Error(`Transient Google Server Error (${response.status})`);
          } else {
            const errText = await response.text();
            throw new Error(`Google Chunk upload failed (${response.status}): ${errText}`);
          }

        } catch (err: any) {
          if (attempt === maxRetries) {
            activeUploadState = null;
            throw new Error(`Fatal: Failed to upload chunk at offset ${transferredBytes} after ${maxRetries} attempts: ${err.message}`);
          }

          retryCount++;
          activeUploadState.retries = retryCount;
          const backoff = Math.pow(2, attempt) * 1000;
          console.warn(`[REAL_UPLOADER] Chunk upload error: ${err.message}. Retrying in ${backoff}ms...`);
          activeUploadState.stage = 'RETRYING_CONNECTION';
          await wait(backoff);
          activeUploadState.stage = 'UPLOADING_CHUNKS';

          // Query the YouTube server to see how many bytes were actually received
          try {
            const queryRes = await fetch(sessionUrl, {
              method: 'PUT',
              headers: {
                'Content-Range': `bytes */${totalBytes}`
              }
            });

            if (queryRes.status === 308) {
              const range = queryRes.headers.get('Range');
              if (range) {
                const parts = range.replace('bytes=', '').split('-');
                const receivedBytes = parseInt(parts[1], 10) + 1;
                console.log(`[REAL_UPLOADER] Resumable sync: Google reports ${receivedBytes} bytes received.`);
                transferredBytes = receivedBytes;
                break; // Resume from correct offset
              }
            }
          } catch (queryErr) {
            console.error('[REAL_UPLOADER] Resumable range sync failed:', queryErr);
          }
        }
      }

      if (!chunkSuccess) {
        activeUploadState = null;
        throw new Error(`Fatal: Chunk upload loop aborted due to repeated transport failures.`);
      }
    }

    activeUploadState = null;
    throw new Error('Upload completed without receiving terminal 200/201 status.');
  }
}
