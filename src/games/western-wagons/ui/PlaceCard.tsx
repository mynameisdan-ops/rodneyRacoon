import { Landmark } from '../art/Landmarks';
import { photoFor, type Photo } from '../art/photos';
import { STOPS, type StopId } from '../content/stops';
import { STORIES } from '../content/story';
import { FactCard } from './Bits';

/**
 * The "real place" card: a stop's real photo (with its credit) or its painting, the fact card,
 * the longer text about the place today and long ago, and a traveler's own words.
 */
export function PlaceCard({ id, onClose }: { id: StopId; onClose(): void }) {
  const s = STOPS.find((x) => x.id === id)!;
  const photo = photoFor(id);
  return (
    <div className="ww-overlay" onClick={onClose}>
      <div className="ww-card ww-place" onClick={(e) => e.stopPropagation()}>
        <div className="ww-place__pic">
          {photo ? (
            <PhotoView photo={photo} />
          ) : (
            <div className="ww-place__paint">
              <Landmark id={id} />
            </div>
          )}
        </div>
        <div className="ww-place__text">
          <h2 className="ww-place__name">{s.name}</h2>
          <FactCard card={{ ...s.card, more: s.card.learn ?? s.card.more }} />
        </div>
        <button
          type="button"
          className="ww-btn ww-btn--small ww-place__close"
          onClick={onClose}
          aria-label="Close"
          autoFocus
        >
          ✕
        </button>
      </div>
    </div>
  );
}

/** A real photo with its credit underneath (the author and license the photo's terms ask for). */
export function PhotoView({ photo }: { photo: Photo }) {
  return (
    <figure className="ww-photo">
      <img src={photo.src} alt={photo.alt} />
      <figcaption>
        {photo.alt}. Photo: {photo.author}, {photo.license}, Wikimedia Commons
      </figcaption>
    </figure>
  );
}

/** The pinned snapshot on a stop's scene: tap it to see the real place. */
export function RealPlaceButton({
  id,
  onOpen,
  small = false,
}: {
  id: StopId;
  onOpen(): void;
  /** Up by the menu button, where a river's depth stick needs the right side. */
  small?: boolean;
}) {
  const photo = photoFor(id);
  return (
    <button
      type="button"
      className={small ? 'ww-snap ww-snap--small' : 'ww-snap'}
      onClick={onOpen}
      aria-label="See the real place"
    >
      <span className="ww-snap__pic">
        {photo ? (
          <img src={photo.src} alt="" />
        ) : (
          <svg className="ww-snap__cam" viewBox="0 0 64 48" width={72} height={54} aria-hidden>
            <rect
              x={4}
              y={12}
              width={56}
              height={32}
              rx={6}
              fill="#4a4250"
              stroke="#1a1220"
              strokeWidth={3}
            />
            <path d="M20 12 L24 4 L40 4 L44 12Z" fill="#4a4250" stroke="#1a1220" strokeWidth={3} />
            <circle cx={32} cy={28} r={11} fill="#9ac4e4" stroke="#1a1220" strokeWidth={3} />
            <circle cx={28} cy={24} r={3} fill="#fff" />
          </svg>
        )}
      </span>
      <span className="ww-snap__label">Real place</span>
    </button>
  );
}

/** The family's story at a stop, as a diary line. */
export function StoryLine({ id }: { id: StopId }) {
  return <p className="ww-story">{STORIES[id]}</p>;
}
