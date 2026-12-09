import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  APP_VERSION,
  checkForPwaUpdate,
  triggerPwaInstall,
  type PwaRuntimeState,
} from '../pwa/swManager';
import { ChevronLeftIcon, CheckCircleIcon, DownloadIcon, ShieldIcon } from './Icons';

interface AboutAppScreenProps {
  pwa: PwaRuntimeState;
  onBack: () => void;
  onApplyUpdate: () => void;
  onFeedback: (msg: string) => void;
}

export const AboutAppScreen: React.FC<AboutAppScreenProps> = ({
  pwa,
  onBack,
  onApplyUpdate,
  onFeedback,
}) => {
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(!pwa.isStandalone);
  const [guidePlatform, setGuidePlatform] = useState<'android' | 'ios'>(
    pwa.isAndroidDevice ? 'android' : 'ios'
  );

  const handleInstallApp = async () => {
    const res = await triggerPwaInstall();
    if (res === 'accepted') {
      onFeedback('İz cihazına kuruluyor.');
    } else if (res === 'unavailable') {
      onFeedback('Kurulum için aşağıdaki tarayıcı adımlarını izleyebilirsin.');
    }
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const result = await checkForPwaUpdate();
      if (result === 'update-found') {
        onFeedback("İz'in yeni sürümü hazır.");
      } else if (result === 'up-to-date') {
        onFeedback('Uygulama güncel.');
      } else {
        onFeedback('Güncelleme kontrolü yalnızca üretim sürümünde çalışır.');
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  const offlineStatusLabel = !pwa.isProduction
    ? 'Üretim sürümünde aktif'
    : pwa.offlineReady
      ? 'Hazır'
      : 'İlk önbellekleme bekleniyor';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="min-h-[100dvh] w-full pb-16"
      style={{
        paddingBottom: 'max(40px, calc(24px + env(safe-area-inset-bottom, 0px)))',
      }}
    >
      {/* Sticky Header for iOS Standalone */}
      <div
        className="sticky top-0 z-30 w-full bg-[#F7F5F4]/88 backdrop-blur-md"
        style={{
          paddingTop: 'max(14px, calc(10px + env(safe-area-inset-top, 0px)))',
        }}
      >
        <div className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[22px] md:px-10 pb-3">
          <header className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Geri dön"
              onClick={onBack}
              className="-ml-[10px] w-[42px] h-[42px] rounded-full flex items-center justify-center text-[#18181A] cursor-pointer active:scale-90 transition-transform"
            >
              <ChevronLeftIcon size={22} />
            </button>
            <h1 className="text-[28px] md:text-[32px] font-bold leading-[1.12] tracking-[-0.026em] text-[#18181A]">
              İz Hakkında
            </h1>
          </header>
        </div>
      </div>

      <div className="w-full max-w-[460px] md:max-w-[680px] mx-auto px-[22px] md:px-10">

        {/* Brand Identity Card */}
        <section className="mt-6 rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] flex items-center gap-4">
          <img
            src="/icons/apple-touch-icon.png"
            alt="İz uygulama ikonu"
            className="w-[56px] h-[56px] rounded-[16px] shadow-[0_6px_16px_rgba(24,20,20,0.08)] shrink-0"
          />
          <div>
            <h2 className="text-[19px] font-bold tracking-[-0.02em] text-[#18181A]">
              İz
            </h2>
            <p className="text-[14px] text-[#666465]">Hayatının koleksiyonları</p>
            <p className="mt-0.5 text-[13px] text-[#888586]">Sürüm {APP_VERSION}</p>
          </div>
        </section>

        {/* Status & Updates */}
        <section aria-label="Uygulama durumu" className="mt-6">
          <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
            Durum
          </h2>
          <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white overflow-hidden shadow-[0_6px_18px_rgba(24,20,20,0.04)] divide-y divide-black/[0.05]">
            <div className="px-5 py-3.5 flex items-center justify-between text-[14.5px]">
              <span className="text-[#6E6C6D]">Çevrimdışı kullanım</span>
              <span className="font-medium text-[#18181A] inline-flex items-center gap-1.5">
                {pwa.offlineReady && <CheckCircleIcon size={15} className="text-[#3E7B52]" />}
                {offlineStatusLabel}
              </span>
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between text-[14.5px]">
              <span className="text-[#6E6C6D]">Güncelleme durumu</span>
              {pwa.updateAvailable ? (
                <button
                  type="button"
                  onClick={onApplyUpdate}
                  disabled={pwa.updating}
                  className="px-3.5 h-[32px] rounded-full bg-[#1C1C1E] text-white text-[13px] font-medium cursor-pointer disabled:opacity-50"
                >
                  {pwa.updating ? 'Güncelleniyor...' : 'Güncelle'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheckUpdate}
                  disabled={checkingUpdate}
                  className="text-[14px] font-medium text-[#18181A] underline underline-offset-2 cursor-pointer disabled:opacity-50"
                >
                  {checkingUpdate ? 'Kontrol ediliyor...' : 'Güncel · Kontrol Et'}
                </button>
              )}
            </div>

            {pwa.isStandalone && (
              <div className="px-5 py-3.5 flex items-center justify-between text-[14.5px]">
                <span className="text-[#6E6C6D]">Kurulum</span>
                <span className="font-medium text-[#18181A]">Ana ekrana kurulu</span>
              </div>
            )}
          </div>
        </section>

        {/* Platform-Appropriate Installation Section (hidden when already standalone) */}
        {!pwa.isStandalone && (
          <section aria-label="Cihaza kurulum" className="mt-6">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
                Cihaza Kurulum
              </h2>
              <button
                type="button"
                onClick={() => setShowInstallGuide((prev) => !prev)}
                className="text-[13px] font-medium text-[#5B595A] cursor-pointer"
              >
                {showInstallGuide ? 'Gizle' : 'Göster'}
              </button>
            </div>

            {/* Real Chromium / Android beforeinstallprompt CTA */}
            {pwa.canInstallPrompt && (
              <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] flex flex-col gap-3">
                <p className="text-[14px] leading-[1.5] text-[#454344]">
                  İz&apos;i doğrudan ana ekranına uygulama olarak kurabilir, tam ekran ve çevrimdışı kullanabilirsin.
                </p>
                <button
                  type="button"
                  data-testid="pwa-install-btn"
                  disabled={pwa.installing}
                  onClick={handleInstallApp}
                  className="w-full h-[46px] rounded-full bg-[#1C1C1E] text-white text-[14.5px] font-medium inline-flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(24,24,26,0.16)] cursor-pointer active:scale-[0.98] transition-transform disabled:opacity-55"
                >
                  <DownloadIcon size={17} />
                  <span>{pwa.installing ? 'Kurulum açılıyor...' : "İz'i Cihazına Kur"}</span>
                </button>
              </div>
            )}

            {showInstallGuide && (
              <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] space-y-3.5 text-[14px] leading-[1.5] text-[#454344]">
                {/* Platform Switcher */}
                <div
                  role="tablist"
                  aria-label="Kurulum rehberi platformu"
                  className="inline-flex p-[3px] rounded-full bg-[#EFECEB]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={guidePlatform === 'android'}
                    onClick={() => setGuidePlatform('android')}
                    className={`h-[30px] px-3.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      guidePlatform === 'android'
                        ? 'bg-white text-[#18181A] shadow-[0_2px_6px_rgba(0,0,0,0.07)]'
                        : 'text-[#666465]'
                    }`}
                  >
                    Android
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={guidePlatform === 'ios'}
                    onClick={() => setGuidePlatform('ios')}
                    className={`h-[30px] px-3.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                      guidePlatform === 'ios'
                        ? 'bg-white text-[#18181A] shadow-[0_2px_6px_rgba(0,0,0,0.07)]'
                        : 'text-[#666465]'
                    }`}
                  >
                    iPhone &amp; iPad
                  </button>
                </div>

                {guidePlatform === 'android' ? (
                  <>
                    <p>
                      İz&apos;i Android telefon veya tabletine tam ekran uygulama olarak kurmak için <strong>Chrome</strong>&apos;da şu adımları izle:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-[#18181A]">
                      <li>
                        Uygulamayı <strong>Google Chrome</strong> ile HTTPS adresi üzerinden aç.
                      </li>
                      <li>
                        Sağ üstteki <strong>üç nokta (⋮)</strong> menüsüne dokun.
                      </li>
                      <li>
                        <strong>Uygulamayı yükle</strong> veya <strong>Ana ekrana ekle</strong> seçeneğine dokun ve <strong>Yükle</strong> ile onayla.
                      </li>
                    </ol>
                    <p className="text-[13px] text-[#6E6C6D] pt-1">
                      Samsung Internet kullanıyorsan adres çubuğundaki indirme simgesinden veya menüden <strong>Sayfayı ekle → Ana ekran</strong> adımlarını kullanabilirsin.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      İz&apos;i iPhone veya iPad ana ekranına tam ekran uygulama olarak eklemek için Safari&apos;de şu adımları izle:
                    </p>
                    <ol className="list-decimal list-inside space-y-2 text-[#18181A]">
                      <li>
                        Uygulamayı <strong>Safari</strong> ile HTTPS adresi üzerinden aç.
                      </li>
                      <li>
                        Alt veya üst araç çubuğundaki <strong>Paylaş</strong> simgesine dokun.
                      </li>
                      <li>
                        Menüden <strong>Ana Ekrana Ekle</strong> seçeneğini seç ve sağ üstten <strong>Ekle</strong>&apos;ye dokun.
                      </li>
                    </ol>
                    <p className="text-[13px] text-[#6E6C6D] pt-1">
                      Ana ekrandan açıldığında tarayıcı çubuğu gizlenir ve ilk kurulum tamamlandığında internet olmadan da çalışır.
                    </p>
                  </>
                )}
              </div>
            )}
          </section>
        )}

        {/* Privacy & Local Storage Explanation */}
        <section aria-label="Veri saklama açıklaması" className="mt-6">
          <h2 className="px-1 text-[13px] font-semibold uppercase tracking-[0.04em] text-[#787576]">
            Veri Saklama ve Gizlilik
          </h2>
          <div className="mt-2.5 rounded-[22px] bg-white/88 border border-white p-5 shadow-[0_6px_18px_rgba(24,20,20,0.04)] flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-[13px] bg-[#EEF1F5] text-[#3B424E] flex items-center justify-center shrink-0 mt-0.5">
              <ShieldIcon size={19} />
            </span>
            <div className="space-y-2 text-[14px] leading-[1.5] text-[#454344]">
              <p>
                Tüm koleksiyonların, anıların ve fotoğrafların yalnızca kendi cihazında (IndexedDB) saklanır; hiçbir sunucuya veya bulut hesabına gönderilmez.
              </p>
              <p className="text-[13px] text-[#6E6C6D]">
                Cihaz değiştirirken veya iPhone, iPad ve Android cihazlar arasında aktarım yapmak istediğinde <strong>Profil → Verilerim</strong> bölümünden <code>.izbackup</code> yedeği oluşturabilirsin.
              </p>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
};
