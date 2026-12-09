import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type {
  CollectionCategoryId,
  CollectionType,
  CollectionView,
} from '../types/iz';
import { MAX_CUSTOM_TARGETS } from '../types/iz';
import type { TargetDraftInput } from '../db/repository';
import {
  COLLECTION_CATEGORIES,
  getCategoryDefinition,
  PRESET_COVERS,
} from '../data/categoriesAndCovers';
import {
  CategoryGlyph,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  PhotoFrameAddIcon,
  PlusIcon,
  TargetIcon,
} from './Icons';

export interface CollectionFormSubmitPayload {
  title: string;
  category: CollectionCategoryId;
  collectionType: CollectionType;
  coverMode: 'keep' | 'default' | 'preset' | 'file';
  coverPresetId: string | null;
  coverFile: File | null;
  goalCount: number | null;
  targets?: TargetDraftInput[];
}

interface EditableTargetRow {
  localKey: string;
  id?: string;
  title: string;
  isCompleted?: boolean;
}

interface CollectionFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialCollection?: CollectionView | null;
  initialOpenCoverPicker?: boolean;
  onClose: () => void;
  onSubmit: (payload: CollectionFormSubmitPayload) => Promise<void>;
}

export const CollectionFormModal: React.FC<CollectionFormModalProps> = ({
  isOpen,
  mode,
  initialCollection = null,
  initialOpenCoverPicker = false,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CollectionCategoryId>('diger');
  const [hasChosenCategory, setHasChosenCategory] = useState(false);

  const [coverMode, setCoverMode] = useState<'keep' | 'default' | 'preset' | 'file'>('default');
  const [coverPresetId, setCoverPresetId] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string>('');

  const [goalEnabled, setGoalEnabled] = useState(false);
  const [goalMode, setGoalMode] = useState<'numeric' | 'checklist'>('numeric');
  const [goalInput, setGoalInput] = useState('');

  // Custom checklist target editor state
  const [targetRows, setTargetRows] = useState<EditableTargetRow[]>([]);
  const [newTargetInput, setNewTargetInput] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [removedCompletedNotice, setRemovedCompletedNotice] = useState(false);

  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [isCoverSheetOpen, setIsCoverSheetOpen] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const localBlobUrlRef = useRef<string | null>(null);

  const clearLocalBlobPreview = () => {
    if (localBlobUrlRef.current) {
      URL.revokeObjectURL(localBlobUrlRef.current);
      localBlobUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setIsCategorySheetOpen(false);
      setIsCoverSheetOpen(false);
      setErrorMessage(null);
      setDuplicateWarning(null);
      setRemovedCompletedNotice(false);
      setSubmitting(false);
      clearLocalBlobPreview();
      return;
    }

    if (mode === 'edit' && initialCollection) {
      setTitle(initialCollection.title);
      setCategory(initialCollection.category);
      setHasChosenCategory(true);
      setCoverMode('keep');
      setCoverPresetId(
        initialCollection.coverAssetId?.startsWith('preset:')
          ? initialCollection.coverAssetId
          : null
      );
      setCoverFile(null);
      setCoverPreviewUrl(initialCollection.coverUrl);

      if (initialCollection.collectionType === 'checklist') {
        setGoalEnabled(true);
        setGoalMode('checklist');
        setGoalInput('');
        setTargetRows(
          initialCollection.targets.map((t) => ({
            localKey: t.id,
            id: t.id,
            title: t.title,
            isCompleted: t.isCompleted,
          }))
        );
      } else if (
        initialCollection.collectionType === 'numeric' &&
        initialCollection.goalCount !== null &&
        initialCollection.goalCount > 0
      ) {
        setGoalEnabled(true);
        setGoalMode('numeric');
        setGoalInput(String(initialCollection.goalCount));
        setTargetRows([]);
      } else {
        setGoalEnabled(false);
        setGoalMode('numeric');
        setGoalInput('');
        setTargetRows([]);
      }
      setIsCoverSheetOpen(initialOpenCoverPicker);
    } else {
      setTitle('');
      setCategory('diger');
      setHasChosenCategory(false);
      setCoverMode('default');
      setCoverPresetId(null);
      setCoverFile(null);
      setCoverPreviewUrl('');
      setGoalEnabled(false);
      setGoalMode('numeric');
      setGoalInput('');
      setTargetRows([]);
      setNewTargetInput('');
      setIsCoverSheetOpen(false);
    }
    setErrorMessage(null);
    setDuplicateWarning(null);
    setRemovedCompletedNotice(false);
  }, [isOpen, mode, initialCollection, initialOpenCoverPicker]);

  useEffect(() => {
    return () => clearLocalBlobPreview();
  }, []);

  const parsedNumericGoal = (() => {
    if (!goalEnabled || goalMode !== 'numeric') {
      return { valid: true, value: null as number | null };
    }
    const trimmed = goalInput.trim();
    if (!trimmed || !/^\d+$/.test(trimmed)) {
      return { valid: false, value: null as number | null };
    }
    const n = Number(trimmed);
    if (!Number.isInteger(n) || n < 1 || n > 9999) {
      return { valid: false, value: null as number | null };
    }
    return { valid: true, value: n };
  })();

  const nonEmptyTargets = targetRows.filter((r) => r.title.trim().length > 0);
  const checklistValid =
    !goalEnabled ||
    goalMode !== 'checklist' ||
    (nonEmptyTargets.length >= 1 && nonEmptyTargets.length <= MAX_CUSTOM_TARGETS);

  const isFormValid =
    title.trim().length > 0 && parsedNumericGoal.valid && checklistValid && !submitting;

  const activeCategoryDef = getCategoryDefinition(category);

  const handleAddTargetRow = () => {
    const trimmed = newTargetInput.trim();
    if (!trimmed) {
      setErrorMessage('Boş hedef eklenemez.');
      return;
    }
    if (targetRows.length >= MAX_CUSTOM_TARGETS) {
      setErrorMessage(`En fazla ${MAX_CUSTOM_TARGETS} hedef ekleyebilirsiniz.`);
      return;
    }
    const exists = targetRows.some(
      (r) => r.title.trim().toLocaleLowerCase('tr') === trimmed.toLocaleLowerCase('tr')
    );
    if (exists) {
      setDuplicateWarning(`“${trimmed}” başlıklı bir hedef zaten listede bulunuyor.`);
    } else {
      setDuplicateWarning(null);
    }

    setTargetRows((prev) => [
      ...prev,
      {
        localKey: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
      },
    ]);
    setNewTargetInput('');
    setErrorMessage(null);
  };

  const handleUpdateTargetTitle = (localKey: string, nextTitle: string) => {
    setTargetRows((prev) =>
      prev.map((r) => (r.localKey === localKey ? { ...r, title: nextTitle } : r))
    );
  };

  const handleMoveTargetRow = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= targetRows.length) return;
    setTargetRows((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleRemoveTargetRow = (idx: number) => {
    const removed = targetRows[idx];
    if (removed?.isCompleted) {
      setRemovedCompletedNotice(true);
    }
    setTargetRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    clearLocalBlobPreview();
    const preview = URL.createObjectURL(file);
    localBlobUrlRef.current = preview;
    setCoverFile(file);
    setCoverPresetId(null);
    setCoverMode('file');
    setCoverPreviewUrl(preview);
    setIsCoverSheetOpen(false);
    setErrorMessage(null);
  };

  const handleSelectPreset = (presetId: string, url: string) => {
    clearLocalBlobPreview();
    setCoverFile(null);
    setCoverPresetId(presetId);
    setCoverMode('preset');
    setCoverPreviewUrl(url);
    setIsCoverSheetOpen(false);
    setErrorMessage(null);
  };

  const handleUseDefaultCover = () => {
    clearLocalBlobPreview();
    setCoverFile(null);
    setCoverPresetId(null);
    setCoverMode('default');
    setCoverPreviewUrl('');
    setIsCoverSheetOpen(false);
    setErrorMessage(null);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Lütfen bir koleksiyon adı girin.');
      return;
    }

    const effectiveType: CollectionType = !goalEnabled
      ? 'free'
      : goalMode === 'checklist'
        ? 'checklist'
        : 'numeric';

    if (effectiveType === 'numeric' && !parsedNumericGoal.valid) {
      setErrorMessage('Hedef sayısı 1 veya daha büyük bir tam sayı olmalıdır.');
      return;
    }

    if (effectiveType === 'checklist' && nonEmptyTargets.length === 0) {
      setErrorMessage('Tamamlanabilir liste için en az bir hedef eklemelisiniz.');
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        category,
        collectionType: effectiveType,
        coverMode,
        coverPresetId,
        coverFile,
        goalCount: effectiveType === 'numeric' ? parsedNumericGoal.value : null,
        targets:
          effectiveType === 'checklist'
            ? nonEmptyTargets.map((r) => ({ id: r.id, title: r.title.trim() }))
            : undefined,
      });
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Koleksiyon kaydedilirken bir sorun oluştu.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="collection-form-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F5F4] md:bg-black/22 md:backdrop-blur-sm"
        >
          <motion.form
            onSubmit={handleFormSubmit}
            noValidate
            initial={{ y: 26, opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative flex flex-col w-full h-[var(--iz-vvh,100dvh)] md:h-auto md:max-h-[90dvh] md:max-w-[440px] bg-[#F7F5F4] md:rounded-[34px] md:shadow-[0_24px_60px_rgba(24,20,20,0.16)] overflow-y-auto no-scrollbar"
            style={{
              paddingTop: 'max(16px, calc(10px + env(safe-area-inset-top, 0px)))',
              paddingBottom: 'max(26px, calc(16px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            {/* Top Bar */}
            <div className="px-[24px] pt-1">
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={onClose}
                  className="-ml-[8px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform"
                >
                  <CloseIcon size={21} />
                </button>
              </div>

              <h1
                id="collection-form-heading"
                className="mt-[6px] text-center text-[23px] font-bold leading-[1.2] tracking-[-0.022em] text-[#18181A]"
              >
                {mode === 'create' ? 'Yeni Koleksiyon' : 'Koleksiyonu Düzenle'}
              </h1>
            </div>

            {/* Form Body */}
            <div className="mt-[20px] px-[24px] flex-1 flex flex-col">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                aria-label="Kapak fotoğrafı dosyası seç"
                onChange={handleSelectFile}
                className="sr-only"
              />

              {/* Cover Picker Card */}
              <button
                type="button"
                aria-label={coverPreviewUrl ? 'Kapağı değiştir' : 'Kapak ekle'}
                onClick={() => setIsCoverSheetOpen(true)}
                className="group relative w-full aspect-[1/0.86] rounded-[26px] overflow-hidden bg-[#D8D0CE] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18181A]/25 active:scale-[0.99] transition-transform"
              >
                {coverPreviewUrl ? (
                  <>
                    <img
                      src={coverPreviewUrl}
                      alt="Seçili koleksiyon kapağı"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/38 via-transparent to-transparent"
                    />
                    <span className="glass-badge-dark absolute bottom-[14px] left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[13.5px] font-medium text-white">
                      Kapağı Değiştir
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
                      <span className="w-[56px] h-[56px] rounded-[17px] bg-[#787074]/26 backdrop-blur-md border border-white/18 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        <PhotoFrameAddIcon size={33} />
                      </span>
                      <span className="mt-[10px] text-[15.5px] font-medium tracking-[-0.01em] text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.22)]">
                        Kapak Ekle
                      </span>
                    </div>
                  </>
                )}
              </button>

              {/* Inputs */}
              <div className="mt-[18px] flex flex-col gap-[12px]">
                <input
                  type="text"
                  value={title}
                  maxLength={60}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Koleksiyon adı"
                  aria-label="Koleksiyon adı"
                  className="w-full h-[52px] px-[18px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] text-[15.5px] text-[#18181A] placeholder:text-[#514F50] focus:outline-none focus:border-[#C9C3C5] focus:bg-[#F8F5F6] transition-colors"
                />

                {/* Category Picker Row */}
                <button
                  type="button"
                  aria-label="Kategori seç"
                  onClick={() => setIsCategorySheetOpen(true)}
                  className="w-full h-[52px] px-[16px] rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] flex items-center justify-between cursor-pointer hover:bg-[#EFEAEB] transition-colors"
                >
                  <div className="flex items-center min-w-0">
                    <span className="text-[#595758] shrink-0 flex items-center">
                      <CategoryGlyph type={category} variant="ink" size={19} />
                    </span>
                    <span
                      className={`ml-[10px] text-[15.5px] truncate ${
                        hasChosenCategory ? 'text-[#18181A]' : 'text-[#514F50]'
                      }`}
                    >
                      {hasChosenCategory ? activeCategoryDef.label : 'Kategori'}
                    </span>
                  </div>
                  <ChevronRightIcon size={16} strokeWidth={1.8} className="text-[#727071] shrink-0" />
                </button>

                {/* Optional Goal & Checklist Toggle (Collapsed by default on Create) */}
                <div className="rounded-[15px] bg-[#F2EEEF] border border-[#E5E0E1] overflow-hidden">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={goalEnabled}
                    aria-label="Hedef belirle"
                    onClick={() => {
                      setGoalEnabled((prev) => {
                        const next = !prev;
                        if (!next) {
                          setGoalInput('');
                        }
                        return next;
                      });
                      setErrorMessage(null);
                    }}
                    className="w-full h-[52px] px-[16px] flex items-center justify-between cursor-pointer focus:outline-none"
                  >
                    <div className="flex items-center min-w-0">
                      <TargetIcon size={19} className="text-[#595758] shrink-0" />
                      <span className="ml-[10px] text-[15.5px] text-[#514F50]">
                        Hedef belirle
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-[44px] h-[26px] rounded-full p-[3px] transition-colors duration-200 flex items-center ${
                        goalEnabled ? 'bg-[#1C1C1E]' : 'bg-[#D6D3D6]'
                      }`}
                    >
                      <span
                        className={`w-[20px] h-[20px] rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          goalEnabled ? 'translate-x-[18px]' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {goalEnabled && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-[14px] pb-[14px] pt-[10px] border-t border-[#E5E0E1]/80 space-y-3">
                          {/* Segmented Goal Type Switcher */}
                          <div
                            role="tablist"
                            aria-label="Hedef türü"
                            className="p-[3px] rounded-full bg-[#E8E4E4] flex items-center"
                          >
                            <button
                              type="button"
                              role="tab"
                              aria-selected={goalMode === 'numeric'}
                              onClick={() => setGoalMode('numeric')}
                              className={`flex-1 h-[32px] rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                                goalMode === 'numeric'
                                  ? 'bg-white text-[#18181A] shadow-xs'
                                  : 'text-[#666465]'
                              }`}
                            >
                              Sayısal Hedef
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={goalMode === 'checklist'}
                              onClick={() => setGoalMode('checklist')}
                              className={`flex-1 h-[32px] rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                                goalMode === 'checklist'
                                  ? 'bg-white text-[#18181A] shadow-xs'
                                  : 'text-[#666465]'
                              }`}
                            >
                              Tamamlanabilir Liste
                            </button>
                          </div>

                          {goalMode === 'numeric' ? (
                            <div>
                              <label
                                htmlFor="collection-goal-input"
                                className="block text-[13px] text-[#666465]"
                              >
                                Hedeflenen toplam iz sayısı
                              </label>
                              <input
                                id="collection-goal-input"
                                type="text"
                                inputMode="numeric"
                                value={goalInput}
                                onChange={(e) => {
                                  setGoalInput(e.target.value);
                                  if (errorMessage) setErrorMessage(null);
                                }}
                                placeholder="Örn. 20"
                                aria-label="Hedef iz sayısı"
                                className="mt-[6px] w-full h-[44px] px-[14px] rounded-[12px] bg-[#FAF8F8] border border-[#E5E0E1] text-[15px] text-[#18181A] placeholder:text-[#8A8788] focus:outline-none focus:border-[#BFB9BB]"
                              />
                              {goalInput.trim().length > 0 && !parsedNumericGoal.valid && (
                                <p role="alert" className="mt-[6px] text-[12.5px] text-[#B83B3B]">
                                  Lütfen 1 veya daha büyük bir tam sayı girin.
                                </p>
                              )}
                            </div>
                          ) : (
                            /* Custom Checklist Target Editor (up to 200 targets) */
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[13px] text-[#666465]">
                                  Hedefler ({targetRows.length}/{MAX_CUSTOM_TARGETS})
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={newTargetInput}
                                  maxLength={90}
                                  onChange={(e) => {
                                    setNewTargetInput(e.target.value);
                                    if (duplicateWarning) setDuplicateWarning(null);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddTargetRow();
                                    }
                                  }}
                                  placeholder="Yeni hedef ekle..."
                                  aria-label="Yeni hedef başlığı"
                                  className="flex-1 h-[42px] px-[13px] rounded-[12px] bg-[#FAF8F8] border border-[#E5E0E1] text-[14.5px] text-[#18181A] placeholder:text-[#8A8788] focus:outline-none focus:border-[#BFB9BB]"
                                />
                                <button
                                  type="button"
                                  aria-label="Hedefi listeye ekle"
                                  onClick={handleAddTargetRow}
                                  className="w-[42px] h-[42px] rounded-[12px] bg-[#1C1C1E] text-white flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
                                >
                                  <PlusIcon size={18} strokeWidth={2} />
                                </button>
                              </div>

                              {duplicateWarning && (
                                <p className="text-[12px] text-[#9A5B13]">
                                  {duplicateWarning}
                                </p>
                              )}

                              {removedCompletedNotice && (
                                <p className="text-[12px] text-[#5B595A]">
                                  Tamamlanmış bir hedef silindiğinde ona bağlı anıların koleksiyonda korunur.
                                </p>
                              )}

                              {targetRows.length > 0 && (
                                <div className="max-h-[210px] overflow-y-auto no-scrollbar space-y-1.5 pt-1">
                                  {targetRows.map((row, idx) => (
                                    <div
                                      key={row.localKey}
                                      data-testid={`custom-target-row-${idx}`}
                                      className="flex items-center gap-1.5 bg-[#FAF8F8] border border-[#E5E0E1] rounded-[12px] px-2.5 py-1.5"
                                    >
                                      <input
                                        type="text"
                                        value={row.title}
                                        aria-label={`Hedef ${idx + 1}`}
                                        onChange={(e) =>
                                          handleUpdateTargetTitle(row.localKey, e.target.value)
                                        }
                                        className="flex-1 min-w-0 bg-transparent text-[14px] text-[#18181A] focus:outline-none"
                                      />
                                      <button
                                        type="button"
                                        disabled={idx === 0}
                                        aria-label={`Hedef ${idx + 1} yukarı taşı`}
                                        onClick={() => handleMoveTargetRow(idx, -1)}
                                        className="w-6 h-6 rounded-full text-[12px] text-[#5A5859] hover:bg-black/[0.05] cursor-pointer disabled:opacity-30"
                                      >
                                        ↑
                                      </button>
                                      <button
                                        type="button"
                                        disabled={idx === targetRows.length - 1}
                                        aria-label={`Hedef ${idx + 1} aşağı taşı`}
                                        onClick={() => handleMoveTargetRow(idx, 1)}
                                        className="w-6 h-6 rounded-full text-[12px] text-[#5A5859] hover:bg-black/[0.05] cursor-pointer disabled:opacity-30"
                                      >
                                        ↓
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Hedef ${idx + 1} sil`}
                                        onClick={() => handleRemoveTargetRow(idx)}
                                        className="w-6 h-6 rounded-full text-[#7A7778] hover:text-[#B83B3B] flex items-center justify-center cursor-pointer"
                                      >
                                        <CloseIcon size={13} />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="mt-[12px] px-1 text-[13.5px] text-[#B83B3B]">
                  {errorMessage}
                </p>
              )}

              {/* Bottom Pill Submit Button */}
              <div className="mt-auto pt-[26px] pb-[8px] px-[10px]">
                <button
                  type="submit"
                  disabled={!isFormValid}
                  className={`w-full h-[52px] rounded-full text-[16px] font-medium tracking-[-0.01em] text-white transition-all duration-200 ${
                    isFormValid
                      ? 'bg-[#1C1C1E] cursor-pointer shadow-[0_10px_24px_rgba(24,24,26,0.18)] active:scale-[0.98]'
                      : 'bg-[#D3D2DA] cursor-not-allowed'
                  }`}
                >
                  {submitting
                    ? 'Kaydediliyor...'
                    : mode === 'create'
                      ? 'Oluştur'
                      : 'Kaydet'}
                </button>
              </div>
            </div>
          </motion.form>

          {/* Category Picker Bottom Sheet */}
          <AnimatePresence>
            {isCategorySheetOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCategorySheetOpen(false)}
                className="fixed inset-0 z-[60] bg-black/25 backdrop-blur-[2px] flex items-end md:items-center justify-center"
              >
                <motion.div
                  role="dialog"
                  aria-label="Kategori seçimi"
                  initial={{ y: 40, opacity: 0.95 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[460px] md:max-w-[420px] max-h-[78dvh] bg-[#FAF8F8] rounded-t-[28px] md:rounded-[28px] shadow-[0_-12px_40px_rgba(0,0,0,0.12)] flex flex-col overflow-hidden"
                  style={{
                    paddingBottom: 'max(20px, env(safe-area-inset-bottom, 0px))',
                  }}
                >
                  <div className="flex flex-col items-center pt-3 pb-3 px-6 border-b border-black/[0.05]">
                    <span className="w-9 h-1 rounded-full bg-black/12 mb-3 md:hidden" />
                    <div className="w-full flex items-center justify-between">
                      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#18181A]">
                        Kategori Seç
                      </h2>
                      <button
                        type="button"
                        aria-label="Kategori seçimini kapat"
                        onClick={() => setIsCategorySheetOpen(false)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5859] cursor-pointer"
                      >
                        <CloseIcon size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto no-scrollbar px-4 py-3 grid grid-cols-1 gap-1.5">
                    {COLLECTION_CATEGORIES.map((cat) => {
                      const selected = hasChosenCategory && category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategory(cat.id);
                            setHasChosenCategory(true);
                            setIsCategorySheetOpen(false);
                          }}
                          className={`w-full px-3.5 py-3 rounded-[16px] flex items-center justify-between cursor-pointer transition-colors ${
                            selected ? 'bg-[#EFE9E6]' : 'hover:bg-black/[0.03]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="w-10 h-10 rounded-[13px] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center text-[#2D2C2D]">
                              <CategoryGlyph type={cat.id} variant="ink" size={20} />
                            </span>
                            <span className="text-[15.5px] font-medium text-[#18181A]">
                              {cat.label}
                            </span>
                          </div>
                          {selected && <CheckIcon size={18} className="text-[#18181A]" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cover Picker Bottom Sheet */}
          <AnimatePresence>
            {isCoverSheetOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCoverSheetOpen(false)}
                className="fixed inset-0 z-[60] bg-black/25 backdrop-blur-[2px] flex items-end md:items-center justify-center"
              >
                <motion.div
                  role="dialog"
                  aria-label="Kapak seçimi"
                  initial={{ y: 40, opacity: 0.95 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[460px] md:max-w-[430px] max-h-[82dvh] bg-[#FAF8F8] rounded-t-[28px] md:rounded-[28px] shadow-[0_-12px_40px_rgba(0,0,0,0.12)] flex flex-col overflow-hidden"
                  style={{
                    paddingBottom: 'max(20px, env(safe-area-inset-bottom, 0px))',
                  }}
                >
                  <div className="flex flex-col items-center pt-3 pb-3 px-6 border-b border-black/[0.05]">
                    <span className="w-9 h-1 rounded-full bg-black/12 mb-3 md:hidden" />
                    <div className="w-full flex items-center justify-between">
                      <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-[#18181A]">
                        Kapak Fotoğrafı
                      </h2>
                      <button
                        type="button"
                        aria-label="Kapak seçimini kapat"
                        onClick={() => setIsCoverSheetOpen(false)}
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5859] cursor-pointer"
                      >
                        <CloseIcon size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto no-scrollbar px-5 py-4 space-y-4">
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-[48px] px-4 rounded-[15px] bg-[#1C1C1E] text-white text-[15px] font-medium flex items-center justify-center cursor-pointer active:scale-[0.98] transition-transform"
                      >
                        Cihazdan Fotoğraf Seç
                      </button>
                      {coverPreviewUrl && (
                        <button
                          type="button"
                          onClick={handleUseDefaultCover}
                          className="w-full h-[44px] px-4 rounded-[15px] bg-[#EFECEB] text-[#3A3839] text-[14.5px] font-medium flex items-center justify-center cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          Varsayılan Kategori Kapağını Kullan
                        </button>
                      )}
                    </div>

                    <div>
                      <p className="text-[13.5px] font-medium text-[#666465] mb-2.5">
                        Hazır Kapaklar
                      </p>
                      <div className="grid grid-cols-3 gap-2.5">
                        {PRESET_COVERS.map((preset) => {
                          const isSelected =
                            coverMode === 'preset' && coverPresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              aria-label={`${preset.label} kapağını seç`}
                              onClick={() => handleSelectPreset(preset.id, preset.url)}
                              className={`relative aspect-[3/4] rounded-[16px] overflow-hidden cursor-pointer focus:outline-none transition-transform active:scale-[0.96] ${
                                isSelected
                                  ? 'ring-2 ring-[#18181A] ring-offset-2 ring-offset-[#FAF8F8]'
                                  : ''
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.alt}
                                loading="lazy"
                                className="w-full h-full object-cover"
                              />
                              {isSelected && (
                                <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#18181A] text-white flex items-center justify-center">
                                  <CheckIcon size={13} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
