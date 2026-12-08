import React from 'react';
import type { CollectionCategoryId } from '../types/iz';

interface IconProps {
  className?: string;
  size?: number;
}

type GlyphVariant = 'glass' | 'detail' | 'ink';

function getGlyphColors(variant: GlyphVariant) {
  return {
    stroke: variant === 'ink' ? 'currentColor' : '#FFFFFF',
    fill: variant === 'detail' ? 'rgba(76, 70, 66, 0.5)' : 'none',
  };
}

export const MountainIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 24,
  variant = 'glass',
}) => {
  if (variant === 'detail') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M4.2 20.4L11.1 9.6C11.55 8.9 12.55 8.9 13.0 9.6L16.3 14.75L18.45 11.85C18.9 11.24 19.82 11.27 20.23 11.91L24.0 17.85C24.48 18.6 23.94 19.6 23.05 19.6L5.15 20.4Z"
          fill="rgba(76, 70, 66, 0.62)"
        />
        <path
          d="M4.5 20.2H23.5L19.35 13.4L16.85 16.55L12.1 9.5L4.5 20.2Z"
          fill="rgba(74, 68, 65, 0.52)"
          stroke="#FFFFFF"
          strokeWidth="1.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.7 13.35L17.35 17.3"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  const stroke = variant === 'ink' ? 'currentColor' : '#FFFFFF';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.8 19.2H22.2L18.1 12.6L15.65 15.65L11.2 9.0L3.8 19.2Z"
        stroke={stroke}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.8 12.85L16.25 16.45"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const StarIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.6L14.45 8.58L19.95 9.38L15.97 13.25L16.91 18.73L12 16.14L7.09 18.73L8.03 13.25L4.05 9.38L9.55 8.58L12 3.6Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const BookIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 6.4C10.4 5.2 8.1 4.75 5.4 5.1C4.75 5.18 4.25 5.73 4.25 6.38V17.35C4.25 18.08 4.88 18.63 5.6 18.53C8.15 18.18 10.35 18.62 12 19.8C13.65 18.62 15.85 18.18 18.4 18.53C19.12 18.63 19.75 18.08 19.75 17.35V6.38C19.75 5.73 19.25 5.18 18.6 5.1C15.9 4.75 13.6 5.2 12 6.4Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 6.5V19.6" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
};

export const FilmIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4.75" width="16" height="14.5" rx="3" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path
        d="M8.2 4.9V19.1M15.8 4.9V19.1M4.2 9.5H8.1M4.2 14.5H8.1M15.9 9.5H19.8M15.9 14.5H19.8"
        stroke={stroke}
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const ProjectIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.2 7.5C4.2 6.4 5.1 5.5 6.2 5.5H9.6L11.4 7.5H17.8C18.9 7.5 19.8 8.4 19.8 9.5V16.7C19.8 17.8 18.9 18.7 17.8 18.7H6.2C5.1 18.7 4.2 17.8 4.2 16.7V7.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const AwardIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="9.2" r="5" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path
        d="M9.1 13.4L7.8 20.1L12 18.1L16.2 20.1L14.9 13.4"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const SportIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill={fill} stroke={stroke} strokeWidth="1.8" />
      <path
        d="M15.4 8.6L13.5 13.5L8.6 15.4L10.5 10.5L15.4 8.6Z"
        stroke={stroke}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const LearningIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 5.2L20 9.2L12 13.2L4 9.2L12 5.2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 10.8V15.3C6.8 16.6 9.1 17.9 12 17.9C14.9 17.9 17.2 16.6 17.2 15.3V10.8"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const MemoriesIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 19.1C12 19.1 4.6 14.7 4.6 9.4C4.6 6.95 6.45 5.2 8.75 5.2C10.15 5.2 11.35 5.9 12 6.95C12.65 5.9 13.85 5.2 15.25 5.2C17.55 5.2 19.4 6.95 19.4 9.4C19.4 14.7 12 19.1 12 19.1Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const OtherCategoryIcon: React.FC<IconProps & { variant?: GlyphVariant }> = ({
  className = '',
  size = 22,
  variant = 'glass',
}) => {
  const { stroke, fill } = getGlyphColors(variant);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4.6" y="4.6" width="6.2" height="6.2" rx="1.8" fill={fill} stroke={stroke} strokeWidth="1.75" />
      <rect x="13.2" y="4.6" width="6.2" height="6.2" rx="1.8" fill={fill} stroke={stroke} strokeWidth="1.75" />
      <rect x="4.6" y="13.2" width="6.2" height="6.2" rx="1.8" fill={fill} stroke={stroke} strokeWidth="1.75" />
      <rect x="13.2" y="13.2" width="6.2" height="6.2" rx="1.8" fill={fill} stroke={stroke} strokeWidth="1.75" />
    </svg>
  );
};

export const CategoryGlyph: React.FC<{
  type: CollectionCategoryId;
  variant?: GlyphVariant;
  size?: number;
  className?: string;
}> = ({ type, variant = 'glass', size = 24, className }) => {
  switch (type) {
    case 'seyahatler':
      return <MountainIcon variant={variant} size={size} className={className} />;
    case 'deneyimler':
      return <StarIcon variant={variant} size={size} className={className} />;
    case 'kitaplar':
      return <BookIcon variant={variant} size={size} className={className} />;
    case 'filmler':
      return <FilmIcon variant={variant} size={size} className={className} />;
    case 'projeler':
      return <ProjectIcon variant={variant} size={size} className={className} />;
    case 'basarilar':
      return <AwardIcon variant={variant} size={size} className={className} />;
    case 'spor':
      return <SportIcon variant={variant} size={size} className={className} />;
    case 'ogrenme':
      return <LearningIcon variant={variant} size={size} className={className} />;
    case 'anilar':
      return <MemoriesIcon variant={variant} size={size} className={className} />;
    case 'diger':
      return <OtherCategoryIcon variant={variant} size={size} className={className} />;
  }
};

export const PlusIcon: React.FC<IconProps & { strokeWidth?: number }> = ({
  className = '',
  size = 20,
  strokeWidth = 1.85,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 5.25V18.75M5.25 12H18.75"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps & { strokeWidth?: number }> = ({
  className = '',
  size = 16,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M7.5 4.75L12.75 10L7.5 15.25"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps & { strokeWidth?: number }> = ({
  className = '',
  size = 22,
  strokeWidth = 2,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14.75 5.5L8.25 12L14.75 18.5"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6.25 6.25L17.75 17.75M17.75 6.25L6.25 17.75"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
    />
  </svg>
);

export const MoreDotsIcon: React.FC<IconProps> = ({ className = '', size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="6.2" cy="12" r="1.75" fill="currentColor" />
    <circle cx="12" cy="12" r="1.75" fill="currentColor" />
    <circle cx="17.8" cy="12" r="1.75" fill="currentColor" />
  </svg>
);

export const SortIcon: React.FC<IconProps> = ({ className = '', size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 7.25H19.5M7.5 12H16.5M10.5 16.75H13.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const TargetIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
    <circle cx="11" cy="11" r="7.5" stroke="currentColor" strokeWidth="1.65" />
    <circle cx="11" cy="11" r="3.6" stroke="currentColor" strokeWidth="1.65" />
    <circle cx="11" cy="11" r="1" fill="currentColor" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = '', size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 10.5L8.2 14.2L15.8 6.4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HeartIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 20,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 19.6C12 19.6 4.4 15.05 4.4 9.5C4.4 6.95 6.35 5.1 8.72 5.1C10.18 5.1 11.4 5.82 12 6.92C12.6 5.82 13.82 5.1 15.28 5.1C17.65 5.1 19.6 6.95 19.6 9.5C19.6 15.05 12 19.6 12 19.6Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const MapPinIcon: React.FC<IconProps> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
    <path
      d="M11 19C11 19 16.8 14.1 16.8 9.4C16.8 6.2 14.2 3.6 11 3.6C7.8 3.6 5.2 6.2 5.2 9.4C5.2 14.1 11 19 11 19Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="11" cy="9.3" r="2.1" stroke="currentColor" strokeWidth="1.65" />
  </svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <path
      d="M5.25 7.75L10 12.5L14.75 7.75"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShareIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4.5V15M12 4.5L8.25 8.25M12 4.5L15.75 8.25"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 13.5V18C5.5 18.9 6.2 19.6 7.1 19.6H16.9C17.8 19.6 18.5 18.9 18.5 18V13.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const DownloadIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4.75V15.25M12 15.25L8.25 11.5M12 15.25L15.75 11.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 18.75H18.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const CompassIcon: React.FC<IconProps> = ({ className = '', size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M15.4 8.6L13.55 13.55L8.6 15.4L10.45 10.45L15.4 8.6Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
  </svg>
);

export const InfoIcon: React.FC<IconProps> = ({ className = '', size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.75" />
    <path d="M12 11V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="8.1" r="1" fill="currentColor" />
  </svg>
);

export const CameraIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.75 8.75C4.75 7.65 5.65 6.75 6.75 6.75H8.5L9.8 5.15C10.1 4.78 10.55 4.55 11.03 4.55H12.97C13.45 4.55 13.9 4.78 14.2 5.15L15.5 6.75H17.25C18.35 6.75 19.25 7.65 19.25 8.75V16.75C19.25 17.85 18.35 18.75 17.25 18.75H6.75C5.65 18.75 4.75 17.85 4.75 16.75V8.75Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12.6" r="2.9" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

export const EditPencilIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M15.8 5.2L18.8 8.2M6.2 17.8L7.1 14.1L16.3 4.9C16.9 4.3 17.9 4.3 18.5 4.9L19.1 5.5C19.7 6.1 19.7 7.1 19.1 7.7L9.9 16.9L6.2 17.8Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CheckCircleIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = '',
  size = 20,
  filled = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="8.75"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path
      d="M8.5 12.2L10.85 14.55L15.75 9.65"
      stroke={filled ? '#FFFFFF' : 'currentColor'}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ListChecksIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
    <path
      d="M3.5 6.5L5.2 8.2L8.2 5.2M11 6.75H18.5M3.5 14.5L5.2 16.2L8.2 13.2M11 14.75H18.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShieldIcon: React.FC<IconProps> = ({ className = '', size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.75L18.75 6.45V11.65C18.75 15.85 15.85 19.35 12 20.5C8.15 19.35 5.25 15.85 5.25 11.65V6.45L12 3.75Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LockIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="5.25" y="10.5" width="13.5" height="9.5" rx="2.75" stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M8.5 10.5V7.75C8.5 5.82 10.07 4.25 12 4.25C13.93 4.25 15.5 5.82 15.5 7.75V10.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 15.25V4.75M12 4.75L8.25 8.5M12 4.75L15.75 8.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.5 18.75H18.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const PhotoFrameAddIcon: React.FC<IconProps> = ({ className = '', size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect x="4.25" y="5.75" width="23.5" height="20.5" rx="4.25" stroke="#FFFFFF" strokeWidth="1.95" />
    <circle cx="11.25" cy="12.25" r="2.1" stroke="#FFFFFF" strokeWidth="1.75" />
    <path
      d="M5.5 23.2L12.1 16.5C12.55 16.05 13.28 16.05 13.73 16.5L17.3 20.1L20.35 16.95C20.8 16.48 21.55 16.5 21.98 16.98L26.6 22.2"
      stroke="#FFFFFF"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CalendarFieldIcon: React.FC<IconProps> = ({ className = '', size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
    <rect x="3.25" y="4.75" width="15.5" height="14" rx="3.25" stroke="currentColor" strokeWidth="1.65" />
    <path d="M7.5 3.1V6.1M14.5 3.1V6.1M3.5 9.1H18.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <circle cx="14.4" cy="13.8" r="1.15" fill="currentColor" />
  </svg>
);

export const NavHomeIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = '',
  size = 22,
  active = false,
}) =>
  active ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.12 3.62C11.63 3.2 12.37 3.2 12.88 3.62L20.13 9.65C20.52 9.98 20.75 10.46 20.75 10.97V19.1C20.75 20.01 20.01 20.75 19.1 20.75H14.55C14.14 20.75 13.8 20.41 13.8 20V15.45C13.8 14.76 13.24 14.2 12.55 14.2H11.45C10.76 14.2 10.2 14.76 10.2 15.45V20C10.2 20.41 9.86 20.75 9.45 20.75H4.9C3.99 20.75 3.25 20.01 3.25 19.1V10.97C3.25 10.46 3.48 9.98 3.87 9.65L11.12 3.62Z"
        fill="currentColor"
      />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 10.7L11.24 4.48C11.68 4.1 12.32 4.1 12.76 4.48L20 10.7V19.1C20 19.74 19.48 20.25 18.85 20.25H14.4V15.3C14.4 14.66 13.88 14.15 13.25 14.15H10.75C10.12 14.15 9.6 14.66 9.6 15.3V20.25H5.15C4.52 20.25 4 19.74 4 19.1V10.7Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

export const NavLayersIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = '',
  size = 22,
  active = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 4.35L19.6 8.35L12 12.35L4.4 8.35L12 4.35Z"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.6 12.25L12 16.15L19.4 12.25"
      stroke="currentColor"
      strokeWidth={active ? '1.95' : '1.7'}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.6 16.05L12 19.95L19.4 16.05"
      stroke="currentColor"
      strokeWidth={active ? '1.95' : '1.7'}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NavProfileIcon: React.FC<IconProps & { active?: boolean }> = ({
  className = '',
  size = 22,
  active = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="8.1" r="3.35" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M5.4 19.4C5.85 16.15 8.52 14.15 12 14.15C15.48 14.15 18.15 16.15 18.6 19.4C18.67 19.9 18.28 20.35 17.77 20.35H6.23C5.72 20.35 5.33 19.9 5.4 19.4Z"
      fill={active ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
