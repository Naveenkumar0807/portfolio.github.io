// Mobile navigation toggle
const navToggleButton = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('#site-nav');
if (navToggleButton && siteNav) {
  navToggleButton.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    navToggleButton.setAttribute('aria-expanded', String(isOpen));
  });
}

// Update footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Smooth scroll for same-page anchors
document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;
  const anchor = target.closest('a[href^="#"]');
  if (anchor) {
    const id = anchor.getAttribute('href');
    if (id && id.length > 1) {
      const section = document.querySelector(id);
      if (section) {
        e.preventDefault();
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Close mobile nav after navigation
        siteNav?.classList.remove('open');
        navToggleButton?.setAttribute('aria-expanded', 'false');
      }
    }
  }
});

// Auto-arrange mindmap leaves radially around centers
(function initMindmap() {
  const groups = document.querySelectorAll('.mindmap-group');
  if (!groups.length) return;

  groups.forEach((group) => {
    const center = group.querySelector('.mindmap-center');
    const leaves = Array.from(group.querySelectorAll('.mindmap-leaf'));
    if (!center || leaves.length === 0) return;

    const rect = group.getBoundingClientRect();
    const radiusAttr = group.getAttribute('data-radius');
    const baseRadius = radiusAttr ? parseInt(radiusAttr, 10) : Math.min(rect.width, rect.height) / 3.2;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Arrange across two concentric rings for readability
    const total = leaves.length;
    const innerCount = Math.ceil(total / 2);
    const outerCount = total - innerCount;
    const innerRadius = baseRadius;
    const outerRadius = Math.round(baseRadius * 1.35);

    // Distribute angles, leave a small gap above the center for visual breathing room
    const startAngle = -Math.PI / 2 + Math.PI / 12; // slightly off the very top

    leaves.forEach((leaf, idx) => {
      const onOuter = idx >= innerCount;
      const ringIndex = onOuter ? idx - innerCount : idx;
      const countOnRing = onOuter ? outerCount : innerCount;
      const step = (2 * Math.PI) / Math.max(1, countOnRing);
      const angle = startAngle + ringIndex * step;
      const r = onOuter ? outerRadius : innerRadius;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      leaf.style.left = `${x}px`;
      leaf.style.top = `${y}px`;
    });
  });
})();

// Timeline spacing by months from data-start to each item date
(function initTimeline() {
  const timeline = document.querySelector('.timeline');
  if (!timeline) return;

  const startAttr = timeline.getAttribute('data-start');
  const startDate = startAttr ? new Date(startAttr) : null;
  if (!startDate || isNaN(startDate.getTime())) return;

  const items = Array.from(timeline.querySelectorAll('.timeline-item'));
  const today = new Date();

  function monthDiff(a, b) {
    return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  }

  const totalMonths = Math.max(1, monthDiff(startDate, today));
  const baseGapPxPerMonth = 6; // minimal spacing per month (used per delta between items)

  items.forEach((item, idx) => {
    const dateAttr = item.getAttribute('data-date');
    const targetDate = dateAttr === 'today' ? today : new Date(dateAttr || '');
    if (!targetDate || isNaN(targetDate.getTime())) return;

    // Compute spacing relative to previous item's date (or start for first)
    const prevDate = idx === 0
      ? startDate
      : (function () {
          const prevAttr = items[idx - 1].getAttribute('data-date');
          const prev = prevAttr === 'today' ? today : new Date(prevAttr || '');
          return isNaN(prev.getTime()) ? startDate : prev;
        })();
    const deltaMonths = Math.max(0, monthDiff(prevDate, targetDate));
    // Cap gaps to avoid large vertical spaces
    const gapPx = Math.max(2, Math.min(18, deltaMonths * baseGapPxPerMonth));
    item.style.marginTop = idx === 0 ? '0px' : gapPx + 'px';

    // Inject Month Year label inside the card
    const card = item.querySelector('.timeline-card');
    if (card && !card.querySelector('.timeline-date')) {
      const monthYear = targetDate.toLocaleString(undefined, { month: 'short', year: 'numeric' });
      const dateChip = document.createElement('span');
      dateChip.className = 'timeline-date';
      dateChip.textContent = monthYear;
      card.prepend(dateChip);
    }
  });
})();


