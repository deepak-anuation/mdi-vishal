export type TransitionVariant =
  | 'left-teal'
  | 'right-navy'
  | 'left-navy'
  | 'right-slate'
  | 'center-split';

interface SectionDiagonalTransitionProps {
  topColor: string;
  bottomColor: string;
  variant?: TransitionVariant;
}

export default function SectionDiagonalTransition({
  topColor,
  bottomColor,
  variant = 'left-navy',
}: SectionDiagonalTransitionProps) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: topColor }}
      className="relative w-full overflow-hidden leading-none select-none -mt-px -mb-px"
    >
      <svg
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        shapeRendering="geometricPrecision"
        className="block w-full h-20 sm:h-28 lg:h-36"
      >
        {variant === 'left-teal' && (
          <>
            <polygon points="0,28 920,180 0,180" fill="#0FB5A3" />
            <polygon points="0,180 1440,12 1440,180" fill={bottomColor} />
          </>
        )}

        {variant === 'right-navy' && (
          <>
            {/* <polygon points="1440,22 500,180 1440,180" fill="#162768" /> */}
            <polygon points="1440,180 0,12 0,180" fill={bottomColor} />
          </>
        )}

        {variant === 'left-navy' && (
          <>
            <polygon points="0,36 880,180 0,180" fill="#162768" />
            <polygon points="0,180 1440,16 1440,180" fill={bottomColor} />
          </>
        )}

        {variant === 'right-slate' && (
          <>
            {/* <polygon points="1440,30 520,180 1440,180" fill="#475C78" /> */}
            <polygon points="1440,180 0,14 0,180" fill={bottomColor} />
          </>
        )}

        {variant === 'center-split' && (
          <>
            <polygon points="0,28 840,180 0,180" fill="#162768" />
            <polygon points="1440,28 600,180 1440,180" fill="#0FB5A3" />
            <polygon points="0,180 720,44 1440,180" fill={bottomColor} />
          </>
        )}
      </svg>
    </div>
  );
}
