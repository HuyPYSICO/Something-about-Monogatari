import { useEffect, useMemo, useState } from 'react';
import { Check, Lock, UploadCloud, FolderUp, Link2, LogOut } from 'lucide-react';
import type { StoryArc } from '../data/monogatari-catalog';
import type { R2ConfigStatus } from '../lib/r2';
import { getUiText, type UiLanguage } from '../lib/i18n';

interface AdminStudioProps {
  arcs: StoryArc[];
  lang: UiLanguage;
  onLangChange: (lang: UiLanguage) => void;
  onRefreshCatalog: () => void;
  onOpenGuide: () => void;
}

interface AdminStatusResponse {
  configuredViaEnv: boolean;
  setupRequired: boolean;
  r2Status: R2ConfigStatus;
}

const MULTIPART_CHUNK_SIZE = 5 * 1024 * 1024; // 5 MiB minimum part size for S3/R2

export function AdminStudio({
  arcs,
  lang,
  onLangChange,
  onRefreshCatalog,
  onOpenGuide,
}: AdminStudioProps) {
  const t = getUiText(lang);
  const a = t.admin;

  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Episode selection & mapping form
  const allEpisodes = useMemo(
    () => arcs.flatMap((arc) => arc.episodes.map((ep) => ({ arc, ep }))),
    [arcs]
  );
  const [selectedEpId, setSelectedEpId] = useState<string>(allEpisodes[0]?.ep.id ?? 'bake-01');
  const currentPair = useMemo(
    () => allEpisodes.find((p) => p.ep.id === selectedEpId) ?? allEpisodes[0],
    [allEpisodes, selectedEpId]
  );

  const [videoKey, setVideoKey] = useState('');
  const [hlsKey, setHlsKey] = useState('');
  const [subLang, setSubLang] = useState<'vi' | 'en' | 'ja'>('vi');
  const [subKey, setSubKey] = useState('');
  const [subFormat, setSubFormat] = useState<'ass' | 'vtt'>('ass');
  const [mappingMessage, setMappingMessage] = useState<string | null>(null);

  // Upload state
  const [uploadPrefix, setUploadPrefix] = useState('monogatari/bakemonogatari/ep01');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStatusText, setUploadStatusText] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchAdminStatus = () => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: AdminStatusResponse) => setAdminStatus(data))
      .catch(() => undefined);
  };

  useEffect(() => {
    fetchAdminStatus();
  }, []);

  useEffect(() => {
    if (!currentPair) return;
    setVideoKey(currentPair.ep.r2VideoKey);
    setHlsKey(currentPair.ep.r2HlsKey);
    const matchingSub = currentPair.ep.r2Subtitles.find((s) => s.lang === subLang);
    setSubKey(matchingSub?.r2Key ?? `monogatari/subs/${currentPair.ep.id}.${subLang}.${subFormat}`);
    setUploadPrefix(currentPair.ep.r2HlsKey.replace(/\/[^/]+$/, ''));
  }, [currentPair, subLang, subFormat]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError(lang === 'en' ? 'Please enter your admin password.' : 'Vui lòng nhập mật khẩu quản trị.');
      return;
    }
    if (adminStatus?.setupRequired) {
      if (passcode.trim().length < 6) {
        setAuthError(
          lang === 'en'
            ? 'Admin password must be at least 6 characters.'
            : 'Mật khẩu quản trị cần tối thiểu 6 ký tự.'
        );
        return;
      }
      if (passcode.trim() !== confirmPasscode.trim()) {
        setAuthError(lang === 'en' ? 'Passwords do not match.' : 'Mật khẩu xác nhận không khớp.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = adminStatus?.setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || (lang === 'en' ? 'Authentication failed.' : 'Xác thực thất bại.'));
      }
      setToken(json.token);
      setPasscode('');
      setConfirmPasscode('');
      fetchAdminStatus();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : lang === 'en' ? 'Authentication error.' : 'Lỗi xác thực.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveMapping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !currentPair) return;
    setMappingMessage(null);
    try {
      const res = await fetch(`/api/admin/episodes/${encodeURIComponent(currentPair.ep.id)}/mapping`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          r2VideoKey: videoKey.trim(),
          r2HlsKey: hlsKey.trim(),
          subtitleLang: subLang,
          subtitleKey: subKey.trim(),
          subtitleFormat: subFormat,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || (lang === 'en' ? 'Could not save mapping.' : 'Không thể lưu mapping.'));
      }
      setMappingMessage(a.mappingSaved);
      onRefreshCatalog();
    } catch (err) {
      setMappingMessage(err instanceof Error ? err.message : lang === 'en' ? 'Update failed.' : 'Lỗi cập nhật.');
    }
  };

  const uploadSinglePresigned = async (file: File, targetKey: string) => {
    const res = await fetch('/api/admin/r2/presign-put', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        key: targetKey,
        contentType: file.type || 'application/octet-stream',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(
        json.error || (lang === 'en' ? 'Failed to sign Presigned PUT URL.' : 'Không thể ký Presigned PUT URL.')
      );
    }

    const putRes = await fetch(json.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error(
        lang === 'en'
          ? `R2 upload failed (${putRes.status}) — check your Bucket CORS Policy.`
          : `Tải lên R2 thất bại (${putRes.status}) — kiểm tra cấu hình CORS trên Bucket.`
      );
    }
  };

  const uploadMultipart = async (file: File, targetKey: string) => {
    const initRes = await fetch('/api/admin/r2/multipart/init', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        key: targetKey,
        contentType: file.type || 'video/mp4',
      }),
    });
    const initJson = await initRes.json();
    if (!initRes.ok) {
      throw new Error(
        initJson.error ||
          (lang === 'en' ? 'Failed to initialize Multipart Upload.' : 'Không thể khởi tạo Multipart Upload.')
      );
    }

    const { uploadId, key } = initJson as { uploadId: string; key: string };
    const totalParts = Math.ceil(file.size / MULTIPART_CHUNK_SIZE);
    const completedParts: Array<{ PartNumber: number; ETag: string }> = [];

    try {
      for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
        const start = (partNumber - 1) * MULTIPART_CHUNK_SIZE;
        const end = Math.min(file.size, start + MULTIPART_CHUNK_SIZE);
        const chunk = file.slice(start, end);

        const signRes = await fetch('/api/admin/r2/multipart/sign-part', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ key, uploadId, partNumber }),
        });
        const signJson = await signRes.json();
        if (!signRes.ok) {
          throw new Error(
            signJson.error || (lang === 'en' ? 'Failed to sign upload part.' : 'Lỗi ký phần tải lên.')
          );
        }

        const partPut = await fetch(signJson.uploadUrl, {
          method: 'PUT',
          body: chunk,
        });
        if (!partPut.ok) {
          throw new Error(
            lang === 'en'
              ? `Failed uploading part ${partNumber}/${totalParts} to R2.`
              : `Lỗi tải phần ${partNumber}/${totalParts} lên R2.`
          );
        }

        const eTag = partPut.headers.get('ETag') || `"part-${partNumber}"`;
        completedParts.push({ PartNumber: partNumber, ETag: eTag });
        setUploadProgress(Math.round((partNumber / totalParts) * 100));
      }

      const completeRes = await fetch('/api/admin/r2/multipart/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ key, uploadId, parts: completedParts }),
      });
      const completeJson = await completeRes.json();
      if (!completeRes.ok) {
        throw new Error(
          completeJson.error ||
            (lang === 'en' ? 'Failed to complete Multipart Upload.' : 'Không thể hoàn tất Multipart Upload.')
        );
      }
    } catch (err) {
      await fetch('/api/admin/r2/multipart/abort', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ key, uploadId }),
      }).catch(() => undefined);
      throw err;
    }
  };

  const handleUploadFiles = async () => {
    if (!token || selectedFiles.length === 0) return;
    setUploading(true);
    setUploadError(null);
    setUploadStatusText(null);
    setUploadProgress(0);

    try {
      const cleanPrefix = uploadPrefix.trim().replace(/^\/+|\/+$/g, '');
      let uploadedCount = 0;

      for (const file of selectedFiles) {
        const relativeName = file.webkitRelativePath
          ? file.webkitRelativePath.split('/').slice(1).join('/') || file.name
          : file.name;
        const targetKey = `${cleanPrefix}/${relativeName}`;

        setUploadStatusText(
          lang === 'en' ? `Uploading ${relativeName} to R2...` : `Đang tải ${relativeName} lên R2...`
        );
        if (file.size > MULTIPART_CHUNK_SIZE) {
          await uploadMultipart(file, targetKey);
        } else {
          await uploadSinglePresigned(file, targetKey);
          uploadedCount++;
          setUploadProgress(Math.round((uploadedCount / selectedFiles.length) * 100));
        }

        if (relativeName.endsWith('.m3u8')) setHlsKey(targetKey);
        if (relativeName.endsWith('.mp4')) setVideoKey(targetKey);
        if (relativeName.endsWith('.ass') || relativeName.endsWith('.vtt')) {
          setSubKey(targetKey);
          setSubFormat(relativeName.endsWith('.ass') ? 'ass' : 'vtt');
        }
      }

      setUploadStatusText(
        lang === 'en'
          ? `Uploaded ${selectedFiles.length} file(s) to Cloudflare R2. Click "${a.saveMapping}" to link them.`
          : `Đã tải xong ${selectedFiles.length} tệp lên Cloudflare R2. Nhấn "${a.saveMapping}" để gắn vào catalog.`
      );
      setUploadProgress(100);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : lang === 'en' ? 'R2 upload failed.' : 'Tải lên R2 thất bại.'
      );
    } finally {
      setUploading(false);
    }
  };

  const LangToggle = (
    <div
      role="group"
      aria-label={t.langSwitch.label}
      className="inline-flex border border-[#F5F5F0]/20 bg-[#121212]"
    >
      <button
        type="button"
        onClick={() => onLangChange('vi')}
        className={`px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
          lang === 'vi' ? 'bg-[#F5F5F0] text-[#0A0A0A]' : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
        }`}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => onLangChange('en')}
        className={`px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
          lang === 'en' ? 'bg-[#F5F5F0] text-[#0A0A0A]' : 'text-[#F5F5F0]/65 hover:text-[#F5F5F0]'
        }`}
      >
        EN
      </button>
    </div>
  );

  if (!token) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <div className="border border-[#F5F5F0]/18 bg-[#121212] p-8">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 font-mono text-xs text-[#E0A800]">
              <Lock className="w-4 h-4" />
              <span>{a.zoneTag}</span>
            </div>
            {LangToggle}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#F5F5F0] mb-2">
            {adminStatus?.setupRequired ? a.setupTitle : a.loginTitle}
          </h1>
          <p className="text-sm text-[#F5F5F0]/65 leading-relaxed mb-6">
            {adminStatus?.setupRequired ? a.setupDesc : a.loginDesc}
          </p>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-mono text-[#F5F5F0]/75 mb-1.5">
                {a.passwordLabel}
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={a.passwordPlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E0A800]"
              />
            </div>

            {adminStatus?.setupRequired && (
              <div>
                <label htmlFor="admin-passcode-confirm" className="block text-xs font-mono text-[#F5F5F0]/75 mb-1.5">
                  {a.confirmLabel}
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder={a.confirmPlaceholder}
                  className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 text-sm text-[#F5F5F0] focus:outline-none focus:border-[#E0A800]"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-xs text-[#D90429] font-medium">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-[#D90429] text-[#F5F5F0] text-sm font-semibold hover:bg-[#b50322] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authLoading ? a.verifying : adminStatus?.setupRequired ? a.saveUnlockBtn : a.unlockBtn}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const r2 = adminStatus?.r2Status;

  return (
    <main className="mx-auto max-w-[1400px] px-4 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F5F5F0]/15 pb-6">
        <div>
          <p className="font-mono text-xs text-[#E0A800] mb-2">{a.studioTag}</p>
          <h1 className="font-display text-4xl font-semibold text-[#F5F5F0]">{a.studioTitle}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {LangToggle}
          <button
            type="button"
            onClick={onOpenGuide}
            className="px-4 py-2 border border-[#F5F5F0]/20 text-xs font-medium text-[#F5F5F0] hover:border-[#F5F5F0] cursor-pointer"
          >
            {a.viewCors}
          </button>
          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#181818] border border-[#F5F5F0]/20 text-xs font-medium text-[#F5F5F0] hover:border-[#D90429] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {a.lockSession}
          </button>
        </div>
      </div>

      {/* R2 Connection Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#F5F5F0]/15 bg-[#121212] divide-y sm:divide-y-0 sm:divide-x divide-[#F5F5F0]/12">
        <div className="p-4">
          <div className="text-xs text-[#F5F5F0]/55 mb-1">{a.statusApi}</div>
          <div className={`font-mono text-sm font-semibold ${r2?.configured ? 'text-[#E0A800]' : 'text-[#D90429]'}`}>
            {r2?.configured ? a.statusConnected : a.statusNotSet}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#F5F5F0]/55 mb-1">{a.statusBucket}</div>
          <div className="font-mono text-sm text-[#F5F5F0]">{r2?.bucketName || 'monogatari-archive'}</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#F5F5F0]/55 mb-1">{a.statusDomain}</div>
          <div className="font-mono text-sm text-[#F5F5F0] truncate">
            {r2?.publicDomain || a.statusNoDomain}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-[#F5F5F0]/55 mb-1">{a.statusMode}</div>
          <div className="font-mono text-sm text-[#F5F5F0]">
            {r2?.streamMode === 'public' ? 'Public CDN' : 'Signed URL (TTL 4h)'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Direct Browser-to-R2 Multipart Uploader */}
        <section className="lg:col-span-6 border border-[#F5F5F0]/15 bg-[#121212] p-6 space-y-5">
          <div className="flex items-center gap-2 text-[#E0A800] font-mono text-xs">
            <UploadCloud className="w-4 h-4" />
            <span>{a.uploadTag}</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F5F5F0]">{a.uploadTitle}</h2>

          <div>
            <label htmlFor="r2-prefix" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
              {a.prefixLabel}
            </label>
            <input
              id="r2-prefix"
              type="text"
              value={uploadPrefix}
              onChange={(e) => setUploadPrefix(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 font-mono text-xs text-[#F5F5F0] focus:outline-none focus:border-[#E0A800]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col items-center justify-center p-5 border border-dashed border-[#F5F5F0]/25 bg-[#0A0A0A] hover:border-[#E0A800] cursor-pointer text-center">
              <UploadCloud className="w-5 h-5 text-[#E0A800] mb-2" />
              <span className="text-xs font-medium text-[#F5F5F0]">{a.pickFiles}</span>
              <input
                type="file"
                multiple
                accept=".mp4,.m3u8,.ts,.vtt,.ass"
                onChange={(e) => setSelectedFiles(Array.from(e.target.files ?? []))}
                className="sr-only"
              />
            </label>

            <label className="flex flex-col items-center justify-center p-5 border border-dashed border-[#F5F5F0]/25 bg-[#0A0A0A] hover:border-[#D90429] cursor-pointer text-center">
              <FolderUp className="w-5 h-5 text-[#D90429] mb-2" />
              <span className="text-xs font-medium text-[#F5F5F0]">{a.pickFolder}</span>
              <input
                type="file"
                multiple
                {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
                onChange={(e) => setSelectedFiles(Array.from(e.target.files ?? []))}
                className="sr-only"
              />
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <div className="border border-[#F5F5F0]/12 bg-[#0A0A0A] p-3 max-h-40 overflow-y-auto space-y-1 font-mono text-xs">
              {selectedFiles.map((file, i) => (
                <div key={`${file.name}-${i}`} className="flex items-center justify-between gap-2 text-[#F5F5F0]/80">
                  <span className="truncate">{file.webkitRelativePath || file.name}</span>
                  <span className="text-[#F5F5F0]/50 shrink-0">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              ))}
            </div>
          )}

          {uploadProgress > 0 && (
            <div className="space-y-1.5">
              <div className="h-1.5 w-full bg-[#222]">
                <div className="h-full bg-[#E0A800] transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
              <div className="font-mono text-xs text-[#E0A800]">{uploadProgress}%</div>
            </div>
          )}

          {uploadStatusText && <p className="text-xs text-[#E0A800] font-medium">{uploadStatusText}</p>}
          {uploadError && (
            <p role="alert" className="text-xs text-[#D90429] font-medium">
              {uploadError}
            </p>
          )}

          <button
            type="button"
            disabled={uploading || selectedFiles.length === 0}
            onClick={handleUploadFiles}
            className="w-full py-3 bg-[#D90429] text-[#F5F5F0] text-sm font-semibold hover:bg-[#b50322] transition-colors cursor-pointer disabled:opacity-45"
          >
            {uploading ? a.uploadingBtn : a.uploadBtn(selectedFiles.length)}
          </button>
        </section>

        {/* Right: Episode R2 Key Mapping */}
        <section className="lg:col-span-6 border border-[#F5F5F0]/15 bg-[#121212] p-6 space-y-5">
          <div className="flex items-center gap-2 text-[#E0A800] font-mono text-xs">
            <Link2 className="w-4 h-4" />
            <span>{a.mappingTag}</span>
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F5F5F0]">{a.mappingTitle}</h2>

          <form onSubmit={handleSaveMapping} className="space-y-4">
            <div>
              <label htmlFor="admin-episode-select" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                {a.selectEp}
              </label>
              <select
                id="admin-episode-select"
                value={selectedEpId}
                onChange={(e) => setSelectedEpId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 text-sm text-[#F5F5F0]"
              >
                {allEpisodes.map(({ arc, ep }) => (
                  <option key={ep.id} value={ep.id}>
                    [{ep.code}] {arc.title} — {ep.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="r2-hls-key" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                {a.hlsKeyLabel}
              </label>
              <input
                id="r2-hls-key"
                type="text"
                value={hlsKey}
                onChange={(e) => setHlsKey(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 font-mono text-xs text-[#F5F5F0]"
              />
            </div>

            <div>
              <label htmlFor="r2-video-key" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                {a.mp4KeyLabel}
              </label>
              <input
                id="r2-video-key"
                type="text"
                value={videoKey}
                onChange={(e) => setVideoKey(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 font-mono text-xs text-[#F5F5F0]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="map-sub-lang" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                  {a.subLang}
                </label>
                <select
                  id="map-sub-lang"
                  value={subLang}
                  onChange={(e) => setSubLang(e.target.value as 'vi' | 'en' | 'ja')}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 text-xs text-[#F5F5F0]"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                  <option value="ja">日本語</option>
                </select>
              </div>
              <div>
                <label htmlFor="map-sub-format" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                  {a.subFmt}
                </label>
                <select
                  id="map-sub-format"
                  value={subFormat}
                  onChange={(e) => setSubFormat(e.target.value as 'ass' | 'vtt')}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 font-mono text-xs text-[#F5F5F0]"
                >
                  <option value="ass">.ass</option>
                  <option value="vtt">.vtt</option>
                </select>
              </div>
              <div>
                <label htmlFor="map-sub-key" className="block text-xs font-mono text-[#F5F5F0]/70 mb-1.5">
                  {a.subKey}
                </label>
                <input
                  id="map-sub-key"
                  type="text"
                  value={subKey}
                  onChange={(e) => setSubKey(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#F5F5F0]/20 font-mono text-xs text-[#F5F5F0]"
                />
              </div>
            </div>

            {mappingMessage && (
              <div className="flex items-center gap-2 text-xs text-[#E0A800]">
                <Check className="w-4 h-4" />
                <span>{mappingMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-[#F5F5F0] text-[#0A0A0A] text-sm font-semibold hover:bg-[#E0A800] transition-colors cursor-pointer"
            >
              {a.saveMapping}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
