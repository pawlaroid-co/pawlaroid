// Shared by the responsive storefront and the Remotion composition.
// Coordinates are fractions of a square centered in the viewport.
export const headlineText = 'Memories\nyou can wear';
export const taglineText = 'Custom polaroid-style t-shirt,\nonly for you.';
export const order = [5, 1, 9, 6, 0, 8, 4, 7, 2, 3];
// Every asset has a 408px long edge. Scale from the median portrait width.
const sourceWidths = [294, 296, 295, 408, 408, 408, 408, 296, 294, 408];
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);
const out = x => 1 - (1 - x) ** 3;

export function introFrame(t, side, width) {
  const phase = (start, duration) => clamp((t - start) / duration);
  const merge = ease(phase(1.18, 0.4606));
  const pop = out(phase(1.292, 0.3234)) + 0.045 * Math.sin(Math.PI * phase(1.404, 0.259));
  const exit = phase(4.31, 0.69);
  const zoom = 1 + 2.6 * exit ** 3;
  const fade = 1 - ease(phase(4.49, 0.49));
  const headline = out(phase(1.72, 0.58));
  const active = Math.min(9, Math.floor(Math.max(0, t - 1.87) / 0.218));
  const productScale = side * 1.39 * pop * zoom;
  const tee = productScale * 1.2;
  const mobile = width <= 720;
  const portraitWidth = side * 0.119 * 0.9 * (1 - merge) + productScale * 0.102 * (mobile ? 1.35 : 1.2) * merge;
  const angle = t * 0.77 + 0.36 * merge - Math.PI / 2;
  const radius = side * (0.37 + 0.018 * ease(phase(0.92, 0.32))) * (1 - merge);
  // Tee silhouette spans 86% of the square PNG. Zoom around the chest print.
  const chest = 0.412;
  const center = side * 0.49 + (mobile ? 0 : 45 * merge);
  const compact = mobile || width < side * 1.4;
  const gap = side * (compact ? 0.264 : 0.21);
  // Keep the taller portrait prints clear of the first line on small screens.
  const taglineGap = Math.max(gap - 30, side * (compact ? 0.19 : 0.17));
  const tagline = out(phase(1.87, 0.48));
  const titleY = center - gap - 30 - side * (0.4 * (1 - headline) + exit ** 2 * 0.25);
  const textFade = 1 - ease(phase(4.26, 0.31));
  const place = (x, y, width, rotate = 0) => ({
    position: 'absolute', left: x + 'px', top: y + 'px', width: width + 'px',
    transform: 'translate(-50%, -50%) rotate(' + rotate + 'deg)',
    maxWidth: 'none', opacity: fade,
  });
  return {
    shirt: place(side * 0.5, center + (0.5 - chest) * tee, tee),
    logo: {
      ...place(side / 2, titleY - side * (compact ? 0.19 : 0.088), side * (mobile ? 0.252 : 0.15)),
      opacity: headline * textFade,
    },
    title: {
      ...place(side / 2, titleY, compact ? side * 0.92 : width),
      font: '500 ' + side * 0.079 * 1.7 + 'px/1 Arial, sans-serif',
      whiteSpace: mobile ? 'pre' : 'normal', textAlign: 'center', letterSpacing: '-0.065em', color: '#191815',
      opacity: headline * textFade,
    },
    tagline: {
      ...place(side / 2, center + taglineGap + 30 + side * (0.06 * (1 - tagline) + exit ** 2 * 0.25), side),
      font: '300 ' + side * 0.8 * (compact ? 0.076 : 0.044) * (mobile ? 0.7 : 1) + 'px/1.1 "Helvetica Neue", system-ui, sans-serif',
      letterSpacing: compact ? '-0.035em' : 'normal',
      textAlign: 'center', whiteSpace: 'pre', color: '#191815',
      opacity: tagline * textFade,
    },
    photos: order.map((id, i) => {
      const a = angle + i * Math.PI / 5;
      return {
        ...place(side / 2 + radius * Math.cos(a),
          center + side * 0.01 * (1 - merge) + radius * Math.sin(a),
          portraitWidth * sourceWidths[id] / 295,
          (1 - merge) * (5 * Math.sin(a * 2 + i) + 2.5 * Math.cos(a))),
        zIndex: 10 - i,
        opacity: i === active ? fade : fade * (1 - ease(phase(1.5671, 0.0735))),
        boxShadow: '0 4px 12px rgba(35,26,16,' + 0.115 * (1 - merge) + ')',
      };
    }),
  };
}

export function playIntro(app, finish) {
  const overlay = document.createElement('div');
  overlay.className = 'intro-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  const stage = document.createElement('div');
  stage.style.position = 'relative';
  const title = document.createElement('div');
  title.textContent = headlineText;
  const tagline = document.createElement('div');
  tagline.textContent = taglineText;
  const [shirt, ...photos] = [10, ...order].map(id => {
    const img = new Image();
    img.alt = '';
    img.src = '/assets/landing/loader/' + id + '.webp';
    return img;
  });
  const logo = new Image();
  logo.alt = '';
  logo.src = '/assets/landing/loader/pawlaroid_logo_text.png';
  stage.append(shirt, logo, title, tagline, ...photos);
  overlay.append(stage);
  app.inert = true;
  document.body.append(overlay);
  let frame;
  let start;
  const timeout = setTimeout(finish, 2500);
  function draw(now) {
    if (!overlay.isConnected) return;
    start ??= now;
    const t = (now - start) / 1000;
    if (t >= 5) return finish();
    const side = Math.min(overlay.clientWidth, overlay.clientHeight);
    stage.style.width = stage.style.height = side + 'px';
    const styles = introFrame(t, side, overlay.clientWidth);
    Object.assign(shirt.style, styles.shirt);
    Object.assign(logo.style, styles.logo);
    Object.assign(title.style, styles.title);
    Object.assign(tagline.style, styles.tagline);
    photos.forEach((photo, i) => Object.assign(photo.style, styles.photos[i]));
    overlay.style.backgroundColor = 'rgba(255,255,255,' + clamp((5 - t) / 0.26) + ')';
    frame = requestAnimationFrame(draw);
  }
  stage.style.visibility = 'hidden';
  Promise.all([shirt, logo, ...photos].map(img => img.decode())).then(() => {
    if (!overlay.isConnected) return;
    clearTimeout(timeout);
    stage.style.visibility = 'visible';
    frame = requestAnimationFrame(draw);
  }, () => { if (overlay.isConnected) finish(); });
  return () => {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    overlay.remove();
    app.inert = false;
  };
}
