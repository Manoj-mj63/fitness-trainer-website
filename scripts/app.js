/* ==========================================================
   FitConnect — app.js
   Handles: data, rendering, sticky nav + active link,
   mobile menu, trainer/workout rendering, filtering,
   booking modal + validation, session clock.
   ========================================================== */

/* ---------- Data ---------- */
const TRAINERS = [
  { name: 'Alex Johnson', specialty: 'Strength Training', rating: 4.2, reviews: 118, img: 'images/trainer-alex-johnson.svg', status: 'online' },
  { name: 'Maria Santos', specialty: 'HIIT & Conditioning', rating: 4.8, reviews: 203, img: 'images/trainer-maria-santos.svg', status: 'online' },
  { name: 'David Kim', specialty: 'Powerlifting', rating: 4.6, reviews: 87, img: 'images/trainer-david-kim.svg', status: 'limited' },
  { name: 'Priya Patel', specialty: 'Yoga & Mobility', rating: 4.9, reviews: 256, img: 'images/trainer-priya-patel.svg', status: 'online' },
  { name: 'Marcus Webb', specialty: 'Bodybuilding', rating: 4.3, reviews: 64, img: 'images/trainer-marcus-webb.svg', status: 'limited' },
  { name: 'Sofia Rossi', specialty: 'Functional Fitness', rating: 4.7, reviews: 142, img: 'images/trainer-sofia-rossi.svg', status: 'online' },
];

const WORKOUTS = [
  { title: 'Foundations: Full Body', level: 'beginner', desc: 'A four-week base-building plan covering all major movement patterns.', weeks: 4, sessions: '3/wk' },
  { title: 'Couch to Strong', level: 'beginner', desc: 'Bodyweight-first program for anyone starting completely from zero.', weeks: 6, sessions: '3/wk' },
  { title: 'Mobility Reset', level: 'beginner', desc: 'Daily 15-minute mobility flows to undo a desk-bound week.', weeks: 3, sessions: '6/wk' },
  { title: 'Heavy Iron Block', level: 'advanced', desc: 'A strength-focused block built around the big three lifts.', weeks: 8, sessions: '4/wk' },
  { title: 'Metabolic Conditioning', level: 'advanced', desc: 'High-intensity circuits designed to push your conditioning ceiling.', weeks: 5, sessions: '5/wk' },
  { title: 'Hypertrophy Split', level: 'advanced', desc: 'A five-day body-part split for serious muscle growth.', weeks: 10, sessions: '5/wk' },
];

/* ---------- Render: trainers ---------- */
function renderTrainers() {
  const grid = document.getElementById('trainer-grid');
  grid.innerHTML = TRAINERS.map(t => `
    <article class="trainer-card">
      <div class="trainer-img">
        <img src="${t.img}" alt="${t.name}, ${t.specialty} trainer" loading="lazy">
        <span class="badge ${t.status === 'online' ? 'online' : 'limited'}">
          ${t.status === 'online' ? 'Online Available' : 'Limited Slots'}
        </span>
      </div>
      <div class="trainer-info">
        <h3>${t.name}</h3>
        <p class="specialty">${t.specialty}</p>
        <div class="rating">
          <span class="stars">${'★'.repeat(Math.round(t.rating))}${'☆'.repeat(5 - Math.round(t.rating))}</span>
          <span class="rating-num">${t.rating.toFixed(1)} · ${t.reviews} sessions</span>
        </div>
        <button class="btn btn-outline book-btn" data-open-modal data-trainer="${t.name}">View Schedule</button>
      </div>
    </article>
  `).join('');
}

/* ---------- Render: workouts ---------- */
function renderWorkouts(filter = 'all') {
  const list = document.getElementById('workout-plans');
  const items = WORKOUTS.filter(w => filter === 'all' || w.level === filter);
  list.innerHTML = items.map(w => `
    <article class="workout-card" data-level="${w.level}">
      <div class="workout-card-head">
        <h3>${w.title}</h3>
        <span class="level-tag ${w.level}">${w.level}</span>
      </div>
      <p class="workout-desc">${w.desc}</p>
      <div class="workout-meta">
        <span>${w.weeks} weeks</span>
        <span>${w.sessions}</span>
      </div>
    </article>
  `).join('');
}

/* ---------- Sticky nav: active link on scroll ---------- */
function initScrollSpy() {
  const sections = ['home', 'trainers', 'workouts', 'pricing'].map(id => document.getElementById(id));
  const links = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => s && observer.observe(s));
}

/* ---------- Mobile hamburger menu ---------- */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    hamburger.classList.toggle('is-open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Smooth scroll for data-scroll buttons ---------- */
function initScrollButtons() {
  document.querySelectorAll('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ---------- Workout filtering ---------- */
function initWorkoutFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      button.classList.add('active');
      renderWorkouts(button.dataset.filter);
    });
  });
}

/* ---------- Booking modal ---------- */
function initBookingModal() {
  const modal = document.getElementById('booking-modal');
  const closeBtn = document.getElementById('close-modal');
  const successCloseBtn = document.getElementById('success-close');
  const form = document.getElementById('booking-form');
  const successView = document.getElementById('modal-success');
  const trainerLabel = document.getElementById('modal-trainer-name');
  const dateInput = document.getElementById('session-date');
  const timeSlotsWrap = document.getElementById('time-slots');
  let selectedTime = null;

  // Restrict date picker to today and later
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);

  function openModal(trainerName) {
    trainerLabel.textContent = trainerName ? `with ${trainerName}` : 'with any available trainer';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    resetForm();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }

  function resetForm() {
    form.hidden = false;
    successView.hidden = true;
    form.reset();
    selectedTime = null;
    timeSlotsWrap.querySelectorAll('.time-btn').forEach(b => b.classList.remove('selected'));
    clearErrors();
  }

  function clearErrors() {
    document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
    document.querySelectorAll('input.invalid').forEach(i => i.classList.remove('invalid'));
  }

  // Open triggers
  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.trainer));
  });

  closeBtn.addEventListener('click', closeModal);
  successCloseBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  // Time slot selection
  timeSlotsWrap.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      timeSlotsWrap.querySelectorAll('.time-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedTime = btn.textContent;
      document.getElementById('error-time').textContent = '';
    });
  });

  // Form validation + submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();
    let valid = true;

    const nameInput = document.getElementById('client-name');
    if (!nameInput.value.trim()) {
      document.getElementById('error-name').textContent = 'Please enter your name.';
      nameInput.classList.add('invalid');
      valid = false;
    }

    if (!dateInput.value) {
      document.getElementById('error-date').textContent = 'Please select a date.';
      dateInput.classList.add('invalid');
      valid = false;
    } else if (dateInput.value < today) {
      document.getElementById('error-date').textContent = 'Choose today or a future date.';
      dateInput.classList.add('invalid');
      valid = false;
    }

    if (!selectedTime) {
      document.getElementById('error-time').textContent = 'Please pick a time slot.';
      valid = false;
    }

    if (!valid) return;

    const formattedDate = new Date(dateInput.value + 'T00:00:00').toLocaleDateString(undefined, {
      weekday: 'long', month: 'long', day: 'numeric'
    });
    document.getElementById('success-detail').textContent =
      `${formattedDate} at ${selectedTime}. We'll send a reminder before your session.`;

    form.hidden = true;
    successView.hidden = false;
  });
}

/* ---------- Signature element: live session clock ---------- */
function initSessionClock() {
  const el = document.getElementById('clock-digits');
  if (!el) return;
  let totalSeconds = 41 * 60 + 12; // ambient starting point

  function pad(n) { return String(n).padStart(2, '0'); }
  function render() {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  render();
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    setInterval(() => {
      totalSeconds += 1;
      render();
    }, 1000);
  }
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderTrainers();
  renderWorkouts();
  initScrollSpy();
  initMobileMenu();
  initScrollButtons();
  initWorkoutFilter();
  initBookingModal();
  initSessionClock();
});
