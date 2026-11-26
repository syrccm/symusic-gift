import { useEffect, useState } from 'react';
import { DEFAULT_AUDIO, LIMITS, slugError, validateGift } from '../../shared/gift';
import { adminApi, ApiError, type AudioCheck, type ExtractResult } from '../lib/adminApi';
import { formatDate, giftUrl, lyricsFromText, lyricsToText } from '../lib/gift';
import { downloadGiftQr, giftQrDataUrl } from '../lib/qr';
import type { Gift } from '../lib/types';
import { ui } from './adminUi';
import GiftPage from './GiftPage';

const DEFAULT_MESSAGE =
  '평범한 날들을 함께하며 서로에게 가장 특별한 사람이 된 두 사람,\n이제 부부라는 이름으로 걸어갈 길을 축복합니다.\n\n두 분을 생각하며 노래 한 곡을 만들었습니다.\n기쁜 날에도, 고단한 날에도 이 노래가 두 분 곁에 머물길 바랍니다.\n\n하나님의 사랑 안에서 늘 평안하고 행복하세요.';
const DEFAULT_FROM = '서영신 드림';

interface Fields {
  // 청첩장에서 불러오는 칸
  groom: string;
  bride: string;
  weddingDate: string;
  // 선물에 저장되는 칸
  slug: string;
  title: string;
  names: string;
  date: string;
  song: string;
  lyrics: string;
  message: string;
  from: string;
}

type AutoKey = 'slug' | 'title' | 'names' | 'date';

const EMPTY: Fields = {
  groom: '',
  bride: '',
  weddingDate: '',
  slug: '',
  title: '',
  names: '',
  date: '',
  song: '',
  lyrics: '',
  message: DEFAULT_MESSAGE,
  from: DEFAULT_FROM,
};

/** 신랑·신부·날짜가 바뀌면, 관리자가 직접 고치지 않은 칸의 기본값을 다시 채운다. */
function withDefaults(fields: Fields, edited: Set<AutoKey>): Fields {
  const next = { ...fields };
  const groom = fields.groom.trim();
  const bride = fields.bride.trim();
  const pair = groom && bride ? `${groom} & ${bride}` : '';
  if (!edited.has('names')) next.names = pair;
  if (!edited.has('title')) next.title = pair ? `${pair}, 결혼을 축하합니다` : '';
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(fields.weddingDate) ? fields.weddingDate : '';
  if (!edited.has('date')) next.date = iso ? formatDate(iso) : '';
  if (!edited.has('slug')) next.slug = iso ? `${iso.replace(/-/g, '')}-` : '';
  return next;
}

function cleanSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, LIMITS.slug);
}

function sizeText(bytes: number | null): string {
  return bytes ? ` (${(bytes / 1024 / 1024).toFixed(1)}MB)` : '';
}

interface Props {
  /** null 이면 새 선물 */
  slug: string | null;
  onBack: () => void;
  onUnauthorized: () => void;
}

export default function AdminForm({ slug: editingSlug, onBack, onUnauthorized }: Props) {
  const isNew = editingSlug === null;
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [edited, setEdited] = useState<Set<AutoKey>>(new Set());
  const [original, setOriginal] = useState<Gift | null>(null);
  const [loading, setLoading] = useState(!isNew);

  const [inviteUrl, setInviteUrl] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<ExtractResult | null>(null);
  const [extractError, setExtractError] = useState('');

  const [audio, setAudio] = useState<AudioCheck | null>(null);
  const [audioState, setAudioState] = useState<'idle' | 'checking' | 'done' | 'error'>('idle');
  const [audioTick, setAudioTick] = useState(0);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<Gift | null>(null);
  const [saved, setSaved] = useState<{ gift: Gift; qr: string } | null>(null);

  const handleApiError = (caught: unknown, fallback: string): string => {
    if (caught instanceof ApiError && caught.status === 401) {
      onUnauthorized();
      return '';
    }
    return caught instanceof Error ? caught.message : fallback;
  };

  // 수정: 기존 선물 불러오기
  useEffect(() => {
    if (editingSlug === null) return;
    let cancelled = false;
    adminApi
      .get(editingSlug)
      .then((gift) => {
        if (cancelled) return;
        setOriginal(gift);
        setEdited(new Set<AutoKey>(['slug', 'title', 'names', 'date']));
        setFields({
          ...EMPTY,
          slug: gift.slug,
          title: gift.title,
          names: gift.names,
          date: gift.date,
          song: gift.song ?? '',
          lyrics: lyricsToText(gift.lyrics),
          message: gift.message,
          from: gift.from,
        });
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        if (caught instanceof ApiError && caught.status === 401) onUnauthorized();
        else setError(caught instanceof Error ? caught.message : '선물을 불러오지 못했어요.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editingSlug, onUnauthorized]);

  // 음원 확인: slug 가 정해지면 잠시 뒤 HEAD 로 확인
  const audioFiles = original?.audio ?? DEFAULT_AUDIO;
  const slugOk = !slugError(fields.slug);
  useEffect(() => {
    if (!slugOk) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setAudioState('checking');
      adminApi
        .audioCheck(fields.slug, audioFiles)
        .then((result) => {
          if (cancelled) return;
          setAudio(result);
          setAudioState('done');
        })
        .catch((caught: unknown) => {
          if (cancelled) return;
          if (caught instanceof ApiError && caught.status === 401) onUnauthorized();
          else setAudioState('error');
        });
    }, 700);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fields.slug, slugOk, audioFiles, audioTick, onUnauthorized]);

  const audioShown = slugOk && audio?.slug === fields.slug ? audio : null;
  const audioMissing = audioShown !== null && audioState === 'done' && (!audioShown.mp3.ok || !audioShown.wav.ok);

  /** 청첩장 칸: 바뀌면 기본값을 다시 채운다 */
  const setSource = (key: 'groom' | 'bride' | 'weddingDate', value: string) => {
    setError('');
    setFields((current) => withDefaults({ ...current, [key]: value }, edited));
  };

  /** 자동으로 채워지는 칸: 직접 고치면 그 뒤로는 자동으로 바꾸지 않는다 */
  const setAuto = (key: AutoKey, value: string) => {
    setError('');
    setEdited((current) => new Set(current).add(key));
    setFields((current) => ({ ...current, [key]: value }));
  };

  const setPlain = (key: 'song' | 'lyrics' | 'message' | 'from', value: string) => {
    setError('');
    setFields((current) => ({ ...current, [key]: value }));
  };

  const extract = async () => {
    const url = inviteUrl.trim();
    if (!url || extracting) return;
    if (!/^https:\/\//i.test(url)) {
      setExtractError('https:// 로 시작하는 주소를 넣어 주세요.');
      return;
    }
    setExtracting(true);
    setExtractError('');
    try {
      const result = await adminApi.extract(url);
      setExtracted(result);
      setFields((current) =>
        withDefaults(
          {
            ...current,
            groom: result.groom || current.groom,
            bride: result.bride || current.bride,
            weddingDate: result.date || current.weddingDate,
          },
          edited,
        ),
      );
    } catch (caught) {
      setExtractError(handleApiError(caught, '청첩장을 불러오지 못했어요.'));
    } finally {
      setExtracting(false);
    }
  };

  /** 폼 내용으로 선물 데이터를 만든다. 문제가 있으면 안내 문구를 보여 주고 null. */
  const buildGift = (): Gift | null => {
    const draft: Record<string, unknown> = {
      ...(original ?? {}),
      slug: fields.slug,
      title: fields.title,
      names: fields.names,
      date: fields.date,
      message: fields.message,
      from: fields.from,
      lyrics: lyricsFromText(fields.lyrics),
      audio: audioFiles,
      song: fields.song.trim(),
    };
    const checked = validateGift(draft, fields.slug);
    if (!checked.ok) {
      setError(checked.error);
      return null;
    }
    setError('');
    return checked.gift;
  };

  const save = async () => {
    const gift = buildGift();
    if (!gift || saving) return;
    setSaving(true);
    try {
      const stored = await adminApi.save(gift, isNew);
      setSaved({ gift: stored, qr: await giftQrDataUrl(stored.slug) });
      window.scrollTo({ top: 0 });
    } catch (caught) {
      setError(handleApiError(caught, '저장하지 못했어요.'));
    } finally {
      setSaving(false);
    }
  };

  if (preview) {
    return (
      <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900">
        <div className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-slate-950/95 px-4 py-2">
          <p className="break-keep text-sm text-white/70">미리보기 — 아직 저장되지 않았어요</p>
          <button type="button" className={ui.small} onClick={() => setPreview(null)}>
            닫기
          </button>
        </div>
        <GiftPage gift={preview} />
      </div>
    );
  }

  if (saved) {
    const url = giftUrl(saved.gift.slug);
    return (
      <section className={ui.card}>
        <h2 className="text-lg font-semibold text-purple-100">저장했어요</h2>
        <p className="break-keep text-sm text-white/65">
          주소가 바로 열려요. 다른 지역에서는 반영까지 1분쯤 걸릴 수 있어요.
        </p>
        <a href={url} target="_blank" rel="noopener" className="block break-all font-mono text-base text-pink-200 underline">
          {url}
        </a>
        <img src={saved.qr} alt={`${saved.gift.slug} QR 코드`} className="mx-auto w-56 rounded-lg bg-white" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ui.primary} onClick={() => downloadGiftQr(saved.gift.slug)}>
            QR 내려받기 (PNG 1024px)
          </button>
          <a className={ui.secondary} href={url} target="_blank" rel="noopener">
            열기
          </a>
          <button type="button" className={ui.secondary} onClick={onBack}>
            목록으로
          </button>
        </div>
      </section>
    );
  }

  if (loading) return <p className="text-white/60">불러오는 중…</p>;

  const slugHint = fields.slug && !slugOk ? slugError(fields.slug) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-purple-100">{isNew ? '새 선물' : `선물 수정 — ${editingSlug}`}</h2>
        <button type="button" className={ui.small} onClick={onBack}>
          목록으로
        </button>
      </div>

      <section className={ui.card}>
        <h3 className="font-medium text-purple-100">1. 청첩장에서 불러오기</h3>
        <div>
          <label className={ui.label} htmlFor="invite-url">
            청첩장 주소
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="invite-url"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={inviteUrl}
              onChange={(event) => setInviteUrl(event.target.value)}
              className={`${ui.input} mt-0 min-w-0 flex-1`}
            />
            <button type="button" className={`${ui.secondary} flex-shrink-0`} onClick={extract} disabled={extracting || !inviteUrl.trim()}>
              {extracting ? '불러오는 중…' : '불러오기'}
            </button>
          </div>
          <p className={ui.hint}>이름·날짜·인사말만 가져와요. 연락처·계좌·주소는 가져오지 않아요. 주소 없이 직접 입력해도 돼요.</p>
        </div>
        {extractError && (
          <p role="alert" className={ui.error}>
            {extractError}
          </p>
        )}
        {extracted?.note && <p className={ui.notice}>{extracted.note}</p>}

        <div className="grid gap-3 sm:grid-cols-3">
          <label className={ui.label}>
            신랑
            <input value={fields.groom} maxLength={20} onChange={(event) => setSource('groom', event.target.value)} className={ui.input} />
          </label>
          <label className={ui.label}>
            신부
            <input value={fields.bride} maxLength={20} onChange={(event) => setSource('bride', event.target.value)} className={ui.input} />
          </label>
          <label className={ui.label}>
            결혼 날짜
            <input type="date" value={fields.weddingDate} onChange={(event) => setSource('weddingDate', event.target.value)} className={ui.input} />
          </label>
        </div>

        {extracted && (extracted.greeting || extracted.time || extracted.ogTitle || extracted.ogDescription) && (
          <div className="space-y-2 rounded-lg bg-slate-800/60 p-3 text-sm text-white/75">
            <p className="font-medium text-purple-200">참고용 (선물에는 저장되지 않아요)</p>
            {extracted.time && <p>예식 시간: {extracted.time}</p>}
            {extracted.greeting && <p className="max-h-48 overflow-y-auto whitespace-pre-line break-keep">{extracted.greeting}</p>}
            {extracted.source === 'og' && (
              <p className="break-keep [overflow-wrap:anywhere]">
                {extracted.ogTitle}
                {extracted.ogTitle && extracted.ogDescription ? ' — ' : ''}
                {extracted.ogDescription}
              </p>
            )}
          </div>
        )}
      </section>

      <section className={ui.card}>
        <h3 className="font-medium text-purple-100">2. 선물 내용</h3>

        <div>
          <label className={ui.label} htmlFor="gift-slug">
            slug (주소 뒷부분)
          </label>
          <input
            id="gift-slug"
            value={fields.slug}
            disabled={!isNew}
            maxLength={LIMITS.slug}
            placeholder="20261205-arim"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => setAuto('slug', cleanSlug(event.target.value))}
            className={`${ui.input} font-mono`}
          />
          <p className={ui.hint}>
            {isNew
              ? '날짜(YYYYMMDD-) 뒤에 영문 소문자·숫자·하이픈으로 이름을 붙여 주세요. 저장한 뒤에는 바꿀 수 없어요.'
              : 'slug 는 바꿀 수 없어요.'}
          </p>
          {slugHint && <p className="mt-1 text-sm text-amber-200">{slugHint}</p>}
          {slugOk && <p className="mt-1 break-all font-mono text-sm text-purple-200">{giftUrl(fields.slug)}</p>}
        </div>

        <label className={ui.label}>
          제목
          <input value={fields.title} maxLength={LIMITS.title} onChange={(event) => setAuto('title', event.target.value)} className={ui.input} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className={ui.label}>
            이름 표기
            <input value={fields.names} maxLength={LIMITS.names} onChange={(event) => setAuto('names', event.target.value)} className={ui.input} />
          </label>
          <label className={ui.label}>
            날짜 표기
            <input value={fields.date} maxLength={LIMITS.date} placeholder="2026년 12월 5일" onChange={(event) => setAuto('date', event.target.value)} className={ui.input} />
          </label>
        </div>
        <label className={ui.label}>
          곡 제목
          <input value={fields.song} maxLength={LIMITS.song} onChange={(event) => setPlain('song', event.target.value)} className={ui.input} />
        </label>
        <div>
          <label className={ui.label} htmlFor="gift-lyrics">
            가사
          </label>
          <textarea
            id="gift-lyrics"
            rows={12}
            value={fields.lyrics}
            onChange={(event) => setPlain('lyrics', event.target.value)}
            className={`${ui.input} leading-7`}
          />
          <p className={ui.hint}>한 줄에 한 소절씩 붙여 넣고, 절 사이는 빈 줄로 띄워 주세요.</p>
        </div>
        <label className={ui.label}>
          메시지
          <textarea rows={8} value={fields.message} maxLength={LIMITS.message} onChange={(event) => setPlain('message', event.target.value)} className={`${ui.input} leading-7`} />
        </label>
        <label className={ui.label}>
          보내는 이
          <input value={fields.from} maxLength={LIMITS.from} onChange={(event) => setPlain('from', event.target.value)} className={ui.input} />
        </label>
      </section>

      <section className={ui.card}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-medium text-purple-100">3. 음원 확인</h3>
          <button type="button" className={ui.small} disabled={!slugOk || audioState === 'checking'} onClick={() => setAudioTick((tick) => tick + 1)}>
            다시 확인
          </button>
        </div>
        {!slugOk && <p className="text-sm text-white/55">slug 를 입력하면 확인해요.</p>}
        {slugOk && audioState === 'checking' && <p className="text-sm text-white/65">확인하는 중…</p>}
        {slugOk && audioState === 'error' && <p className={ui.notice}>음원을 확인하지 못했어요. [다시 확인]을 눌러 주세요.</p>}
        {audioShown && audioState === 'done' && (
          <ul className="space-y-1 font-mono text-sm">
            {(['mp3', 'wav'] as const).map((kind) => (
              <li key={kind} className={audioShown[kind].ok ? 'text-emerald-200' : 'text-rose-200'}>
                {audioShown[kind].ok ? '✓' : '✗'} {fields.slug}/{audioFiles[kind]}
                {audioShown[kind].ok ? sizeText(audioShown[kind].size) : ' — 파일이 없어요'}
              </li>
            ))}
          </ul>
        )}
        {audioMissing && (
          <p className={ui.notice}>
            음원이 아직 올라와 있지 않아요. 저장은 할 수 있지만, R2 버킷의 {fields.slug}/ 폴더에 파일을 올려야 곡이 재생돼요.
          </p>
        )}
      </section>

      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={ui.secondary}
          onClick={() => {
            const gift = buildGift();
            if (gift) setPreview(gift);
          }}
        >
          미리보기
        </button>
        <button type="button" className={`${ui.primary} flex-1`} onClick={save} disabled={saving}>
          {saving ? '저장하는 중…' : '저장'}
        </button>
      </div>
    </div>
  );
}
