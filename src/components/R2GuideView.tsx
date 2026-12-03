import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { RECOMMENDED_R2_CORS_POLICY } from '../lib/r2';
import type { R2ConfigStatus } from '../lib/r2';
import { getUiText, type UiLanguage } from '../lib/i18n';

interface R2GuideViewProps {
  r2Status: R2ConfigStatus | null;
  lang: UiLanguage;
  onLangChange: (lang: UiLanguage) => void;
  onBackHome: () => void;
}

function getEnvExampleSnippet(lang: UiLanguage) {
  if (lang === 'en') {
    return `R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_api_token_access_key
R2_SECRET_ACCESS_KEY=your_r2_api_token_secret_key
R2_BUCKET_NAME=monogatari-archive
# Optional: Custom Domain attached to Cloudflare CDN (zero-egress bandwidth)
R2_PUBLIC_DOMAIN=cdn.monogatari.example.com
# Stream mode: "signed" (4h Presigned URL hotlink protection) or "public" (Direct CDN)
R2_STREAM_MODE=signed
# Admin password for /admin page (configured on server)
ADMIN_SECRET=your_strong_admin_passcode`;
  }

  return `R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_api_token_access_key
R2_SECRET_ACCESS_KEY=your_r2_api_token_secret_key
R2_BUCKET_NAME=monogatari-archive
# Tùy chọn: Custom Domain gắn Cloudflare CDN (băng thông egress miễn phí)
R2_PUBLIC_DOMAIN=cdn.monogatari.example.com
# Chế độ phát: "signed" (Presigned URL 4h chống hotlink) hoặc "public" (CDN trực tiếp)
R2_STREAM_MODE=signed
# Mật khẩu trang /admin (cấu hình trên máy chủ)
ADMIN_SECRET=your_strong_admin_passcode`;
}

export function R2GuideView({ r2Status, lang, onLangChange, onBackHome }: R2GuideViewProps) {
  const [copiedCors, setCopiedCors] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const t = getUiText(lang);
  const g = t.guide;
  const corsJson = JSON.stringify(RECOMMENDED_R2_CORS_POLICY, null, 2);
  const envSnippet = getEnvExampleSnippet(lang);

  const copyText = (text: string, which: 'cors' | 'env') => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    if (which === 'cors') {
      setCopiedCors(true);
      setTimeout(() => setCopiedCors(false), 1800);
    } else {
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 1800);
    }
  };

  return (
    <main className="mx-auto max-w-[1120px] px-4 sm:px-8 py-10 space-y-10">
      <div className="border-b border-[#F5F5F0]/15 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#E0A800] mb-2">{g.tag}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F5F0]">{g.title}</h1>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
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
          <button
            type="button"
            onClick={onBackHome}
            className="px-4 py-2 border border-[#F5F5F0]/25 text-xs font-medium text-[#F5F5F0] hover:border-[#F5F5F0] cursor-pointer"
          >
            {g.backHome}
          </button>
        </div>
      </div>

      {/* Mode Architecture Explanation */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-[#F5F5F0]/15 bg-[#121212] p-6">
          <div className="font-mono text-xs text-[#E0A800] mb-2">{g.mode1Tag}</div>
          <h2 className="font-display text-2xl font-semibold text-[#F5F5F0] mb-3">{g.mode1Title}</h2>
          <p className="text-sm text-[#F5F5F0]/75 leading-relaxed">{g.mode1Desc}</p>
        </div>

        <div className="border border-[#F5F5F0]/15 bg-[#121212] p-6">
          <div className="font-mono text-xs text-[#D90429] mb-2">{g.mode2Tag}</div>
          <h2 className="font-display text-2xl font-semibold text-[#F5F5F0] mb-3">{g.mode2Title}</h2>
          <p className="text-sm text-[#F5F5F0]/75 leading-relaxed">{g.mode2Desc}</p>
        </div>
      </section>

      {/* CORS Policy JSON */}
      <section className="border border-[#F5F5F0]/15 bg-[#121212] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F0]">{g.corsTitle}</h2>
            <p className="text-xs text-[#F5F5F0]/65 mt-1">{g.corsDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => copyText(corsJson, 'cors')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5F5F0] text-[#0A0A0A] text-xs font-semibold hover:bg-[#E0A800] cursor-pointer"
          >
            {copiedCors ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCors ? g.copied : g.copyJson}
          </button>
        </div>

        <pre className="p-4 bg-[#0A0A0A] border border-[#F5F5F0]/12 font-mono text-xs text-[#F5F5F0]/90 overflow-x-auto leading-relaxed">
          {corsJson}
        </pre>

        <ul className="text-xs text-[#F5F5F0]/70 space-y-1.5 list-disc pl-5">
          <li>
            <span className="font-mono text-[#E0A800]">ExposeHeaders: ETag</span>{' '}
            {lang === 'en'
              ? 'is required so the browser can read each chunk ETag during Multipart Upload.'
              : 'là bắt buộc để trình duyệt đọc được ETag của từng chunk trong quy trình Multipart Upload.'}
          </li>
          <li>
            <span className="font-mono text-[#E0A800]">Range / Accept-Ranges / Content-Range</span>{' '}
            {lang === 'en'
              ? 'enables direct MP4 seeking without re-downloading the entire file.'
              : 'cho phép tua nhanh video MP4 trực tiếp mà không phải tải lại toàn bộ tệp.'}
          </li>
        </ul>
      </section>

      {/* .env.example */}
      <section className="border border-[#F5F5F0]/15 bg-[#121212] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F0]">{g.envTitle}</h2>
            <p className="text-xs text-[#F5F5F0]/65 mt-1">
              {lang === 'en'
                ? r2Status?.configured
                  ? `Current status: Connected to Bucket ${r2Status.bucketName}`
                  : 'Current status: Running local demo stream fallback'
                : r2Status?.configured
                  ? `Trạng thái hiện tại: Đã kết nối Bucket ${r2Status.bucketName}`
                  : 'Trạng thái hiện tại: Đang chạy chế độ luồng mẫu cục bộ'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(envSnippet, 'env')}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#F5F5F0]/25 text-xs font-semibold text-[#F5F5F0] hover:border-[#F5F5F0] cursor-pointer"
          >
            {copiedEnv ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedEnv ? g.copied : g.copyEnv}
          </button>
        </div>

        <pre className="p-4 bg-[#0A0A0A] border border-[#F5F5F0]/12 font-mono text-xs text-[#F5F5F0]/90 overflow-x-auto leading-relaxed">
          {envSnippet}
        </pre>
      </section>
    </main>
  );
}
