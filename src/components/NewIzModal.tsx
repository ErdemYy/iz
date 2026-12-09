import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { IzItemView } from '../types/iz';
import { MAX_PHOTOS_PER_IZ } from '../types/iz';
import type { EditablePhotoDraft } from '../db/repository';
import {
  CalendarFieldIcon,
  CameraIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  MapPinIcon,
  PhotoFrameAddIcon,
  PlusIcon,
} from './Icons';

export interface IzFormSubmitPayload {
  title: string;
  date: string;
  formattedDate: string;
  story: string;
  locationLabel: string;
  photos: EditablePhotoDraft[];
}

interface NewIzModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialItem?: IzItemView | null;
  prefillTitle?: string;
  targetBadgeLabel?: string;
  onClose: () => void;
  onSave: (payload: IzFormSubmitPayload) => Promise<void>;
}

interface LocalPhotoEntry {
  key: string;
  kind: 'existing' | 'new';
  mediaId?: string;
  file?: File;
  previewUrl: string;
  isObjectUrl: boolean;
}

const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

function formatTurkishDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
  return `${day} ${TURKISH_MONTHS[monthIdx]} ${year}`;
}

function isHeicLike(file: File): boolean {
  const n = file.name.toLowerCase();
  const t = file.type.toLowerCase();
  return t === 'image/heic' || t === 'image/heif' || n.endsWith('.heic') || n.endsWith('.heif');
}

export const NewIzModal: React.FC<NewIzModalProps> = ({
  isOpen,
  mode,
  initialItem = null,
  prefillTitle = '',
  targetBadgeLabel = '',
  onClose,
  onSave,
}) => {
  const [photos, setPhotos] = useState<LocalPhotoEntry[]>([]);
  const [title, setTitle] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [story, setStory] = useState<string>('');
  const [locationLabel, setLocationLabel] = useState<string>('');
  const [detailsExpanded, setDetailsExpanded] = useState<boolean>(false);

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mainFileInputRef = useRef<HTMLInputElement | null>(null);
  const extraFileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraFileInputRef = useRef<HTMLInputElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const createdObjectUrlsRef = useRef<string[]>([]);

  const revokeAllDraftUrls = () => {
    for (const url of createdObjectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    createdObjectUrlsRef.current = [];
  };

  useEffect(() => {
    if (!isOpen) {
      revokeAllDraftUrls();
      setPhotos([]);
      setTitle('');
      setDate('');
      setStory('');
      setLocationLabel('');
      setDetailsExpanded(false);
      setErrorMessage(null);
      setSaving(false);
      return;
    }

    if (mode === 'edit' && initialItem) {
      setTitle(initialItem.title);
      setDate(initialItem.date);
      setStory(initialItem.story);
      setLocationLabel(initialItem.locationLabel);
      setPhotos(
        initialItem.photos.map((p) => ({
          key: p.id,
          kind: 'existing',
          mediaId: p.mediaId,
          previewUrl: p.url,
          isObjectUrl: false,
        }))
      );
      setDetailsExpanded(
        Boolean(initialItem.story || initialItem.locationLabel || initialItem.photos.length > 1)
      );
    } else {
      setTitle(prefillTitle);
      setDate('');
      setStory('');
      setLocationLabel('');
      setPhotos([]);
      setDetailsExpanded(false);
    }
    setErrorMessage(null);
    setSaving(false);
  }, [isOpen, mode, initialItem, prefillTitle]);

  useEffect(() => {
    return () => revokeAllDraftUrls();
  }, []);

  const isValid = Boolean(photos.length > 0 && title.trim().length > 0 && date && !saving);

  const appendFiles = (fileList: FileList | null, replacePrimaryIfSingle = false) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    const invalid = files.find((f) => !f.type.startsWith('image/') && !isHeicLike(f));
    if (invalid) {
      setErrorMessage('Yalnızca görsel dosyaları (JPEG, PNG, WebP) seçebilirsiniz.');
      return;
    }

    const oversized = files.find((f) => f.size > 25 * 1024 * 1024);
    if (oversized) {
      setErrorMessage('Fotoğraf boyutu en fazla 25 MB olabilir.');
      return;
    }

    setErrorMessage(null);

    if (replacePrimaryIfSingle && photos.length > 0 && files.length === 1) {
      const file = files[0];
      const url = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(url);
      const entry: LocalPhotoEntry = {
        key: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'new',
        file,
        previewUrl: url,
        isObjectUrl: true,
      };
      setPhotos((prev) => [entry, ...prev.slice(1)]);
      return;
    }

    const availableSlots = MAX_PHOTOS_PER_IZ - photos.length;
    if (availableSlots <= 0) {
      setErrorMessage(`Bir iz için en fazla ${MAX_PHOTOS_PER_IZ} fotoğraf ekleyebilirsiniz.`);
      return;
    }

    const accepted = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      setErrorMessage(
        `Bir iz için en fazla ${MAX_PHOTOS_PER_IZ} fotoğraf eklenebilir. İlk ${accepted.length} fotoğraf eklendi.`
      );
    }

    const newEntries: LocalPhotoEntry[] = accepted.map((file, i) => {
      const url = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(url);
      return {
        key: `new-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'new',
        file,
        previewUrl: url,
        isObjectUrl: true,
      };
    });

    setPhotos((prev) => [...prev, ...newEntries]);
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setErrorMessage(null);
  };

  const handleMakePrimary = (index: number) => {
    if (index === 0) return;
    setPhotos((prev) => {
      const target = prev[index];
      if (!target) return prev;
      return [target, ...prev.filter((_, i) => i !== index)];
    });
  };

  const handleMovePhoto = (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const handleDateRowClick = () => {
    const el = dateInputRef.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback to focus
      }
    }
    el.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const drafts: EditablePhotoDraft[] = photos.map((p) =>
      p.kind === 'existing'
        ? { kind: 'existing', mediaId: p.mediaId! }
        : { kind: 'new', file: p.file! }
    );

    setSaving(true);
    setErrorMessage(null);
    try {
      await onSave({
        title: title.trim(),
        date,
        formattedDate: formatTurkishDate(date),
        story: story.trim(),
        locationLabel: locationLabel.trim(),
        photos: drafts,
      });
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'İz kaydedilirken bir sorun oluştu.'
      );
      setSaving(false);
    }
  };

  const primaryPhoto = photos[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-iz-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F5F4] md:bg-black/20 md:backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: 26, opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative flex flex-col w-full h-[var(--iz-vvh,100dvh)] md:h-auto md:max-h-[90dvh] md:max-w-[436px] bg-[#F7F5F4] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(24,20,20,0.16)] overflow-y-auto no-scrollbar"
            style={{
              paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
              paddingBottom: 'max(28px, calc(18px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            {/* Top Bar */}
            <div className="px-[24px] pt-1">
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={onClose}
                  className="-ml-[8px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/20"
                >
                  <CloseIcon size={21} />
                </button>
              </div>

              <h1
                id="new-iz-heading"
                className="mt-[8px] text-center text-[23px] font-bold leading-[1.2] tracking-[-0.022em] text-[#18181A]"
              >
                {mode === 'create' ? 'Yeni İz' : "İz'i Düzenle"}
              </h1>
              {targetBadgeLabel && mode === 'create' && (
                <p className="mt-[4px] text-center text-[13.5px] text-[#666465]">
                  Hedef: {targetBadgeLabel}
                </p>
              )}
            </div>

            {/* Main Form Content */}
            <div className="mt-[22px] px-[24px] flex-1 flex flex-col">
              {/* Primary Photo Input */}
              <input
                ref={mainFileInputRef}
                type="file"
                accept="image/*"
                multiple={photos.length === 0}
                aria-label="Fotoğraf dosyası seç"
                onChange={(e) => {
                  appendFiles(e.target.files, photos.length > 0);
                  e.target.value = '';
                }}
                className="sr-only"
              />

              {/* Additional Photos Input */}
              <input
                ref={extraFileInputRef}
                type="file"
                accept="image/*"
                multiple
                aria-label="Ek fotoğraf dosyası seç"
                onChange={(e) => {
                  appendFiles(e.target.files, false);
                  e.target.value = '';
                }}
                className="sr-only"
              />

              {/* On-Demand Camera Capture Input (never requests permission until tapped) */}
              <input
                ref={cameraFileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                aria-label="Kamerayla fotoğraf çek"
                onChange={(e) => {
                  appendFiles(e.target.files, false);
                  e.target.value = '';
                }}
                className="sr-only"
              />

              <button
                type="button"
                onClick={() => mainFileInputRef.current?.click()}
                className="group relative w-full aspect-[1/0.95] rounded-[26px] overflow-hidden bg-[#D8D0CE] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25 active:scale-[0.99] transition-transform"
              >
                {primaryPhoto ? (
                  <>
                    <img
                      src={primaryPhoto.previewUrl}
                      alt="Seçilen ana iz fotoğrafı"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/32 via-transparent to-transparent"
                    />
                    <span className="glass-badge-dark absolute bottom-[14px] left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[13px] font-medium text-white whitespace-nowrap">
                      Ana Fotoğrafı Değiştir
                    </span>
                  </>
                ) : (
                  <>
                    <img
                      src="/images/new-iz-backdrop.jpg"
                      alt=""
                      aria-hidden="true"
                      className="w-full h-full object-cover scale-[1.03]"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="w-[58px] h-[58px] rounded-[17px] bg-[#787074]/26 backdrop-blur-md border border-white/18 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        <PhotoFrameAddIcon size={34} />
                      </span>
                      <span className="mt-[11px] text-[15.5px] font-medium tracking-[-0.01em] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.22)]">
                        Fotoğraf Ekle
                      </span>
                    </div>
                  </>
                )}
              </button>

              {/* Core Fields (Identical default layout to Phase 01) */}
              <div className="mt-[22px] flex flex-col gap-[13px]">
                <input
                  type="text"
                  value={title}
                  maxLength={80}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Başlık"
                  aria-label="Başlık"
                  className="w-full h-[52px] px-[18px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] text-[15.5px] text-[#18181A] placeholder:text-[#514F50] focus:outline-none focus:border-[#C9C3C5] focus:bg-[#F8F5F6] transition-colors"
                />

                <div
                  onClick={handleDateRowClick}
                  className="relative w-full h-[52px] px-[16px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] flex items-center justify-between cursor-pointer focus-within:border-[#C9C3C5] focus-within:bg-[#F8F5F6] transition-colors"
                >
                  <div className="flex items-center min-w-0">
                    <CalendarFieldIcon size={19} className="text-[#595758] shrink-0" />
                    <span
                      className={`ml-[10px] text-[15.5px] truncate ${
                        date ? 'text-[#18181A]' : 'text-[#514F50]'
                      }`}
                    >
                      {date ? formatTurkishDate(date) : 'Tarih'}
                    </span>
                  </div>
                  <ChevronRightIcon size={16} strokeWidth={1.8} className="text-[#727071] shrink-0" />

                  <input
                    ref={dateInputRef}
                    type="date"
                    value={date}
                    aria-label="Tarih"
                    onChange={(e) => setDate(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Subtle Expandable Optional Details Trigger ("Anı Ekle") */}
              <div className="mt-[14px]">
                <button
                  type="button"
                  aria-expanded={detailsExpanded}
                  onClick={() => setDetailsExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-1 py-1 text-[14px] font-medium text-[#5E5C5D] hover:text-[#18181A] transition-colors cursor-pointer"
                >
                  <span>{detailsExpanded ? 'Anı Detaylarını Gizle' : 'Anı Ekle'}</span>
                  <span
                    className={`inline-flex transition-transform duration-200 ${
                      detailsExpanded ? 'rotate-180' : ''
                    }`}
                  >
                    <ChevronDownIcon size={15} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {detailsExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-[10px] flex flex-col gap-[12px]">
                        {/* Optional Story */}
                        <textarea
                          rows={3}
                          value={story}
                          maxLength={1200}
                          onChange={(e) => setStory(e.target.value)}
                          placeholder="Anı hikâyesi (İsteğe bağlı)"
                          aria-label="Anı hikâyesi"
                          className="w-full px-[16px] py-[13px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] text-[15px] leading-[1.48] text-[#18181A] placeholder:text-[#6B6869] resize-none focus:outline-none focus:border-[#C9C3C5] focus:bg-[#F8F5F6] transition-colors"
                        />

                        {/* Optional Location Label */}
                        <div className="relative flex items-center w-full h-[50px] px-[15px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] focus-within:border-[#C9C3C5] focus-within:bg-[#F8F5F6] transition-colors">
                          <MapPinIcon size={17} className="text-[#666465] shrink-0" />
                          <input
                            type="text"
                            value={locationLabel}
                            maxLength={80}
                            onChange={(e) => setLocationLabel(e.target.value)}
                            placeholder="Konum adı (İsteğe bağlı)"
                            aria-label="Konum adı"
                            className="ml-[9px] w-full bg-transparent text-[15px] text-[#18181A] placeholder:text-[#6B6869] focus:outline-none"
                          />
                        </div>

                        {/* Multi-Photo Manager (up to 10 photos) */}
                        <div className="pt-1">
                          <div className="flex items-center justify-between mb-2 px-0.5">
                            <span className="text-[13.5px] font-medium text-[#5E5C5D]">
                              Fotoğraflar ({photos.length}/{MAX_PHOTOS_PER_IZ})
                            </span>
                            {photos.length < MAX_PHOTOS_PER_IZ && (
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => cameraFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#5E5C5D] hover:text-[#18181A] cursor-pointer"
                                >
                                  <CameraIcon size={15} />
                                  <span>Kamera</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => extraFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#18181A] cursor-pointer"
                                >
                                  <PlusIcon size={14} strokeWidth={2.1} />
                                  <span>Ek Fotoğraf</span>
                                </button>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-[9px]">
                            {photos.map((photo, idx) => (
                              <div
                                key={photo.key}
                                data-testid={`iz-photo-thumb-${idx}`}
                                className="relative aspect-square rounded-[15px] overflow-hidden bg-[#ECE9E8] border border-black/[0.06]"
                              >
                                <img
                                  src={photo.previewUrl}
                                  alt={`Fotoğraf ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />

                                {/* Main badge or Make Main trigger */}
                                {idx === 0 ? (
                                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#18181A]/75 text-white text-[10.5px] font-medium backdrop-blur-sm">
                                    Ana
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    aria-label={`Fotoğraf ${idx + 1} ana fotoğraf yap`}
                                    onClick={() => handleMakePrimary(idx)}
                                    className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-white/85 text-[#18181A] text-[10.5px] font-medium backdrop-blur-sm cursor-pointer"
                                  >
                                    Ana Yap
                                  </button>
                                )}

                                {/* Remove photo button */}
                                <button
                                  type="button"
                                  aria-label={`Fotoğraf ${idx + 1} kaldır`}
                                  onClick={() => handleRemovePhoto(idx)}
                                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
                                >
                                  <CloseIcon size={12} />
                                </button>

                                {/* Reorder arrows */}
                                {photos.length > 1 && (
                                  <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      aria-label={`Fotoğraf ${idx + 1} sola taşı`}
                                      onClick={() => handleMovePhoto(idx, -1)}
                                      className="w-6 h-6 rounded-full bg-white/86 text-[#18181A] flex items-center justify-center cursor-pointer disabled:opacity-35"
                                    >
                                      <ChevronLeftIcon size={13} strokeWidth={2.2} />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === photos.length - 1}
                                      aria-label={`Fotoğraf ${idx + 1} sağa taşı`}
                                      onClick={() => handleMovePhoto(idx, 1)}
                                      className="w-6 h-6 rounded-full bg-white/86 text-[#18181A] flex items-center justify-center cursor-pointer disabled:opacity-35"
                                    >
                                      <ChevronRightIcon size={12} strokeWidth={2.2} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}

                            {photos.length < MAX_PHOTOS_PER_IZ && (
                              <button
                                type="button"
                                aria-label="Ek fotoğraf ekle"
                                onClick={() => extraFileInputRef.current?.click()}
                                className="aspect-square rounded-[15px] border border-dashed border-[#CFC9CA] bg-[#F2EEEF]/80 flex flex-col items-center justify-center text-[#666465] hover:bg-[#ECE7E8] transition-colors cursor-pointer"
                              >
                                <PlusIcon size={20} />
                                <span className="mt-1 text-[11.5px] font-medium">Ekle</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {errorMessage && (
                <p role="alert" className="mt-3 px-1 text-[13.5px] text-[#B83B3B]">
                  {errorMessage}
                </p>
              )}

              {/* Bottom Pill Save Button */}
              <div className="mt-auto pt-[28px] pb-[14px] px-[10px]">
                <button
                  type="submit"
                  disabled={!isValid}
                  className={`w-full h-[52px] rounded-full text-[16px] font-medium tracking-[-0.01em] text-white transition-all duration-200 ${
                    isValid
                      ? 'bg-[#1C1C1E] cursor-pointer shadow-[0_10px_24px_rgba(24,24,26,0.18)] active:scale-[0.98]'
                      : 'bg-[#D3D2DA] cursor-not-allowed'
                  }`}
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
