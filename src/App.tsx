import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  CollectionSortOption,
  CollectionTargetView,
  CollectionView,
  IzItemView,
  TabId,
  UserProfile,
} from './types/iz';
import type { CollectionTemplate } from './data/collectionTemplates';
import {
  createCollection,
  createIz,
  deleteCollectionAtomic,
  deleteIzAtomic,
  ensureInitialSeed,
  getUserProfile,
  linkExistingIzToTarget,
  listCollectionsWithItems,
  markCollectionCelebrated,
  moveIzToCollection,
  saveUserProfile,
  sortCollections,
  startCollectionFromTemplate,
  toggleIzFavorite,
  updateCollection,
  updateIz,
  type SaveProfileInput,
} from './db/repository';
import { HomeScreen } from './components/HomeScreen';
import { CollectionDetailScreen } from './components/CollectionDetailScreen';
import { CollectionsScreen } from './components/CollectionsScreen';
import { DiscoverScreen } from './components/DiscoverScreen';
import { TemplatePreviewScreen } from './components/TemplatePreviewScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { FavoritesScreen } from './components/FavoritesScreen';
import { CompletedCollectionsScreen } from './components/CompletedCollectionsScreen';
import { IzDetailScreen } from './components/IzDetailScreen';
import { PhotoViewerModal } from './components/PhotoViewerModal';
import { BottomNav } from './components/BottomNav';
import { NewIzModal, type IzFormSubmitPayload } from './components/NewIzModal';
import {
  CollectionFormModal,
  type CollectionFormSubmitPayload,
} from './components/CollectionFormModal';
import { DeleteCollectionSheet } from './components/DeleteCollectionSheet';
import { MoveIzSheet } from './components/MoveIzSheet';
import { DeleteIzSheet } from './components/DeleteIzSheet';
import { ShareIzModal } from './components/ShareIzModal';
import { LinkExistingIzSheet } from './components/LinkExistingIzSheet';
import { CompletionCelebrationModal } from './components/CompletionCelebrationModal';
import { MyDataScreen } from './components/MyDataScreen';
import { AboutAppScreen } from './components/AboutAppScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { EditProfileModal } from './components/EditProfileModal';
import { isRestoreLocked } from './backup/backupEngine';
import { subscribeToCrossTabEvents } from './backup/crossTabLock';
import { izDb } from './db/izDatabase';
import {
  applySafePwaUpdate,
  getPwaState,
  subscribePwaState,
  type PwaRuntimeState,
} from './pwa/swManager';

interface CollectionModalState {
  open: boolean;
  mode: 'create' | 'edit';
  target: CollectionView | null;
  openCoverPicker: boolean;
}

interface IzModalState {
  open: boolean;
  mode: 'create' | 'edit';
  target: IzItemView | null;
  targetObjective: CollectionTargetView | null;
}

export const App: React.FC = () => {
  const [collections, setCollections] = useState<CollectionView[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    displayName: '',
    bio: '',
    avatarMediaId: null,
    avatarUrl: null,
    onboardingCompleted: true,
    createdAt: 0,
    updatedAt: 0,
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [sortOption, setSortOption] = useState<CollectionSortOption>('newest');
  const [activeCarouselIndex, setActiveCarouselIndex] = useState<number>(0);

  // Sub-views
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [isDiscoverOpen, setIsDiscoverOpen] = useState<boolean>(false);
  const [previewTemplate, setPreviewTemplate] = useState<CollectionTemplate | null>(null);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);
  const [isCompletedOpen, setIsCompletedOpen] = useState<boolean>(false);
  const [isMyDataOpen, setIsMyDataOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [selectedIzId, setSelectedIzId] = useState<string | null>(null);
  const [pwaState, setPwaState] = useState<PwaRuntimeState>(() => getPwaState());
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);

  // Modals & Sheets
  const [izModal, setIzModal] = useState<IzModalState>({
    open: false,
    mode: 'create',
    target: null,
    targetObjective: null,
  });
  const [collectionModal, setCollectionModal] = useState<CollectionModalState>({
    open: false,
    mode: 'create',
    target: null,
    openCoverPicker: false,
  });
  const [collectionToDelete, setCollectionToDelete] = useState<CollectionView | null>(null);
  const [izToMove, setIzToMove] = useState<IzItemView | null>(null);
  const [izToDelete, setIzToDelete] = useState<IzItemView | null>(null);
  const [izToShare, setIzToShare] = useState<IzItemView | null>(null);
  const [linkTargetState, setLinkTargetState] = useState<{
    target: CollectionTargetView;
    collection: CollectionView;
  } | null>(null);
  const [celebratingCollection, setCelebratingCollection] =
    useState<CollectionView | null>(null);
  const [viewerState, setViewerState] = useState<{ open: boolean; index: number }>({
    open: false,
    index: 0,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const checkAndTriggerCelebration = useCallback(
    async (updatedList: CollectionView[], focusCollectionId?: string | null) => {
      if (!focusCollectionId) return;
      const targetCol = updatedList.find((c) => c.id === focusCollectionId);
      if (targetCol && targetCol.isCompleted && !targetCol.celebratedAt) {
        await markCollectionCelebrated(targetCol.id);
        setCelebratingCollection(targetCol);
      }
    },
    []
  );

  const reloadCollections = useCallback(
    async (sort: CollectionSortOption = sortOption): Promise<CollectionView[]> => {
      const list = await listCollectionsWithItems(sort);
      setCollections(list);
      setActiveCarouselIndex((prev) => {
        if (list.length === 0) return 0;
        return Math.min(prev, list.length - 1);
      });
      return list;
    },
    [sortOption]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await ensureInitialSeed();
        const [list, profile] = await Promise.all([
          listCollectionsWithItems('newest'),
          getUserProfile(),
        ]);
        if (!active) return;
        setCollections(list);
        setUserProfile(profile);
        setStorageError(null);
      } catch (err) {
        if (!active) return;
        setStorageError(
          err instanceof Error
            ? err.message
            : 'Yerel verilere erişilirken bir sorun oluştu.'
        );
      } finally {
        if (active) setIsLoaded(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Phase 06: PWA runtime state, cross-tab restore sync & IndexedDB versionchange safety
  useEffect(() => {
    const unsubPwa = subscribePwaState((next) => {
      setPwaState(next);
    });

    const unsubCrossTab = subscribeToCrossTabEvents((ev) => {
      if (ev.type === 'restore-finished') {
        setSelectedCollectionId(null);
        setSelectedIzId(null);
        void reloadCollections(sortOption);
        void getUserProfile().then(setUserProfile);
        showToast('Veriler başka bir sekmeden güncellendi');
      } else if (ev.type === 'sw-update-activating') {
        const hasBlockingForm = izModal.open || collectionModal.open || isMyDataOpen;
        if (!hasBlockingForm && !isRestoreLocked()) {
          window.location.reload();
        }
      }
    });

    const handleVersionChange = () => {
      izDb.close();
      showToast('Uygulama yeni sürümle güncellendi. Sayfayı yenileyin.');
    };
    izDb.on('versionchange', handleVersionChange);

    return () => {
      unsubPwa();
      unsubCrossTab();
      izDb.on('versionchange').unsubscribe(handleVersionChange);
    };
  }, [collectionModal.open, isMyDataOpen, izModal.open, reloadCollections, showToast, sortOption]);

  const favoriteItems = useMemo<IzItemView[]>(() => {
    return collections
      .flatMap((c) => c.items)
      .filter((item) => item.isFavorite)
      .sort((a, b) => (b.favoriteAt ?? b.updatedAt) - (a.favoriteAt ?? a.updatedAt));
  }, [collections]);

  const completedCollections = useMemo<CollectionView[]>(() => {
    return collections
      .filter((c) => c.isCompleted)
      .sort((a, b) => (b.completedAt ?? b.updatedAt) - (a.completedAt ?? a.updatedAt));
  }, [collections]);

  const totalItemsCount = useMemo(
    () => collections.reduce((acc, col) => acc + col.itemCount, 0),
    [collections]
  );

  const activeIzContext = useMemo(() => {
    if (!selectedIzId) return null;
    for (const col of collections) {
      const found = col.items.find((i) => i.id === selectedIzId);
      if (found) return { item: found, collection: col };
    }
    return null;
  }, [collections, selectedIzId]);

  const selectedCollection = selectedCollectionId
    ? collections.find((c) => c.id === selectedCollectionId) ?? null
    : null;

  const shareCollection = useMemo(() => {
    if (!izToShare) return null;
    return collections.find((c) => c.id === izToShare.collectionId) ?? null;
  }, [collections, izToShare]);

  const existingForPreviewTemplate = useMemo(() => {
    if (!previewTemplate) return null;
    return (
      collections.find((c) => c.templateId === previewTemplate.templateId) ?? null
    );
  }, [collections, previewTemplate]);

  const handleChangeSort = (nextSort: CollectionSortOption) => {
    setSortOption(nextSort);
    setCollections((prev) => sortCollections(prev, nextSort));
  };

  const handleOpenCollection = (collectionId: string) => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setSelectedIzId(null);
    setIsFavoritesOpen(false);
    setIsCompletedOpen(false);
    setIsMyDataOpen(false);
    setIsAboutOpen(false);
    setIsDiscoverOpen(false);
    setPreviewTemplate(null);
    setSelectedCollectionId(collectionId);
  };

  const handleOpenIz = (item: IzItemView) => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    setSelectedIzId(item.id);
  };

  const handleSelectTab = (tab: TabId) => {
    setSelectedIzId(null);
    setSelectedCollectionId(null);
    setIsFavoritesOpen(false);
    setIsCompletedOpen(false);
    setIsMyDataOpen(false);
    setIsAboutOpen(false);
    setIsDiscoverOpen(false);
    setPreviewTemplate(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // iOS Standalone PWA: left-edge swipe-back gesture across all sub-screens
  const hasBlockingOverlay =
    viewerState.open ||
    izModal.open ||
    collectionModal.open ||
    isEditProfileOpen ||
    Boolean(izToShare) ||
    Boolean(collectionToDelete) ||
    Boolean(izToDelete) ||
    Boolean(izToMove) ||
    Boolean(linkTargetState) ||
    Boolean(celebratingCollection);

  const canGoBackOneLevel =
    Boolean(selectedIzId) ||
    Boolean(previewTemplate) ||
    isDiscoverOpen ||
    isFavoritesOpen ||
    isCompletedOpen ||
    isMyDataOpen ||
    isAboutOpen ||
    Boolean(selectedCollectionId);

  const handleGoBackOneLevel = useCallback(() => {
    if (selectedIzId) {
      setSelectedIzId(null);
    } else if (previewTemplate) {
      setPreviewTemplate(null);
    } else if (isDiscoverOpen) {
      setIsDiscoverOpen(false);
    } else if (isFavoritesOpen) {
      setIsFavoritesOpen(false);
    } else if (isCompletedOpen) {
      setIsCompletedOpen(false);
    } else if (isMyDataOpen) {
      setIsMyDataOpen(false);
    } else if (isAboutOpen) {
      setIsAboutOpen(false);
    } else if (selectedCollectionId) {
      setSelectedCollectionId(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [
    isAboutOpen,
    isCompletedOpen,
    isDiscoverOpen,
    isFavoritesOpen,
    isMyDataOpen,
    previewTemplate,
    selectedCollectionId,
    selectedIzId,
  ]);

  useEffect(() => {
    if (!canGoBackOneLevel || hasBlockingOverlay) return;
    let startX: number | null = null;
    let startY: number | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      if (t.clientX <= 28) {
        startX = t.clientX;
        startY = t.clientY;
      } else {
        startX = null;
        startY = null;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (startX === null || startY === null || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      startX = null;
      startY = null;
      if (dx >= 68 && dy < 55) {
        handleGoBackOneLevel();
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [canGoBackOneLevel, hasBlockingOverlay, handleGoBackOneLevel]);

  // Android System Back Button & Gesture Navigation (History API sync)
  const navDepth =
    (selectedCollectionId ||
    isDiscoverOpen ||
    isFavoritesOpen ||
    isCompletedOpen ||
    isMyDataOpen ||
    isAboutOpen
      ? 1
      : 0) +
    (selectedIzId || previewTemplate ? 1 : 0) +
    (izModal.open ||
    collectionModal.open ||
    isEditProfileOpen ||
    izToShare ||
    collectionToDelete ||
    izToDelete ||
    izToMove ||
    linkTargetState ||
    celebratingCollection
      ? 1
      : 0) +
    (viewerState.open ? 1 : 0);

  const prevNavDepthRef = useRef<number>(0);
  const suppressPopCountRef = useRef<number>(0);
  const formBackArmedAtRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.history?.pushState) return;
    const prev = prevNavDepthRef.current;
    if (navDepth > prev) {
      for (let d = prev + 1; d <= navDepth; d++) {
        window.history.pushState({ izNav: true, depth: d }, '');
      }
    } else if (navDepth < prev) {
      const delta = prev - navDepth;
      if (window.history.state?.izNav) {
        suppressPopCountRef.current += 1;
        window.history.go(-delta);
      }
    }
    prevNavDepthRef.current = navDepth;
    if (!izModal.open && !collectionModal.open && !isEditProfileOpen) {
      formBackArmedAtRef.current = 0;
    }
  }, [collectionModal.open, isEditProfileOpen, izModal.open, navDepth]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      if (suppressPopCountRef.current > 0) {
        suppressPopCountRef.current -= 1;
        return;
      }

      // Close topmost overlay first
      if (viewerState.open) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setViewerState((prev) => ({ ...prev, open: false }));
        return;
      }
      if (izToShare) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setIzToShare(null);
        return;
      }
      if (collectionToDelete) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setCollectionToDelete(null);
        return;
      }
      if (izToDelete) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setIzToDelete(null);
        return;
      }
      if (izToMove) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setIzToMove(null);
        return;
      }
      if (linkTargetState) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setLinkTargetState(null);
        return;
      }
      if (celebratingCollection) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        setCelebratingCollection(null);
        return;
      }

      // Guard form modals against accidental single back-press data loss
      if (izModal.open || collectionModal.open || isEditProfileOpen) {
        const now = Date.now();
        if (now - formBackArmedAtRef.current > 3000) {
          formBackArmedAtRef.current = now;
          window.history.pushState({ izNav: true, depth: navDepth }, '');
          showToast('Formu kapatmak için tekrar geri basın');
          return;
        }
        formBackArmedAtRef.current = 0;
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        if (izModal.open) {
          setIzModal((prev) => ({ ...prev, open: false, targetObjective: null }));
        } else if (collectionModal.open) {
          setCollectionModal((prev) => ({ ...prev, open: false, openCoverPicker: false }));
        } else if (isEditProfileOpen) {
          setIsEditProfileOpen(false);
        }
        return;
      }

      if (canGoBackOneLevel) {
        prevNavDepthRef.current = Math.max(0, navDepth - 1);
        handleGoBackOneLevel();
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [
    canGoBackOneLevel,
    celebratingCollection,
    collectionModal.open,
    collectionToDelete,
    handleGoBackOneLevel,
    isEditProfileOpen,
    izModal.open,
    izToDelete,
    izToMove,
    izToShare,
    linkTargetState,
    navDepth,
    showToast,
    viewerState.open,
  ]);

  const handleApplyPwaUpdate = useCallback(() => {
    const hasBlockingWork =
      izModal.open || collectionModal.open || isMyDataOpen || isRestoreLocked();
    const res = applySafePwaUpdate(hasBlockingWork);
    if (!res.started && res.reason) {
      showToast(res.reason);
    }
  }, [collectionModal.open, isMyDataOpen, izModal.open, showToast]);

  const openCreateCollection = () => {
    setCollectionModal({
      open: true,
      mode: 'create',
      target: null,
      openCoverPicker: false,
    });
  };

  const openEditCollection = (target: CollectionView, openCoverPicker = false) => {
    setCollectionModal({
      open: true,
      mode: 'edit',
      target,
      openCoverPicker,
    });
  };

  const handleStartTemplate = async (
    templateId: string,
    options?: { year?: number; forceDuplicate?: boolean }
  ) => {
    if (isRestoreLocked()) {
      showToast('Geri yükleme sürerken değişiklik yapılamaz.');
      return;
    }
    try {
      const created = await startCollectionFromTemplate(templateId, options);
      const updatedList = await reloadCollections(sortOption);
      const newIndex = updatedList.findIndex((c) => c.id === created.id);
      if (newIndex >= 0) setActiveCarouselIndex(newIndex);
      setPreviewTemplate(null);
      setIsDiscoverOpen(false);
      setSelectedCollectionId(created.id);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      showToast('Koleksiyon başlatıldı');
    } catch (err) {
      setStorageError(
        err instanceof Error ? err.message : 'Koleksiyon başlatılırken bir sorun oluştu.'
      );
    }
  };

  const handleCollectionFormSubmit = async (payload: CollectionFormSubmitPayload) => {
    if (isRestoreLocked()) {
      throw new Error('Geri yükleme sürerken değişiklik yapılamaz.');
    }
    if (collectionModal.mode === 'create') {
      const created = await createCollection({
        title: payload.title,
        category: payload.category,
        collectionType: payload.collectionType,
        coverPresetId: payload.coverMode === 'preset' ? payload.coverPresetId : null,
        coverFile: payload.coverMode === 'file' ? payload.coverFile : null,
        goalCount: payload.goalCount,
        targets: payload.targets,
      });

      const updatedList = await reloadCollections(sortOption);
      const newIndex = updatedList.findIndex((c) => c.id === created.id);
      if (newIndex >= 0) {
        setActiveCarouselIndex(newIndex);
      }
      showToast('Koleksiyon oluşturuldu');
    } else if (collectionModal.target) {
      await updateCollection(collectionModal.target.id, {
        title: payload.title,
        category: payload.category,
        collectionType: payload.collectionType,
        coverMode: payload.coverMode,
        coverPresetId: payload.coverPresetId,
        coverFile: payload.coverFile,
        goalCount: payload.goalCount,
        targets: payload.targets,
      });

      const updatedList = await reloadCollections(sortOption);
      await checkAndTriggerCelebration(updatedList, collectionModal.target.id);
      showToast('Koleksiyon güncellendi');
    }
  };

  const handleConfirmDeleteCollection = async (collectionId: string) => {
    if (isRestoreLocked()) {
      showToast('Geri yükleme sürerken değişiklik yapılamaz.');
      return;
    }
    await deleteCollectionAtomic(collectionId);
    setCollectionToDelete(null);
    if (selectedCollectionId === collectionId) {
      setSelectedCollectionId(null);
    }
    const updatedList = await reloadCollections(sortOption);
    setActiveCarouselIndex((prev) =>
      updatedList.length === 0 ? 0 : Math.min(prev, updatedList.length - 1)
    );
    showToast('Koleksiyon silindi');
  };

  const handleIzFormSave = async (payload: IzFormSubmitPayload) => {
    if (isRestoreLocked()) {
      throw new Error('Geri yükleme sürerken değişiklik yapılamaz.');
    }
    if (izModal.mode === 'create') {
      const targetId =
        selectedCollectionId ?? collections[activeCarouselIndex]?.id ?? collections[0]?.id;
      if (!targetId) {
        throw new Error('İz eklemek için önce bir koleksiyon oluşturun.');
      }

      const photoFiles = payload.photos
        .filter((p): p is { kind: 'new'; file: File } => p.kind === 'new')
        .map((p) => p.file);

      await createIz({
        collectionId: targetId,
        targetId: izModal.targetObjective?.id ?? null,
        title: payload.title,
        date: payload.date,
        formattedDate: payload.formattedDate,
        photoFiles,
        story: payload.story,
        locationLabel: payload.locationLabel,
      });

      const updatedList = await reloadCollections(sortOption);
      await checkAndTriggerCelebration(updatedList, targetId);
      showToast(izModal.targetObjective ? 'Hedef tamamlandı' : 'Yeni iz eklendi');
    } else if (izModal.target) {
      await updateIz(izModal.target.id, {
        title: payload.title,
        date: payload.date,
        formattedDate: payload.formattedDate,
        story: payload.story,
        locationLabel: payload.locationLabel,
        photos: payload.photos,
      });

      await reloadCollections(sortOption);
      showToast('İz güncellendi');
    }
  };

  const handleLinkExistingIz = async (item: IzItemView) => {
    if (!linkTargetState) return;
    const { target, collection } = linkTargetState;
    await linkExistingIzToTarget(item.id, collection.id, target.id);
    setLinkTargetState(null);
    const updatedList = await reloadCollections(sortOption);
    await checkAndTriggerCelebration(updatedList, collection.id);
    showToast('Hedefe bağlandı');
  };

  const handleToggleFavorite = async (itemId: string) => {
    try {
      const isNowFavorite = await toggleIzFavorite(itemId);
      await reloadCollections(sortOption);
      showToast(isNowFavorite ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı');
    } catch (err) {
      setStorageError(
        err instanceof Error ? err.message : 'Favori durumu güncellenemedi.'
      );
    }
  };

  const handleMoveIz = async (targetCollectionId: string) => {
    if (!izToMove) return;
    await moveIzToCollection(izToMove.id, targetCollectionId);
    setIzToMove(null);
    if (selectedCollectionId && selectedCollectionId !== targetCollectionId) {
      setSelectedCollectionId(targetCollectionId);
    }
    const updatedList = await reloadCollections(sortOption);
    await checkAndTriggerCelebration(updatedList, targetCollectionId);
    showToast('İz taşındı');
  };

  const handleConfirmDeleteIz = async (itemId: string) => {
    await deleteIzAtomic(itemId);
    setIzToDelete(null);
    if (selectedIzId === itemId) {
      setSelectedIzId(null);
    }
    await reloadCollections(sortOption);
    showToast('İz silindi');
  };

  const handleSaveProfile = async (input: SaveProfileInput) => {
    if (isRestoreLocked()) {
      throw new Error('Geri yükleme sürerken profil güncellenemez.');
    }
    const updated = await saveUserProfile(input);
    setUserProfile(updated);
    showToast('Profil güncellendi');
  };

  if (!isLoaded) {
    return (
      <div className="min-h-[100dvh] w-full bg-[#F7F5F4]" aria-busy="true" aria-label="Yükleniyor" />
    );
  }

  if (!userProfile.onboardingCompleted) {
    return (
      <WelcomeScreen
        onComplete={async ({ displayName, avatarFile }) => {
          const updated = await saveUserProfile({
            displayName,
            bio: '',
            avatarAction: avatarFile ? 'replace' : 'keep',
            avatarFile,
            onboardingCompleted: true,
          });
          setUserProfile(updated);
        }}
        onSkip={async () => {
          const updated = await saveUserProfile({
            displayName: '',
            bio: '',
            avatarAction: 'keep',
            onboardingCompleted: true,
          });
          setUserProfile(updated);
        }}
      />
    );
  }

  const showBottomNav =
    !activeIzContext &&
    !selectedCollection &&
    !isFavoritesOpen &&
    !isCompletedOpen &&
    !isMyDataOpen &&
    !isAboutOpen &&
    !isDiscoverOpen &&
    !previewTemplate;

  const showSafeUpdateBanner =
    pwaState.updateAvailable &&
    !updateBannerDismissed &&
    !izModal.open &&
    !collectionModal.open &&
    !isMyDataOpen &&
    !isRestoreLocked();

  return (
    <div className="relative min-h-[100dvh] w-full text-[#18181A]">
      {storageError && (
        <div
          role="alert"
          className="fixed top-[max(14px,env(safe-area-inset-top))] inset-x-4 z-50 max-w-[440px] mx-auto px-4 py-3 rounded-[16px] bg-white/95 border border-[#C63D3D]/25 shadow-[0_10px_28px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3"
        >
          <p className="text-[13.5px] text-[#9E2E2E] leading-[1.35]">{storageError}</p>
          <button
            type="button"
            onClick={() => setStorageError(null)}
            className="text-[13px] font-medium text-[#5A5859] shrink-0 cursor-pointer"
          >
            Kapat
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {activeIzContext ? (
          <IzDetailScreen
            key={`iz-detail-${activeIzContext.item.id}`}
            item={activeIzContext.item}
            collection={activeIzContext.collection}
            onBack={() => setSelectedIzId(null)}
            onToggleFavorite={() => handleToggleFavorite(activeIzContext.item.id)}
            onOpenViewer={(photoIndex) =>
              setViewerState({ open: true, index: photoIndex })
            }
            onEdit={() =>
              setIzModal({
                open: true,
                mode: 'edit',
                target: activeIzContext.item,
                targetObjective: null,
              })
            }
            onMove={() => setIzToMove(activeIzContext.item)}
            onShare={() => setIzToShare(activeIzContext.item)}
            onRequestDelete={() => setIzToDelete(activeIzContext.item)}
          />
        ) : previewTemplate ? (
          <TemplatePreviewScreen
            key={`template-${previewTemplate.templateId}`}
            template={previewTemplate}
            existingCollection={existingForPreviewTemplate}
            onBack={() => setPreviewTemplate(null)}
            onStartTemplate={handleStartTemplate}
            onOpenExisting={handleOpenCollection}
          />
        ) : isDiscoverOpen ? (
          <DiscoverScreen
            key="discover-screen"
            onBack={() => setIsDiscoverOpen(false)}
            onSelectTemplate={(tpl) => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setPreviewTemplate(tpl);
            }}
          />
        ) : isFavoritesOpen ? (
          <FavoritesScreen
            key="favorites-screen"
            favorites={favoriteItems}
            onBack={() => setIsFavoritesOpen(false)}
            onOpenIz={handleOpenIz}
          />
        ) : isCompletedOpen ? (
          <CompletedCollectionsScreen
            key="completed-screen"
            collections={completedCollections}
            onBack={() => setIsCompletedOpen(false)}
            onOpenCollection={handleOpenCollection}
          />
        ) : isMyDataOpen ? (
          <MyDataScreen
            key="my-data-screen"
            onBack={() => setIsMyDataOpen(false)}
            onDataMutated={async () => {
              setSelectedCollectionId(null);
              setSelectedIzId(null);
              const [, nextProfile] = await Promise.all([
                reloadCollections(sortOption),
                getUserProfile(),
              ]);
              setUserProfile(nextProfile);
            }}
            onFeedback={showToast}
          />
        ) : isAboutOpen ? (
          <AboutAppScreen
            key="about-app-screen"
            pwa={pwaState}
            onBack={() => setIsAboutOpen(false)}
            onApplyUpdate={handleApplyPwaUpdate}
            onFeedback={showToast}
          />
        ) : selectedCollection ? (
          <CollectionDetailScreen
            key={`detail-${selectedCollection.id}`}
            collection={selectedCollection}
            hasOtherItemsToLink={totalItemsCount > 0}
            onBack={() => setSelectedCollectionId(null)}
            onOpenIz={handleOpenIz}
            onOpenNewIz={(targetObjective) =>
              setIzModal({
                open: true,
                mode: 'create',
                target: null,
                targetObjective: targetObjective ?? null,
              })
            }
            onRequestLinkExisting={(target) =>
              setLinkTargetState({ target, collection: selectedCollection })
            }
            onEditCollection={() => openEditCollection(selectedCollection, false)}
            onChangeCover={() => openEditCollection(selectedCollection, true)}
            onRequestDelete={() => setCollectionToDelete(selectedCollection)}
          />
        ) : activeTab === 'home' ? (
          <HomeScreen
            key="tab-home"
            collections={collections}
            activeIndex={activeCarouselIndex}
            onChangeIndex={setActiveCarouselIndex}
            onOpenCollection={handleOpenCollection}
            onOpenNewCollection={openCreateCollection}
            onOpenDiscover={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsDiscoverOpen(true);
            }}
          />
        ) : activeTab === 'collections' ? (
          <CollectionsScreen
            key="tab-collections"
            collections={collections}
            sortOption={sortOption}
            onChangeSort={handleChangeSort}
            onOpenCollection={handleOpenCollection}
            onOpenNewCollection={openCreateCollection}
            onOpenDiscover={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsDiscoverOpen(true);
            }}
          />
        ) : (
          <ProfileScreen
            key="tab-profile"
            user={userProfile}
            collections={collections}
            favoriteCount={favoriteItems.length}
            completedCount={completedCollections.length}
            onOpenCollection={handleOpenCollection}
            onOpenFavorites={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsFavoritesOpen(true);
            }}
            onOpenCompleted={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsCompletedOpen(true);
            }}
            onOpenMyData={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsMyDataOpen(true);
            }}
            onOpenAbout={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              setIsAboutOpen(true);
            }}
            onEditProfile={() => setIsEditProfileOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Floating Pill Navigation shown ONLY on the 3 primary tabs */}
      {showBottomNav && (
        <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />
      )}

      {/* Create / Edit Collection Modal */}
      <CollectionFormModal
        isOpen={collectionModal.open}
        mode={collectionModal.mode}
        initialCollection={collectionModal.target}
        initialOpenCoverPicker={collectionModal.openCoverPicker}
        onClose={() =>
          setCollectionModal((prev) => ({ ...prev, open: false, openCoverPicker: false }))
        }
        onSubmit={handleCollectionFormSubmit}
      />

      {/* Safe Delete Collection Sheet */}
      <DeleteCollectionSheet
        collection={collectionToDelete}
        onCancel={() => setCollectionToDelete(null)}
        onConfirmDelete={handleConfirmDeleteCollection}
      />

      {/* Create / Edit İz Modal */}
      <NewIzModal
        isOpen={izModal.open}
        mode={izModal.mode}
        initialItem={izModal.target}
        prefillTitle={izModal.targetObjective?.title ?? ''}
        targetBadgeLabel={izModal.targetObjective?.title ?? ''}
        onClose={() =>
          setIzModal((prev) => ({ ...prev, open: false, targetObjective: null }))
        }
        onSave={handleIzFormSave}
      />

      {/* Link Existing İz to Target Sheet */}
      <LinkExistingIzSheet
        target={linkTargetState?.target ?? null}
        targetCollection={linkTargetState?.collection ?? null}
        allCollections={collections}
        onClose={() => setLinkTargetState(null)}
        onLink={handleLinkExistingIz}
      />

      {/* Move İz Between Collections Sheet */}
      <MoveIzSheet
        item={izToMove}
        collections={collections}
        onClose={() => setIzToMove(null)}
        onMove={handleMoveIz}
      />

      {/* Safe Delete İz Sheet */}
      <DeleteIzSheet
        item={izToDelete}
        onCancel={() => setIzToDelete(null)}
        onConfirmDelete={handleConfirmDeleteIz}
      />

      {/* Share Card Preview & PNG Export Modal */}
      <ShareIzModal
        isOpen={Boolean(izToShare)}
        item={izToShare}
        collection={shareCollection}
        onClose={() => setIzToShare(null)}
        onFeedback={showToast}
      />

      {/* Full-Screen Photo Viewer */}
      <PhotoViewerModal
        isOpen={viewerState.open && Boolean(activeIzContext)}
        photos={activeIzContext?.item.photos ?? []}
        initialIndex={viewerState.index}
        onClose={() => setViewerState((prev) => ({ ...prev, open: false }))}
      />

      {/* Understated Collection Completion Celebration */}
      <CompletionCelebrationModal
        collection={celebratingCollection}
        onDismiss={() => setCelebratingCollection(null)}
        onFeedback={showToast}
      />

      {/* Edit Personal Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        profile={userProfile}
        onClose={() => setIsEditProfileOpen(false)}
        onSave={handleSaveProfile}
      />

      {/* Safe Production Update Notification Pill (never interrupts active forms/backups/restores) */}
      <AnimatePresence>
        {showSafeUpdateBanner && (
          <motion.div
            role="status"
            aria-live="polite"
            data-testid="pwa-update-banner"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 z-[82] flex justify-center"
            style={{
              bottom: showBottomNav
                ? 'max(94px, calc(86px + env(safe-area-inset-bottom, 0px)))'
                : 'max(28px, calc(20px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            <div className="w-full max-w-[390px] px-4 py-2.5 rounded-full bg-white/95 border border-black/[0.06] shadow-[0_12px_30px_rgba(24,20,20,0.12)] backdrop-blur-xl flex items-center justify-between gap-3">
              <span className="text-[13.5px] font-medium text-[#18181A] pl-1">
                İz&apos;in yeni sürümü hazır.
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleApplyPwaUpdate}
                  disabled={pwaState.updating}
                  className="px-3.5 h-[32px] rounded-full bg-[#1C1C1E] text-white text-[13px] font-medium cursor-pointer active:scale-95 transition-transform disabled:opacity-50"
                >
                  {pwaState.updating ? 'Güncelleniyor...' : 'Güncelle'}
                </button>
                <button
                  type="button"
                  aria-label="Güncelleme bildirimini kapat"
                  onClick={() => setUpdateBannerDismissed(true)}
                  className="w-[30px] h-[30px] rounded-full text-[#787576] hover:bg-black/[0.05] flex items-center justify-center text-[15px] cursor-pointer"
                >
                  ×
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal, concise feedback pill */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 z-[85] flex justify-center pointer-events-none"
            style={{
              bottom: showBottomNav
                ? 'max(94px, calc(86px + env(safe-area-inset-bottom, 0px)))'
                : 'max(34px, calc(24px + env(safe-area-inset-bottom, 0px)))',
            }}
          >
            <div className="px-4 py-2 rounded-full bg-[#1C1C1E]/92 text-white text-[13.5px] font-medium shadow-[0_8px_22px_rgba(0,0,0,0.16)] backdrop-blur-md">
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
