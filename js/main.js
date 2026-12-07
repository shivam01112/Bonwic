/* Bonwic landing page – plain JavaScript, no extra libraries
   (Bootstrap's bundle only powers the mobile menu and FAQ accordion). */

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- 1. Header shadow + reading progress bar ---------- */
  const header = $('.site-header');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    header.style.setProperty('--progress', max > 0 ? window.scrollY / max : 0);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Highlight the nav link for the section in view ---------- */
  const navLinks = $$('.main-nav a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((a) => {
    const section = $(a.getAttribute('href'));
    if (section) sectionObserver.observe(section);
  });

  /* ---------- 3. Reveal blocks as they scroll into view ---------- */
  const revealTargets = $$('.section-head, .p-card, .o-half, .inline-cta, .work-item, .r-card, .phases li, .faq, .help-card');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 70 + 'ms'; // small stagger for items in a row
    revealObserver.observe(el);
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 4a. Hero: rotate the last word of the headline ---------- */
  const words = $$('.rotator > span');
  if (words.length && !reduceMotion) {
    let current = 0;
    setInterval(() => {
      const prev = words[current];
      current = (current + 1) % words.length;
      prev.classList.replace('is-active', 'is-leaving');
      words[current].classList.add('is-active');
      setTimeout(() => prev.classList.remove('is-leaving'), 500);
    }, 2400);
  }

  /* ---------- 4b. Hero: the big split O drifts gently with the mouse ---------- */
  const hero = $('.hero');
  const heroMark = $('.hero-mark');
  if (heroMark && !reduceMotion) {
    hero.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      heroMark.style.setProperty('--mx', x + 'px');
      heroMark.style.setProperty('--my', y + 'px');
    });
  }

  /* ---------- 4c. Problem cards: tap to split open (hover does it on desktop via CSS) ---------- */
  const problemCards = $$('.p-card:not(.p-ask)');
  problemCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a')) return; // let the card's own button work
      const willOpen = !card.classList.contains('is-open');
      problemCards.forEach((c) => c.classList.remove('is-open'));
      card.classList.toggle('is-open', willOpen);
    });
  });

  /* ---------- 4d. How it works: the line fills (and the O travels) as you scroll ---------- */
  const track = $('.track');
  const trackSteps = $$('.track-steps li');
  const updateTrack = () => {
    const box = track.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the track enters the lower part of the screen, 1 by the time it reaches the upper third
    const p = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - box.top) / (vh * 0.5)));
    track.style.setProperty('--p', p.toFixed(3));
    trackSteps.forEach((li, i) => li.classList.toggle('is-on', p >= i / trackSteps.length));
  };
  window.addEventListener('scroll', updateTrack, { passive: true });
  window.addEventListener('resize', updateTrack);
  updateTrack();

  /* ---------- 5. Two-step audit form ---------- */
  const form = $('[data-form="hero"]');
  const steps = $$('.step', form);
  const stepLabel = $('[data-step-label]');
  const stepBar = $('.step-bar span');
  const siteInput = $('#f-site');
  const noSite = $('#f-nosite');

  const goToStep = (name) => {
    steps.forEach((s) => s.classList.toggle('is-active', s.dataset.step === name));
    stepLabel.textContent = name === '1' ? '1' : '2';
    stepBar.style.width = name === '1' ? '50%' : '100%';
    const first = $('.step.is-active input:not([disabled])', form) || $('.step.is-active', form);
    if (first) first.focus({ preventScroll: true });
  };

  const showError = (stepEl, message, field) => {
    $('.form-error', stepEl).textContent = message;
    if (field) {
      field.classList.add('is-invalid');
      field.focus();
    }
  };
  const clearErrors = (stepEl) => {
    $('.form-error', stepEl).textContent = '';
    $$('.is-invalid', stepEl).forEach((f) => f.classList.remove('is-invalid'));
  };

  // Indian mobile numbers: 10 digits starting with 6–9
  const isValidPhone = (v) => /^[6-9]\d{9}$/.test(v);
  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  noSite.addEventListener('change', () => {
    siteInput.disabled = noSite.checked;
    if (noSite.checked) siteInput.value = '';
  });

  // Keep only digits in phone fields as the user types
  $$('input[type="tel"]').forEach((input) => {
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, '').slice(0, 10); });
  });

  $('[data-next]', form).addEventListener('click', () => {
    const stepEl = steps[0];
    clearErrors(stepEl);
    if (!siteInput.value.trim() && !noSite.checked) {
      return showError(stepEl, 'Add your website, or tick "I don\'t have a website yet".', siteInput);
    }
    goToStep('2');
  });

  $('[data-back]', form).addEventListener('click', () => goToStep('1'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const stepEl = steps[1];
    clearErrors(stepEl);
    const name = $('#f-name').value.trim();
    const phone = $('#f-phone').value.trim();
    const email = $('#f-email').value.trim();

    if (!name) return showError(stepEl, 'Please tell us your name.', $('#f-name'));
    if (!isValidPhone(phone)) return showError(stepEl, 'Please enter a valid 10-digit mobile number.', $('#f-phone'));
    if (email && !isValidEmail(email)) return showError(stepEl, 'That email doesn\'t look right.', $('#f-email'));

    const data = new FormData(form);
    data.set('goals', data.getAll('goal').join(', '));
    submitLead('hero-audit', data);

    $('[data-name]', form).textContent = ', ' + name.split(' ')[0];
    goToStep('done');
    stepBar.style.width = '100%';
  });

  /* ---------- 6. "Audit this for me" buttons pre-fill the form ---------- */
  $$('[data-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chip = $(`input[name="goal"][value="${btn.dataset.goal}"]`, form);
      if (chip) chip.checked = true;
      if (!$('[data-step="done"]', form).classList.contains('is-active')) goToStep('1');
      $('#audit').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  /* ---------- 7. Short form in the closing section ---------- */
  const quick = $('[data-form="quick"]');
  quick.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = $('.form-error', quick);
    const nameEl = $('#q-name');
    const phoneEl = $('#q-phone');
    error.textContent = '';
    [nameEl, phoneEl].forEach((f) => f.classList.remove('is-invalid'));

    if (!nameEl.value.trim()) { nameEl.classList.add('is-invalid'); nameEl.focus(); error.textContent = 'Please tell us your name.'; return; }
    if (!isValidPhone(phoneEl.value.trim())) { phoneEl.classList.add('is-invalid'); phoneEl.focus(); error.textContent = 'Please enter a valid 10-digit mobile number.'; return; }

    submitLead('footer-audit', new FormData(quick));
    $('button[type="submit"]', quick).hidden = true;
    $('.form-done', quick).hidden = false;
  });

  /* Where a lead goes. No backend is part of this assignment, so this only
     records the event; in production it would POST to Bonwic's CRM or mail endpoint. */
  function submitLead(source, data) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'audit_request', form: source }); // for Google Analytics / Ads conversion tracking
    console.info('Lead captured (demo):', source, Object.fromEntries(data));
  }

  /* ---------- 8. Chat assistant (scripted: no AI, no server) ----------
     It answers common questions and can take a full audit request,
     which goes through the same submitLead() as the forms. */
  const chatEl = $('#chat');
  const chatBody = $('.chat-body', chatEl);
  const chatQuick = $('.chat-quick', chatEl);
  const chatForm = $('.chat-input', chatEl);
  const chatInput = $('input', chatForm);
  const chatToggle = $('.chat-toggle');
  const teaser = $('.chat-teaser');
  const PHONE = '+91-92204 47211';
  const WHATSAPP = 'https://wa.me/919220447211?text=Hi%2C%20I%27d%20like%20a%20free%20digital%20audit.';
  const MENU = ['Get a free audit', 'What services do you offer?', 'How much does it cost?', 'See your work', 'Talk to a person'];
  const GOALS = ['More leads', 'Google ranking', 'Better ad results', 'Social media growth', 'A new website', 'Brand refresh'];
  let state = 'menu';
  const lead = {};
  let started = false;

  const addMessage = (text, who, actions) => {
    const msg = document.createElement('div');
    msg.className = 'msg msg-' + who;
    msg.textContent = text; // textContent, so typed text can never inject HTML
    if (actions) {
      const box = document.createElement('div');
      box.className = 'msg-actions';
      actions.forEach((a) => {
        const el = document.createElement(a.href ? 'a' : 'button');
        el.innerHTML = `<i class="bi ${a.icon}"></i>`;
        el.append(a.label);
        if (a.href) {
          el.href = a.href;
          if (a.href.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; }
        } else {
          el.type = 'button';
          el.addEventListener('click', a.onClick);
        }
        box.append(el);
      });
      msg.append(box);
    }
    chatBody.append(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const setQuick = (options) => {
    chatQuick.innerHTML = '';
    (options || []).forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => userSays(label));
      chatQuick.append(b);
    });
  };

  // Show a short "typing…" bubble, then the bot's reply
  const botSays = (text, quick, actions) => new Promise((resolve) => {
    setQuick([]);
    const typing = document.createElement('div');
    typing.className = 'msg msg-bot';
    typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    chatBody.append(typing);
    chatBody.scrollTop = chatBody.scrollHeight;
    setTimeout(() => {
      typing.remove();
      addMessage(text, 'bot', actions);
      setQuick(quick);
      resolve();
    }, reduceMotion ? 0 : 550 + Math.min(text.length * 8, 700));
  });

  const contactActions = [
    { icon: 'bi-telephone', label: 'Call ' + PHONE, href: 'tel:+919220447211' },
    { icon: 'bi-whatsapp', label: 'WhatsApp us', href: WHATSAPP },
    { icon: 'bi-envelope', label: 'social@bonwic.com', href: 'mailto:social@bonwic.com' },
  ];

  const startAudit = async () => {
    state = 'site';
    await botSays('Great choice. What\'s your website address?', ['I don\'t have one yet']);
  };

  const showMenu = (text) => botSays(text || 'Anything else I can help with?', MENU);

  // Replies for the main menu, and simple keyword matching for typed questions
  const answer = async (text) => {
    const t = text.toLowerCase();
    if (/audit|free|review/.test(t)) return startAudit();
    if (/person|human|call|talk|phone|number|contact|whatsapp|address|where/.test(t)) {
      return botSays('You can reach our team in Dwarka, Delhi directly:', ['Get a free audit'], contactActions);
    }
    if (/service|offer|do you do|seo|ads|social|website|brand|app/.test(t)) {
      await botSays('We work in two halves. Performance: SEO, Pay Per Click & Google AdWords, Social Media Marketing, Email Marketing and Content Marketing.');
      return botSays('Creative: Website Design, Brand Building, Mobile App Design, Content Design & Development and Corporate Identity.', ['Get a free audit', 'Talk to a person']);
    }
    if (/cost|price|pricing|charge|budget|quote/.test(t)) {
      return botSays('Every business needs something different, so we quote after we understand your goals. The free audit is the quickest way to get a clear plan and a quote.', ['Get a free audit', 'Talk to a person']);
    }
    if (/work|portfolio|client|example/.test(t)) {
      return botSays('We\'ve designed for brands like Paingo, Biogel, Biocine, Travel Wizard and Inventta.', ['Get a free audit', 'Talk to a person'], [
        { icon: 'bi-grid', label: 'Show me the work', onClick: () => { closeChat(); $('#work').scrollIntoView({ behavior: 'smooth' }); } },
      ]);
    }
    return botSays('I\'m a simple assistant, so I might have missed that. Here\'s what I can help with:', MENU);
  };

  const userSays = async (text) => {
    text = text.trim();
    if (!text) return;
    addMessage(text, 'user');
    setQuick([]);

    switch (state) {
      case 'site':
        lead.website = /don't have|dont have|no website|none/i.test(text) ? '' : text;
        state = 'goal';
        return botSays(lead.website ? 'Got it. What do you want more of?' : 'No problem, we\'ll look at your Google and social presence instead. What do you want more of?', GOALS);
      case 'goal':
        lead.goals = text;
        state = 'name';
        return botSays('And what\'s your name?');
      case 'name':
        lead.name = text;
        state = 'phone';
        return botSays(`Thanks, ${text.split(' ')[0]}. What's the best number to call you on? (10-digit mobile)`);
      case 'phone': {
        const phone = text.replace(/\D/g, '').slice(-10);
        if (!isValidPhone(phone)) return botSays('That doesn\'t look like a 10-digit mobile number. Could you try again?');
        lead.phone = phone;
        const data = new FormData();
        Object.entries(lead).forEach(([k, v]) => data.set(k, v));
        submitLead('chatbot-audit', data);
        state = 'menu';
        await botSays(`Done! Your free audit request is in. Our team will call you on +91 ${phone}.`);
        return showMenu();
      }
      default:
        return answer(text);
    }
  };

  const openChat = () => {
    chatEl.hidden = false;
    chatToggle.setAttribute('aria-expanded', 'true');
    teaser.hidden = true;
    sessionStorage.setItem('bonwic-teaser', 'seen');
    if (!started) {
      started = true;
      botSays('Hi! I\'m the Bonwic assistant.').then(() => showMenu('What can I help you with today?'));
    }
    chatInput.focus();
  };
  const closeChat = () => {
    chatEl.hidden = true;
    chatToggle.setAttribute('aria-expanded', 'false');
    chatToggle.focus();
  };

  chatToggle.addEventListener('click', () => (chatEl.hidden ? openChat() : closeChat()));
  $('.chat-close', chatEl).addEventListener('click', closeChat);
  $$('[data-open-chat]').forEach((btn) => btn.addEventListener('click', openChat));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !chatEl.hidden) closeChat(); });
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    userSays(chatInput.value);
    chatInput.value = '';
  });

  // A small greeting bubble after a few seconds, once per visit
  $('.teaser-close').addEventListener('click', () => {
    teaser.hidden = true;
    sessionStorage.setItem('bonwic-teaser', 'seen');
  });
  if (!sessionStorage.getItem('bonwic-teaser')) {
    setTimeout(() => { if (chatEl.hidden) teaser.hidden = false; }, 7000);
  }

  /* ---------- 9. Footer year ---------- */
  $('[data-year]').textContent = new Date().getFullYear();
})();
