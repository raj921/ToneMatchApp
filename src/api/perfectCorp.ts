// YouCam / Perfect Corp API integration — AI Skin Tone Analysis
// Base: https://yce-api-01.makeupar.com
// Docs: https://docs.perfectcorp.com/reference/ai_skin_tone_analysis
// API key: https://yce.perfectcorp.com/api-console/en/api-keys/
// Playground: https://yce.perfectcorp.com/api-console/en/api-playground/

const API_BASE = 'https://yce-api-01.makeupar.com';
const API_KEY = process.env.EXPO_PUBLIC_YOUCAM_API_KEY || '';

// ─── Auth ────────────────────────────────────────────────────────────────────

function authHeader(): Record<string, string> {
  if (!API_KEY) {
    throw new Error('Missing EXPO_PUBLIC_YOUCAM_API_KEY');
  }

  return { Authorization: `Bearer ${API_KEY}` };
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface FileUploadRequest {
  content_type: string;
  file_name: string;
  file_size: number;
}

export interface FileUploadResponse {
  file_id: string;
  requests: Array<{
    method: string;
    url: string;
    headers: Record<string, string>;
  }>;
}

type AnalysisFeature = 'skin-tone-analysis' | 'skin-analysis';

export interface SkinToneResult {
  skin_color?: string;
  color?: {
    skin_color?: string;
  };
  hair_color?: string;
  eye_color?: string;
  eyebrow_color?: string;
  lip_color?: string;
}

export interface TaskResultResponse {
  task_status: 'running' | 'success' | 'error';
  results?: SkinToneResult;
  error?: string;
}

export interface SkinAnalysisOutput {
  type: string;
  ui_score: number;
  raw_score?: number;
  region?: string;
  mask_urls?: string[];
  output_mask_name?: string;
}

export interface SkinAnalysisResultResponse {
  task_status: 'running' | 'success' | 'error';
  results?: {
    output?: SkinAnalysisOutput[];
  } & Record<string, unknown>;
  error?: string;
}

// ─── Step 1: File upload init ────────────────────────────────────────────────

async function initFileUploadForFeature(
  feature: AnalysisFeature,
  version: 'v2.0' | 'v2.1',
  content_type: string,
  file_name: string,
  file_size: number,
): Promise<FileUploadResponse> {
  const response = await fetch(`${API_BASE}/s2s/${version}/file/${feature}`, {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: [{ content_type, file_name, file_size }],
    }),
  });

  if (!response.ok) {
    throw new Error(`File upload init failed: ${response.status}`);
  }

  const json = await response.json();
  const file = json.data?.files?.[0];
  if (!file) throw new Error('No file data in upload init response');

  return { file_id: file.file_id, requests: file.requests };
}

export async function initFileUpload(
  content_type: string,
  file_name: string,
  file_size: number,
): Promise<FileUploadResponse> {
  return initFileUploadForFeature('skin-tone-analysis', 'v2.0', content_type, file_name, file_size);
}

export async function initSkinAnalysisFileUpload(
  content_type: string,
  file_name: string,
  file_size: number,
): Promise<FileUploadResponse> {
  return initFileUploadForFeature('skin-analysis', 'v2.1', content_type, file_name, file_size);
}

// ─── Step 2: Upload to presigned S3 URL ─────────────────────────────────────────

async function uploadWithXHR(url: string, method: string, headers: Record<string, string>, blob: Blob): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);

    const forbidden = new Set(['host', 'content-length', 'connection', 'keep-alive', 'transfer-encoding', 'te', 'trailer', 'upgrade', 'via']);
    const headerEntries = Object.entries(headers)
      .filter(([key]) => !forbidden.has(key.toLowerCase()));

    for (const [key, value] of headerEntries) {
      try { xhr.setRequestHeader(key, value); } catch { /* browser-rejected header */ }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`S3 upload failed: ${xhr.status}`));
      }
    };
    xhr.onerror = () => {
      reject(new Error('S3 upload network error'));
    };
    xhr.ontimeout = () => {
      reject(new Error('S3 upload timed out'));
    };
    xhr.timeout = 30000;
    xhr.send(blob);
  });
}

export async function uploadToPresignedUrl(
  uploadInfo: FileUploadResponse['requests'][0],
  blob: Blob,
): Promise<void> {
  try {
    const response = await fetch(uploadInfo.url, {
      method: uploadInfo.method,
      headers: uploadInfo.headers,
      body: blob,
    });
    if (!response.ok) throw new Error(`S3 upload failed: ${response.status}`);
  } catch (fetchError) {
    if (typeof document !== 'undefined' && typeof XMLHttpRequest !== 'undefined') {
      try {
        await uploadWithXHR(uploadInfo.url, uploadInfo.method, uploadInfo.headers, blob);
        return;
      } catch {
        /* XHR fallback also failed — throw original error */
      }
    }
    throw fetchError;
  }
}

// ─── Step 3: Submit skin tone analysis task ──────────────────────────────────────

export async function submitSkinToneTask(file_id: string): Promise<string> {
  const response = await fetch(`${API_BASE}/s2s/v2.0/task/skin-tone-analysis`, {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      src_file_id: file_id,
      face_angle_strictness_level: 'high',
    }),
  });

  if (!response.ok) throw new Error(`Task submit failed: ${response.status}`);

  const json = await response.json();
  return json.data?.task_id;
}

// ─── Step 4: Poll task result ────────────────────────────────────────────────────

export async function pollTaskResult(
  taskId: string,
  maxAttempts = 30,
  intervalMs = 3000,
): Promise<TaskResultResponse> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(
      `${API_BASE}/s2s/v2.0/task/skin-tone-analysis/${taskId}`,
      { headers: authHeader() },
    );

    if (!response.ok) throw new Error(`Poll failed: ${response.status}`);

    const json = await response.json();
    const data: TaskResultResponse = json.data;

    if (data && (data.task_status === 'success' || data.task_status === 'error')) {
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Task timed out');
}

// ─── Skin Analysis (AISA) API ──────────────────────────────────────────────────

export async function submitSkinAnalysisTask(file_id: string): Promise<string> {
  const response = await fetch(`${API_BASE}/s2s/v2.1/task/skin-analysis`, {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      src_file_id: file_id,
      dst_actions: [
        "hd_acne", "hd_dark_circle", "hd_oiliness", "hd_pore", "hd_redness", "hd_texture", "hd_wrinkle", "hd_radiance", "hd_moisture"
      ],
      format: "json",
    }),
  });

  if (!response.ok) throw new Error(`Skin Analysis submit failed: ${response.status}`);

  const json = await response.json();
  return json.data?.task_id;
}

export async function pollSkinAnalysisTask(
  taskId: string,
  maxAttempts = 30,
  intervalMs = 3000,
): Promise<SkinAnalysisResultResponse> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(
      `${API_BASE}/s2s/v2.1/task/skin-analysis/${taskId}`,
      { headers: authHeader() },
    );

    if (!response.ok) throw new Error(`Skin Analysis poll failed: ${response.status}`);

    const json = await response.json();
    const data: SkinAnalysisResultResponse = json.data;

    if (data && (data.task_status === 'success' || data.task_status === 'error')) {
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Skin Analysis Task timed out');
}

// ─── Full pipeline ───────────────────────────────────────────────────────────

export async function runSkinToneAnalysis(
  content_type: string,
  file_name: string,
  file_size: number,
  fileBlob: Blob,
): Promise<TaskResultResponse> {
  const uploadInfo = await initFileUpload(content_type, file_name, file_size);
  await uploadToPresignedUrl(uploadInfo.requests[0], fileBlob);
  const taskId = await submitSkinToneTask(uploadInfo.file_id);
  return pollTaskResult(taskId);
}

export async function runFullAnalysis(
  content_type: string,
  file_name: string,
  file_size: number,
  fileBlob: Blob,
): Promise<{ toneResult: TaskResultResponse; analysisResult: SkinAnalysisResultResponse }> {
  const [toneUploadInfo, skinAnalysisUploadInfo] = await Promise.all([
    initFileUpload(content_type, file_name, file_size),
    initSkinAnalysisFileUpload(content_type, file_name, file_size),
  ]);

  await Promise.all([
    uploadToPresignedUrl(toneUploadInfo.requests[0], fileBlob),
    uploadToPresignedUrl(skinAnalysisUploadInfo.requests[0], fileBlob),
  ]);
  
  const [toneTaskId, analysisTaskId] = await Promise.all([
    submitSkinToneTask(toneUploadInfo.file_id),
    submitSkinAnalysisTask(skinAnalysisUploadInfo.file_id)
  ]);
  
  const [toneResult, analysisResult] = await Promise.all([
    pollTaskResult(toneTaskId),
    pollSkinAnalysisTask(analysisTaskId)
  ]);
  
  return { toneResult, analysisResult };
}

// ─── Makeup Virtual Try-On ──────────────────────────────────────────────────

export interface MakeupVTOEffect {
  category: 'foundation';
  palettes: Array<{
    color: string;
    colorIntensity: number;
    coverageIntensity: number;
    glowIntensity: number;
  }>;
}

export interface MakeupVTOResult {
  task_status: 'running' | 'success' | 'error';
  results?: {
    url?: string;
    composite_image?: string;
    image_url?: string;
  };
  error?: string;
}

export async function submitMakeupVTOTask(
  file_id: string,
  foundationHex: string,
): Promise<string> {
  const response = await fetch(`${API_BASE}/s2s/v2.0/task/makeup-vto`, {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      src_file_id: file_id,
      effects: [{
        category: 'foundation',
        palettes: [{
          color: foundationHex,
          colorIntensity: 100,
          coverageIntensity: 95,
          glowIntensity: 5,
        }],
      }],
    }),
  });

  if (!response.ok) throw new Error(`Makeup VTO submit failed: ${response.status}`);

  const json = await response.json();
  return json.data?.task_id;
}

export async function pollMakeupVTOTask(
  taskId: string,
  maxAttempts = 30,
  intervalMs = 3000,
): Promise<MakeupVTOResult> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(
      `${API_BASE}/s2s/v2.0/task/makeup-vto/${taskId}`,
      { headers: authHeader() },
    );

    if (!response.ok) throw new Error(`Makeup VTO poll failed: ${response.status}`);

    const json = await response.json();
    const data: MakeupVTOResult = json.data;

    if (data && (data.task_status === 'success' || data.task_status === 'error')) {
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Makeup VTO task timed out');
}

export async function runFoundationTryOn(
  content_type: string,
  file_name: string,
  file_size: number,
  fileBlob: Blob,
  foundationHex: string,
): Promise<MakeupVTOResult> {
  const uploadResponse = await fetch(`${API_BASE}/s2s/v2.0/file/makeup-vto`, {
    method: 'POST',
    headers: { ...authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      files: [{ content_type, file_name, file_size }],
    }),
  });

  if (!uploadResponse.ok) throw new Error(`Makeup VTO file init failed: ${uploadResponse.status}`);

  const uploadJson = await uploadResponse.json();
  const file = uploadJson.data?.files?.[0];
  if (!file) throw new Error('No file data in upload init response');

  await uploadToPresignedUrl(file.requests[0], fileBlob);

  const taskId = await submitMakeupVTOTask(file.file_id, foundationHex);
  return pollMakeupVTOTask(taskId);
}
