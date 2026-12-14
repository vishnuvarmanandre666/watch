'use client';

import { useEffect, useRef } from 'react';

const SHOTS = [
  { title: 'The face', text: 'Three registers on a cream field.', frame: '0001', size: '330%', position: '50% 38%', className: 'tall' },
  { title: 'The heart', text: 'Gold wheels against steel.', frame: '0192', size: '340%', position: '50% 48%' },
  { title: 'The strap', text: 'Brown weave, cream stitching.', frame: '0001', size: '320%', position: '50% 98%' },
  { title: 'The whole', text: 'Every layer, on one axis.', frame: '0192', size: 'cover', position: 'center', className: 'wide' },
];

export default function Details() {
  const root = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      },
      { threshold: 0.15 },
    );
    root.current.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="details" ref={root}>
      <header className="section-head reveal">
        <p className="eyebrow">Details</p>
        <h2>Look <em>closer</em></h2>
      </header>
      <div className="grid">
        {SHOTS.map(shot => (
          <figure key={shot.title} className={`reveal ${shot.className ?? ''}`}>
            <div
              className="crop"
              style={{
                backgroundImage: `url(/frames/frame-${shot.frame}.jpg)`,
                backgroundSize: shot.size,
                backgroundPosition: shot.position,
              }}
            />
            <figcaption><b>{shot.title}</b>{shot.text}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
