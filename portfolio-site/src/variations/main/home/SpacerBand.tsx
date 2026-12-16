export function SpacerBand({ variant }: { readonly variant: 'light' | 'pre-cta' }) {
  const sectionName = variant === 'light' ? 'spacer-light' : 'spacer-pre-cta';
  const frameClass = variant === 'light' ? 'frame spacer-light' : 'frame spacer-pre-cta';

  return (
    <div data-section={sectionName} aria-hidden="true" className="light-band">
      <div className={frameClass}>
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />
      </div>
    </div>
  );
}
