import { useEffect, useState } from 'react';
import { DEFAULT_AUDIO, DEFAULT_THEME, LIMITS, slugError, validateGift, type ThemeKey } from '../../shared/gift';
import { adminApi, ApiError, type AudioCheck } from '../lib/adminApi';
import { formatDate, giftUrl, lyricsFromText, lyricsToText } from '../lib/gift';
import { getGiftTheme, GIFT_THEMES } from '../lib/giftThemes';
import { downloadGiftQr, giftQrDataUrl } from '../lib/qr';
import { romanizeGivenName } from '../lib/romanize';
import type { Gift } from '../lib/types';
import { ui } from './adminUi';
import GiftPage from './GiftPage';

const DEFAULT_FROM = '서영신 드림';

interface Fields {
  // 새 선물: 청첩장에서 불러오거나 직접 넣는 칸
  groom: string;
  bride: string;
  weddingDate: string;
  // 선물 코드와 관리자가 넣는 칸
  slug: string;
  song: string;
  lyrics: string;
  /** 선물 페이지 색 버전 */
  theme: ThemeKey;
  // 자동으로 만들어지는 칸. 수정 화면의 '자세히'에서만 보인다.
  title: string;
  names: string;
  date: string;
  from: string;
}

const EMPTY: Fields = {
  groom: '',
  bride: '',
  weddingDate: '',
  slug: '',
  song: '',
  lyrics: '',
  theme: DEFAULT_THEME,
  title: '',
  names: '',
  date: '',
  from: DEFAULT_FROM,
};

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** 선물 코드 제안: "YYYYMMDD-" + 신부 이름 로마자. 로마자로 바꿀 수 없으면 날짜까지만 채운다. */
function suggestSlug(weddingDate: string, bride: string): string {
  if (!isIsoDate(weddingDate)) return '';
  return `${weddingDate.replace(/-/g, '')}-${romanizeGivenName(bride)}`.slice(0, LIMITS.slug);
}

/** 신랑·신부·날짜로 제목, 이름 표기, 날짜 표기를 만든다. */
function autoTexts(fields: Fields): Pick<Fields, 'title' | 'names' | 'date' | 'from'> {
  const pair = `${fields.groom.trim()} & ${fields.bride.trim()}`;
  return {
    title: `${pair}, 결혼을 축하합니다`,
    names: pair,
    date: formatDate(fields.weddingDate),
    from: DEFAULT_FROM,
  };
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
  const [slugEdited, setSlugEdited] = useState(false);
  const [original, setOriginal] = useState<Gift | null>(null);
  const [loading, setLoading] = useState(!isNew);

  const [inviteUrl, setInviteUrl] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractNote, setExtractNote] = useState('');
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
        setFields({
          ...EMPTY,
          slug: gift.slug,
          song: gift.song ?? '',
          lyrics: lyricsToText(gift.lyrics),
          theme: getGiftTheme(gift.theme).key,
          title: gift.title,
          names: gift.names,
          date: gift.date,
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

  // 음원 확인: 선물 코드가 정해지면 잠시 뒤 HEAD 로 확인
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

  /** 신랑·신부·날짜: 바뀌면 선물 코드 제안도 따라 바뀐다(직접 고친 뒤에는 그대로 둔다) */
  const applySource = (current: Fields, patch: Partial<Pick<Fields, 'groom' | 'bride' | 'weddingDate'>>): Fields => {
    const next = { ...current, ...patch };
    if (!slugEdited) next.slug = suggestSlug(next.weddingDate, next.bride);
    return next;
  };

  const setSource = (key: 'groom' | 'bride' | 'weddingDate', value: string) => {
    setError('');
    setFields((current) => applySource(current, { [key]: value }));
  };

  const setField = (key: 'song' | 'lyrics' | 'title' | 'names' | 'date' | 'from', value: string) => {
    setError('');
    setFields((current) => ({ ...current, [key]: value }));
  };

  const setSlug = (value: string) => {
    setError('');
    setSlugEdited(true);
    setFields((current) => ({ ...current, slug: cleanSlug(value) }));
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
    setExtractNote('');
    try {
      const result = await adminApi.extract(url);
      setExtractNote(
        result.note ??
          (result.groom && result.bride && result.date ? '' : '일부만 찾았어요. 빈 칸은 직접 입력해 주세요.'),
      );
      setFields((current) =>
        applySource(current, {
          groom: result.groom || current.groom,
          bride: result.bride || current.bride,
          weddingDate: result.date || current.weddingDate,
        }),
      );
    } catch (caught) {
      setExtractError(handleApiError(caught, '청첩장을 불러오지 못했어요.'));
    } finally {
      setExtracting(false);
    }
  };

  /** 폼 내용으로 선물 데이터를 만든다. 문제가 있으면 안내 문구를 보여 주고 null. */
  const buildGift = (): Gift | null => {
    if (isNew && (!fields.groom.trim() || !fields.bride.trim() || !isIsoDate(fields.weddingDate))) {
      setError('신랑 이름, 신부 이름, 결혼 날짜를 모두 입력해 주세요.');
      return null;
    }
    if (!fields.song.trim()) {
      setError('곡 제목을 입력해 주세요.');
      return null;
    }
    const lyrics = lyricsFromText(fields.lyrics);
    if (lyrics.length === 0) {
      setError('가사를 붙여 넣어 주세요.');
      return null;
    }

    const texts = isNew
      ? autoTexts(fields)
      : { title: fields.title, names: fields.names, date: fields.date, from: fields.from };
    const draft: Record<string, unknown> = {
      ...(original ?? {}),
      ...texts,
      slug: fields.slug,
      song: fields.song.trim(),
      lyrics,
      audio: audioFiles,
      theme: fields.theme,
    };
    const checked = validateGift(draft, fields.slug);
    if (!checked.ok) {
      setError(checked.error.replace(/slug/g, '선물 코드'));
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
      setError(handleApiError(caught, '저장하지 못했어요.').replace(/slug/g, '선물 코드'));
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

  const slugHint = fields.slug && !slugOk ? slugError(fields.slug)?.replace(/slug/g, '선물 코드') : null;
  const auto = isNew && fields.groom.trim() && fields.bride.trim() && isIsoDate(fields.weddingDate) ? autoTexts(fields) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-purple-100">{isNew ? '새 선물' : `선물 수정 — ${editingSlug}`}</h2>
        <button type="button" className={ui.small} onClick={onBack}>
          목록으로
        </button>
      </div>

      <section className={ui.card}>
        {isNew && (
          <>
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
              <p className={ui.hint}>신랑·신부 이름과 결혼 날짜만 가져와요. 주소 없이 아래 칸에 직접 입력해도 돼요.</p>
            </div>
            {extractError && (
              <p role="alert" className={ui.error}>
                {extractError}
              </p>
            )}
            {extractNote && <p className={ui.notice}>{extractNote}</p>}

            <div className="grid gap-3 sm:grid-cols-3">
              <label className={ui.label}>
                신랑
                <input id="gift-groom" value={fields.groom} maxLength={20} onChange={(event) => setSource('groom', event.target.value)} className={ui.input} />
              </label>
              <label className={ui.label}>
                신부
                <input id="gift-bride" value={fields.bride} maxLength={20} onChange={(event) => setSource('bride', event.target.value)} className={ui.input} />
              </label>
              <label className={ui.label}>
                결혼 날짜
                <input id="gift-wedding-date" type="date" value={fields.weddingDate} onChange={(event) => setSource('weddingDate', event.target.value)} className={ui.input} />
              </label>
            </div>
            {auto && (
              <p className="break-keep rounded-lg bg-slate-800/60 px-3 py-2 text-sm text-white/70">
                자동으로 들어가요: {auto.title} · {auto.date} · from {auto.from}
              </p>
            )}
          </>
        )}

        <div>
          <label className={ui.label} htmlFor="gift-slug">
            선물 코드 (주소 뒷부분)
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
            onChange={(event) => setSlug(event.target.value)}
            className={`${ui.input} font-mono`}
          />
          <p className={ui.hint}>
            {isNew
              ? '결혼 날짜와 신부 이름으로 자동으로 채워져요. 고쳐 쓸 수 있고, 영문 소문자·숫자·하이픈만 쓸 수 있어요. 저장한 뒤에는 바꿀 수 없어요.'
              : '선물 코드는 바꿀 수 없어요.'}
          </p>
          {slugHint && <p className="mt-1 text-sm text-amber-200">{slugHint}</p>}
          {slugOk && <p className="mt-1 break-all font-mono text-sm text-purple-200">{giftUrl(fields.slug)}</p>}
        </div>

        <label className={ui.label}>
          곡 제목
          <input id="gift-song" value={fields.song} maxLength={LIMITS.song} onChange={(event) => setField('song', event.target.value)} className={ui.input} />
        </label>
        <div>
          <label className={ui.label} htmlFor="gift-lyrics">
            가사
          </label>
          <textarea
            id="gift-lyrics"
            rows={12}
            value={fields.lyrics}
            onChange={(event) => setField('lyrics', event.target.value)}
            className={`${ui.input} leading-7`}
          />
          <p className={ui.hint}>한 줄에 한 소절씩 붙여 넣고, 절 사이는 빈 줄로 띄워 주세요.</p>
        </div>

        <fieldset>
          <legend className={ui.label}>페이지 색</legend>
          <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="페이지 색">
            {GIFT_THEMES.map((item) => {
              const selected = fields.theme === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFields((current) => ({ ...current, theme: item.key }))}
                  className={`flex min-h-[64px] flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors ${
                    selected ? 'border-white bg-white/15 ring-2 ring-white/70' : 'border-purple-400/30 bg-slate-800/60 hover:bg-slate-800'
                  }`}
                >
                  <span className="flex w-full items-center gap-1.5">
                    <span className="h-5 w-5 flex-none rounded-full ring-1 ring-white/40" style={{ background: item.bg }} />
                    <span
                      className="h-5 flex-1 rounded"
                      style={{ background: `linear-gradient(120deg, ${item.cover[0]}, ${item.cover[1]} 45%, ${item.cover[2]})` }}
                    />
                  </span>
                  <span className="mt-1.5 text-sm font-medium text-white">
                    {item.label}
                    {item.key === DEFAULT_THEME && <span className="ml-1 text-xs text-purple-200">기본</span>}
                  </span>
                </button>
              );
            })}
          </div>
          <p className={ui.hint}>{getGiftTheme(fields.theme).note}. [미리보기]로 실제 모습을 확인할 수 있어요.</p>
        </fieldset>

        {!isNew && (
          <details className="rounded-lg bg-slate-800/50 px-3 py-2">
            <summary className="cursor-pointer py-1 text-sm font-medium text-purple-200">자세히 (제목 · 이름 · 날짜 · 보내는 이)</summary>
            <div className="space-y-3 pb-2 pt-3">
              <label className={ui.label}>
                제목
                <input id="gift-title" value={fields.title} maxLength={LIMITS.title} onChange={(event) => setField('title', event.target.value)} className={ui.input} />
              </label>
              <label className={ui.label}>
                이름 표기
                <input id="gift-names" value={fields.names} maxLength={LIMITS.names} onChange={(event) => setField('names', event.target.value)} className={ui.input} />
              </label>
              <label className={ui.label}>
                날짜 표기
                <input id="gift-date" value={fields.date} maxLength={LIMITS.date} onChange={(event) => setField('date', event.target.value)} className={ui.input} />
              </label>
              <label className={ui.label}>
                보내는 이
                <input id="gift-from" value={fields.from} maxLength={LIMITS.from} onChange={(event) => setField('from', event.target.value)} className={ui.input} />
              </label>
            </div>
          </details>
        )}
      </section>

      <section className={ui.card}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-medium text-purple-100">음원 확인</h3>
          <button type="button" className={ui.small} disabled={!slugOk || audioState === 'checking'} onClick={() => setAudioTick((tick) => tick + 1)}>
            다시 확인
          </button>
        </div>
        {!slugOk && <p className="text-sm text-white/55">선물 코드가 정해지면 확인해요.</p>}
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
