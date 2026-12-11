import React, { useEffect, useState } from 'react';
import { buildTopicIllustrationDataUri } from '../utils/aiIllustrationEngine';

export function TopicVisual({
  topic = '',
  slide = {},
  slideIndex = 0,
  theme,
  className = '',
  showCaption = true,
}) {
  const customHttpUrl =
    slide?.imageUrl && slide.imageUrl.startsWith('http') ? slide.imageUrl.trim() : '';

  const aiVectorUri = buildTopicIllustrationDataUri({
    topic: topic || slide?.title || 'Presentation',
    slideTitle: slide?.title || '',
    slideIndex,
    bg: theme?.darkBg || '#0B0F20',
    accent: theme?.accent || '#00E5FF',
    secondary: theme?.secondary || '#7C5CFF',
  });

  const [useVectorFallback, setUseVectorFallback] = useState(!customHttpUrl);

  useEffect(() => {
    setUseVectorFallback(!customHttpUrl);
  }, [customHttpUrl]);

  const src = useVectorFallback ? aiVectorUri : customHttpUrl;
  const caption =
    slide?.imageCaption || slide?.suggestedVisual || `${topic || slide?.title || 'Slide'} Visual`;

  return (
    <div className={`relative overflow-hidden bg-[#0B0F20] ${className}`}>
      <img
        src={src}
        alt={caption}
        referrerPolicy="no-referrer"
        onError={() => setUseVectorFallback(true)}
        className="w-full h-full object-cover"
      />
      {!useVectorFallback && showCaption && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
          <span className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 truncate rounded bg-black/55 px-2 py-0.5 text-[9px] font-medium text-white/90">
            {caption}
          </span>
        </>
      )}
    </div>
  );
}
