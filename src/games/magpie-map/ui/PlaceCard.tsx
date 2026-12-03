import { useEffect, useMemo, useState } from 'react';
import { CONTINENT_NAMES, type Band, type Place } from '../content/places';
import { Flag } from '../art/Flags';
import { Picture } from '../art/Pictures';
import { photoFor, type Photo } from '../art/photos';
import { countryName, placeFacts, placeIntro, sourceName, type PlaceFact } from '../logic/learn';
import { CluePic } from './parts';

/**
 * A place's overview, shown when the detective lands (and again from the city's name): where it
 * is, and a few things it is known for, each with a "Learn more" page. Right or wrong city, the
 * child learns the place, so the clues about it make sense next time.
 */
export function PlaceCard({
  place,
  band,
  voice,
  speak,
  onClose,
}: {
  place: Place;
  band: Band;
  voice: boolean;
  speak(text: string): void;
  onClose(): void;
}) {
  const facts = useMemo(() => placeFacts(place, band), [place, band]);
  const intro = placeIntro(place);
  const [open, setOpen] = useState<PlaceFact | null>(null);
  const placePhoto = photoFor(`place:${place.id}`);
  useEffect(() => {
    if (open) speak(`${open.fact} ${open.more}`);
    else speak(intro);
  }, [open, intro, speak]);

  return (
    <div className="mm-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mm-place" role="dialog" aria-label={place.city}>
        {open ? (
          <div className="mm-place__more">
            <div className="mm-place__morepic">
              {photoFor(open.key) ? (
                <PhotoView photo={photoFor(open.key)!} big />
              ) : (
                <CluePic pic={open.pic} size={230} />
              )}
            </div>
            <div className="mm-place__moretext">
              <p className="mm-place__fact mm-place__fact--big">{open.fact}</p>
              <p className="mm-place__detail">{open.more}</p>
              <p className="mm-place__src">Source: {sourceName(open.src)}</p>
              <div className="mm-place__btns">
                <button
                  type="button"
                  className="mm-btn mm-btn--small"
                  onClick={() => setOpen(null)}
                  aria-label="Back"
                  autoFocus
                >
                  ◀
                </button>
                {voice && (
                  <button
                    type="button"
                    className="mm-btn mm-btn--small"
                    onClick={() => speak(`${open.fact} ${open.more}`)}
                    aria-label="Say it again"
                  >
                    🔊
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="mm-place__head">
              <span className="mm-place__badge">
                {placePhoto ? (
                  <PhotoView photo={placePhoto} />
                ) : place.landmark ? (
                  <Picture id={place.landmark} size={120} />
                ) : (
                  <CluePic pic={{ type: 'continent', id: place.continent }} size={90} />
                )}
              </span>
              <div className="mm-place__title">
                <h2>{place.city}</h2>
                <p>
                  {place.flag && <Flag code={place.flag} width={44} />}
                  <span>
                    {place.continent === 'antarctica'
                      ? 'Antarctica'
                      : place.city === place.country
                        ? CONTINENT_NAMES[place.continent]
                        : `${countryName(place.country).replace(/^the /, '')} · ${CONTINENT_NAMES[place.continent]}`}
                  </span>
                </p>
              </div>
              {voice && (
                <button
                  type="button"
                  className="mm-btn mm-btn--small mm-place__say"
                  onClick={() => speak(intro)}
                  aria-label="Say it again"
                >
                  🔊
                </button>
              )}
            </div>
            <ul className="mm-place__facts">
              {facts.map((f) => (
                <li key={f.tag} className="mm-place__row">
                  <span className="mm-place__pic">
                    {photoFor(f.key) ? (
                      <img className="mm-photo__thumb" src={photoFor(f.key)!.src} alt="" />
                    ) : (
                      <CluePic pic={f.pic} size={78} />
                    )}
                  </span>
                  <span className="mm-place__fact">{f.fact}</span>
                  <button
                    type="button"
                    className="mm-btn mm-place__learn"
                    onClick={() => setOpen(f)}
                  >
                    Learn more
                  </button>
                </li>
              ))}
            </ul>
            <div className="mm-place__btns">
              <button type="button" className="mm-btn mm-btn--go" onClick={onClose} autoFocus>
                Explore ▶
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A real photo with its credit underneath (the author and license the photo's terms ask for). */
function PhotoView({ photo, big = false }: { photo: Photo; big?: boolean }) {
  return (
    <figure className={big ? 'mm-photo mm-photo--big' : 'mm-photo'}>
      <img src={photo.src} alt={photo.alt} />
      <figcaption>
        {photo.author} · {photo.license}
      </figcaption>
    </figure>
  );
}
