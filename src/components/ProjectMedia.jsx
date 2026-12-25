import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, PlayCircle, X } from 'lucide-react';
import ProjectVisual from './ProjectVisual.jsx';
import useReducedMotion from '../hooks/useReducedMotion.js';

export const SLIDE_INTERVAL_MS = 5000;

// The single list of project screenshots, shared by the card carousel and the modal gallery.
export function getProjectImages(project) {
  const images = project.media?.images ?? [];
  return images.filter((img, i) => images.findIndex((other) => other.src === img.src) === i);
}

// The card shows the screenshots; a project with only a video shows its poster frame instead.
export function getCardSlides(project) {
  const images = getProjectImages(project);
  if (images.length) return images;
  const video = project.media?.video;
  return video?.poster ? [{ src: video.poster, alt: `${project.title} demo video preview` }] : [];
}

// Whether a local video file actually exists, so the card only advertises a demo that will play.
// Embedded (YouTube, Vimeo, Loom) videos are assumed to exist.
export function useVideoAvailable(video) {
  const resolved = resolveVideo(video?.src ?? video?.url);
  const [available, setAvailable] = useState(resolved?.kind === 'embed');

  useEffect(() => {
    if (resolved?.kind !== 'file') return undefined;
    const controller = new AbortController();
    fetch(resolved.src, { method: 'HEAD', signal: controller.signal })
      .then((res) => setAvailable(res.ok && (res.headers.get('content-type') ?? '').startsWith('video/')))
      .catch(() => {});
    return () => controller.abort();
  }, [resolved?.kind, resolved?.src]);

  return available;
}

// The abstract artwork, labelled so it is never mistaken for a screenshot of the app.
function Illustration({ project, children }) {
  return (
    <div className="project-visual">
      <ProjectVisual name={project.visual} bare />
      <span className="project-visual__tag" aria-hidden="true">Illustration</span>
      {children}
    </div>
  );
}

// Card image area: real screenshots cross-fading every five seconds, looping forever.
// Each card runs its own timer. It pauses while `paused` (the card is hovered or focused),
// and does not auto-advance for reduced-motion users; the arrows and dots always work.
// Files that fail to load are dropped, and with none left the labelled illustration shows.
export function ProjectCarousel({ project, paused = false }) {
  const slides = getCardSlides(project);
  const [failed, setFailed] = useState([]);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const hasVideo = useVideoAvailable(project.media?.video);

  const shown = slides.filter((slide) => !failed.includes(slide.src));
  const count = shown.length;
  const current = count ? index % count : 0;

  // A fresh timeout per slide, so a manual change also restarts the five-second wait.
  useEffect(() => {
    if (paused || reduced || count < 2) return undefined;
    const id = window.setTimeout(() => setIndex((current + 1) % count), SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [current, count, paused, reduced]);

  const videoBadge = hasVideo && (
    <span className="media-badge" aria-hidden="true">
      <PlayCircle size={13} strokeWidth={2} />
      Demo video
    </span>
  );

  if (!count) return <Illustration project={project}>{videoBadge}</Illustration>;

  const go = (delta) => setIndex((current + delta + count) % count);
  const label = count > 1 ? 'screenshot' : 'preview';

  return (
    <div
      className="project-visual project-visual--media"
      role={count > 1 ? 'group' : undefined}
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label={count > 1 ? `${project.title} screenshots` : undefined}
    >
      {shown.map((slide, i) => (
        <img
          key={slide.src}
          className={`project-visual__img media-slide ${i === current ? 'is-active' : ''}`}
          src={slide.src}
          alt={slide.alt}
          aria-hidden={i === current ? undefined : 'true'}
          loading="lazy"
          decoding="async"
          draggable="false"
          onError={() => setFailed((list) => [...list, slide.src])}
        />
      ))}
      {videoBadge}

      {count > 1 && (
        <>
          <button type="button" className="media-nav media-nav--prev" onClick={() => go(-1)} aria-label={`Previous ${project.title} ${label}`}>
            <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" className="media-nav media-nav--next" onClick={() => go(1)} aria-label={`Next ${project.title} ${label}`}>
            <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
          <div className="media-dots">
            {shown.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                className="media-dot"
                aria-label={`Show ${project.title} ${label} ${i + 1} of ${count}`}
                aria-current={i === current ? 'true' : undefined}
                onClick={() => setIndex(i)}
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Modal fallback when a project has neither screenshots nor a playable video.
export function ProjectCover({ project }) {
  return <Illustration project={project} />;
}

// Captioned screenshot grid; selecting one opens it full size in the lightbox.
export function ProjectGallery({ images, title, fallback = null }) {
  const [failed, setFailed] = useState([]);
  const [open, setOpen] = useState(null);
  const triggers = useRef([]);
  const shown = images.filter((img) => !failed.includes(img.src));
  if (!shown.length) return fallback;

  // Focus returns to the screenshot that was being viewed, once the lightbox has gone
  // (while it is open, everything underneath it is inert and cannot take focus).
  const close = () => {
    const trigger = triggers.current[open];
    setOpen(null);
    requestAnimationFrame(() => trigger?.focus());
  };

  return (
    <div className="gallery" role="group" aria-label={`${title} screenshots`}>
      <ul className="gallery__grid">
        {shown.map((img, i) => (
          <li key={img.src}>
            <figure className="gallery__item">
              <button
                ref={(el) => (triggers.current[i] = el)}
                type="button"
                className="gallery__open"
                aria-label={`Enlarge screenshot: ${img.caption ?? img.alt}`}
                onClick={() => setOpen(i)}
              >
                <img
                  className="gallery__img"
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  onError={() => setFailed((list) => [...list, img.src])}
                />
                <span className="gallery__zoom" aria-hidden="true">
                  <Maximize2 size={16} strokeWidth={1.75} />
                </span>
              </button>
              {img.caption && <figcaption className="gallery__caption">{img.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>

      {open !== null && (
        <Lightbox images={shown} index={open} onIndex={setOpen} onClose={close} title={title} />
      )}
    </div>
  );
}

// Full-size viewer. A second native <dialog> stacks above the project modal, keeps focus
// inside itself, and closes on Escape, the close button, or a click on the backdrop.
function Lightbox({ images, index, onIndex, onClose, title }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const image = images[index];
  const many = images.length > 1;
  const go = (delta) => onIndex((index + delta + images.length) % images.length);
  // Every way out closes the native dialog first, then lets the gallery restore focus.
  const dismiss = () => {
    dialogRef.current?.close();
    onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  // Stop the events here so the project modal underneath does not close as well.
  const onCancel = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  };

  const onClick = (event) => {
    event.stopPropagation();
    if (event.target === dialogRef.current || event.target.classList.contains('lightbox__stage')) dismiss();
  };

  const onKeyDown = (event) => {
    if (!many) return;
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={`${title} screenshot ${index + 1} of ${images.length}`}
      onCancel={onCancel}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <div className="lightbox__bar">
        <p className="lightbox__caption">{image.caption ?? image.alt}</p>
        {many && (
          <p className="lightbox__count mono" aria-live="polite">
            {index + 1} / {images.length}
          </p>
        )}
        <button ref={closeRef} type="button" className="lightbox__close" onClick={dismiss} aria-label="Close enlarged screenshot">
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <div className="lightbox__stage">
        <img key={image.src} className="lightbox__img" src={image.src} alt={image.alt} decoding="async" />
        {many && (
          <>
            <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label="Previous screenshot">
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label="Next screenshot">
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}

// Turns a supplied video URL into an embed, a native player, or a plain link.
export function resolveVideo(url) {
  if (!url) return null;
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) return { kind: 'file', src: url };

  let parsed;
  try {
    parsed = new URL(url, window.location.origin);
  } catch {
    return { kind: 'link', src: url };
  }
  const host = parsed.hostname.replace(/^www\./, '');
  let id = null;
  if (host === 'youtu.be') id = parsed.pathname.slice(1);
  else if (host.endsWith('youtube.com')) {
    id = parsed.searchParams.get('v') ?? parsed.pathname.match(/\/(?:shorts|embed)\/([^/?]+)/)?.[1];
  }
  if (id) return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}` };

  if (host === 'vimeo.com') {
    const vimeoId = parsed.pathname.match(/^\/(\d+)/)?.[1];
    if (vimeoId) return { kind: 'embed', src: `https://player.vimeo.com/video/${vimeoId}` };
  }
  if (host === 'loom.com') {
    const loomId = parsed.pathname.match(/\/share\/([^/?]+)/)?.[1];
    if (loomId) return { kind: 'embed', src: `https://www.loom.com/embed/${loomId}` };
  }
  return { kind: 'link', src: url };
}

// Demo player for the modal. Local files get the native player with controls and the poster
// frame; nothing autoplays. The modal hides the section if the file is missing or cannot play.
export function ProjectVideo({ video, title, headingId, onError }) {
  const resolved = resolveVideo(video?.src ?? video?.url);
  if (!resolved || resolved.kind === 'link') return null;
  const label = video.title ?? `${title} demo video`;

  return (
    <section className="modal__section" aria-labelledby={headingId}>
      <h3 id={headingId} className="modal__h">Demo video</h3>
      <div className="video-frame" style={video.aspect ? { aspectRatio: video.aspect } : undefined}>
        {resolved.kind === 'file' ? (
          <video
            src={resolved.src}
            poster={video.poster}
            controls
            playsInline
            preload="metadata"
            aria-label={label}
            onError={onError}
          />
        ) : (
          <iframe
            src={resolved.src}
            title={label}
            loading="lazy"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>
    </section>
  );
}
