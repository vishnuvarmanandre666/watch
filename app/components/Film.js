'use client';

import { useEffect, useRef, useState } from 'react';
import { createFilm } from './engine';
import { CAPTIONS } from './shots';

// Where "Book Now" leads: a booking page, WhatsApp link or mailto: address.
const BOOKING_URL = '#book';

function Caption({ from, to, kind, level, big, inline, eyebrow, title, text }) {
  const Heading = level ?? 'h2';
  return (
    <article className={`cap ${kind}`} data-from={from} data-to={to}>
      <p className="eyebrow">{eyebrow}</p>
      <Heading className={big ? 'big' : undefined}>
        {title[0]}{inline ? ' ' : <br />}<em>{title[1]}</em>
      </Heading>
      {text && <p>{text}</p>}
    </article>
  );
}

export default function Film() {
  const film = useRef(null);
  const canvas = useRef(null);
  const hint = useRef(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const engine = createFilm({
      film: film.current,
      canvas: canvas.current,
      captions: film.current.querySelectorAll('.cap'),
      hint: hint.current,
      onProgress: setProgress,
      onReady: () => setReady(true),
      onError: () => setFailed(true),
    });
    return () => engine.destroy();
  }, []);

  // Hold the page still until the first frames are in.
  useEffect(() => {
    document.body.classList.toggle('loading', !ready);
    return () => document.body.classList.remove('loading');
  }, [ready]);

  return (
    <>
      <div id="loader" className={ready ? 'done' : undefined}>
        <div className="loader-mark">Calibre Noir</div>
        {failed ? (
          <p>The frames could not be loaded. Check that public/frames is present.</p>
        ) : (
          <>
            <div className="loader-line"><i style={{ transform: `scaleX(${progress / 100})` }} /></div>
            <div className="loader-num">{progress}%</div>
          </>
        )}
      </div>

      <header className="nav">
        <a className="brand" href="#film">Calibre Noir</a>
        <a className="book" href={BOOKING_URL}>
          <span>Book Now</span>
          <i aria-hidden="true">→</i>
        </a>
      </header>

      <section id="film" ref={film} aria-label="Scroll to take the chronograph apart">
        <div className="stage">
          <canvas id="view" ref={canvas} role="img" aria-label="A chronograph with a cream dial and brown woven strap, separating into its components" />
          <div className="grain" aria-hidden="true" />
          <div className="bar bar-top" aria-hidden="true" />
          <div className="bar bar-bottom" aria-hidden="true" />

          {CAPTIONS.map(c => <Caption key={c.eyebrow} {...c} />)}

          <div className="hint" ref={hint} aria-hidden="true">Scroll<span /></div>
        </div>
      </section>
    </>
  );
}
