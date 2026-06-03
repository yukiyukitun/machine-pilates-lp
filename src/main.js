import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Smooth Scroll (Lenis)
  const lenis = initSmoothScroll();

  // 2. Set Background Images from Data Attributes
  setupBgImages();

  // 3. Setup Split Counter Loader & Trigger Hero Animation
  setupLoaderAndHero(lenis);

  // 4. Fixed Header scroll trigger
  setupHeaderScroll();

  // 5. Trend Mobile Hamburger Overlay
  setupMobileMenu();

  // 6. Setup GSAP & ScrollTrigger Animations
  setupGSAPAnimations(lenis);

  // 7. Handle Contact Form Submission with Luxury Response
  setupContactForm();

  // 8. Setup Before-After interactive comparison slider
  setupComparisonSlider();

  // 9. Setup FAQ Accordion with smooth GSAP animations
  setupAccordion();

  // 10. Setup AI Chatbot Widget (auto-responder)
  setupChatbot(lenis);
});

/**
 * 1. Lenis Smooth Scroll Initialization
 */
function initSmoothScroll() {
  if (typeof Lenis === 'undefined') {
    console.warn('Lenis is not loaded. Falling back to default scroll.');
    return null;
  }

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Scroll to anchor links smoothly using Lenis
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        lenis.scrollTo(targetEl, { offset: -90 });
      }
    });
  });

  return lenis;
}

/**
 * 2. Background Image Binder (js-bg-img)
 */
function setupBgImages() {
  const bgElements = document.querySelectorAll('.js-bg-img');
  bgElements.forEach(el => {
    const src = el.getAttribute('data-d1x');
    if (src) {
      el.style.backgroundImage = `url(${src})`;
    }
  });
}

/**
 * 3. Fixed Header scroll trigger
 */
function setupHeaderScroll() {
  const header = document.getElementById('js-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/**
 * 4. Split Panel Counter Loader (000 -> 100)
 */
function setupLoaderAndHero(lenis) {
  const loader = document.getElementById('js-loader');
  const counterNum = document.getElementById('js-loader-num');
  const loaderLine = document.querySelector('.c-loader__line line');
  
  if (!loader) {
    // If loader is missing, play hero directly
    playHeroAnimation();
    return;
  }

  // Force scroll to top immediately to prevent broken layout on refresh
  window.scrollTo(0, 0);

  // Prevent scroll during loading
  if (lenis) lenis.stop();
  document.body.style.overflow = 'hidden';

  let count = 0;
  const duration = 1600; // Counter takes 1.6s
  const interval = 16;
  const step = 100 / (duration / interval);

  const timer = setInterval(() => {
    count += step;
    if (count >= 100) {
      count = 100;
      clearInterval(timer);
      completeLoading(loader, lenis);
    }
    
    // Counter text formatter
    const formattedNum = String(Math.floor(count)).padStart(3, '0');
    if (counterNum) counterNum.textContent = formattedNum;

    // Line drawing progress
    if (loaderLine) {
      const offset = 200 - (count / 100) * 200;
      loaderLine.style.strokeDashoffset = offset;
    }
  }, interval);

  // Safety Unlock Timer (4s max fallback)
  setTimeout(() => {
    if (loader && !loader.classList.contains('is-loaded')) {
      clearInterval(timer);
      completeLoading(loader, lenis);
    }
  }, 4000);
}

function completeLoading(loader, lenis) {
  loader.classList.add('is-loaded');
  
  // Re-enable scrolling
  if (lenis) lenis.start();
  document.body.style.overflow = '';

  // Trigger Hero reveal animation
  playHeroAnimation();

  // Refresh ScrollTrigger positions once loader panels open
  setTimeout(() => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }, 1200);
}

/**
 * 5. Hero Reveal GSAP Animation
 */
function playHeroAnimation() {
  if (typeof gsap === 'undefined') return;

  const tl = gsap.timeline();

  // 1. Reveal title lines upwards sequentially
  tl.to('.c-hero__title-line span', {
    y: 0,
    duration: 1.5,
    ease: 'power4.out',
    stagger: 0.18
  });

  // 2. Fade in subtitle, ja translation, deco labels and scroll hint
  tl.to(
    ['.c-hero__subtitle-ja', '.c-hero__subtitle-en', '.c-hero__deco', '.c-hero__scroll-hint'],
    {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power3.out',
      stagger: 0.12
    },
    '-=0.9'
  );
}

/**
 * 6. Mobile Menu Hamburger Overlay Controller
 */
function setupMobileMenu() {
  const toggleBtn = document.getElementById('js-toggle-menu');
  const nav = document.getElementById('js-nav');
  const overlay = document.getElementById('js-overlay');
  const navLinks = document.querySelectorAll('.js-nav-link');

  if (!toggleBtn || !nav || !overlay) return;

  const toggleMenu = () => {
    const isActive = toggleBtn.classList.toggle('is-active');
    nav.classList.toggle('is-active', isActive);
    overlay.classList.toggle('is-active', isActive);
    document.body.style.overflow = isActive ? 'hidden' : '';

    // Switch text indicator
    const textEl = toggleBtn.querySelector('div:first-child');
    if (textEl) {
      textEl.textContent = isActive ? 'Close' : 'Menu';
    }
  };

  const closeMenu = () => {
    toggleBtn.classList.remove('is-active');
    nav.classList.remove('is-active');
    overlay.classList.remove('is-active');
    document.body.style.overflow = '';

    const textEl = toggleBtn.querySelector('div:first-child');
    if (textEl) {
      textEl.textContent = 'Menu';
    }
  };

  toggleBtn.addEventListener('click', toggleMenu);
  overlay.addEventListener('click', closeMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Support clicking background workspace to close
  nav.addEventListener('click', (e) => {
    if (e.target === nav || e.target.classList.contains('c-navigation') || e.target.classList.contains('c-navigation__menus')) {
      closeMenu();
    }
  });
}

/**
 * 7. GSAP & ScrollTrigger Interactions
 */
function setupGSAPAnimations(lenis) {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('GSAP or ScrollTrigger not loaded. Applying fallback reveal observers.');
    setupScrollRevealFallback();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Fade-up animation for all headers and content elements
  const revealElements = document.querySelectorAll('.js-iv, .u-fade');
  revealElements.forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, y: 35 },
      {
        opacity: 1,
        y: 0,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // Staggered Title text slide reveal
  const sectionTitles = document.querySelectorAll('.p-home-about__title, .p-home-news__headline');
  sectionTitles.forEach(title => {
    gsap.fromTo(title,
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 1.3,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: title,
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      }
    );
  });

  // Image mask slide reveal synced with zoom scaling
  const maskedImages = document.querySelectorAll('.mask-img');
  maskedImages.forEach(mask => {
    const img = mask.querySelector('img, .js-bg-img');
    
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: mask,
        start: 'top 86%',
        toggleActions: 'play none none none'
      }
    });

    tl.call(() => {
      mask.classList.add('is-visible');
    });

    if (img) {
      tl.fromTo(img,
        { scale: 1.18 },
        { scale: 1, duration: 1.8, ease: 'power2.out' },
        0
      );
    }
  });

  // Synchronized smooth parallax using GSAP scrubbing
  const plxImages = document.querySelectorAll('.js-plximg, .js-plximg__large');
  plxImages.forEach(el => {
    const img = el.querySelector('.js-bg-img, .img2');
    if (!img) return;

    const isLarge = el.classList.contains('js-plximg__large');
    const plxRange = isLarge ? 80 : 35;

    // Responsive lock: bypass parallax transform on touch mobile/tablet devices
    if (window.innerWidth > 768) {
      gsap.fromTo(img,
        { y: -plxRange },
        {
          y: plxRange,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    }
  });

  // --- Lesson Flow Scroll-linked interactive animations ---
  const flowCards = document.querySelectorAll('.c-flow__step-card');
  const flowImgs = document.querySelectorAll('.c-flow__img-item');
  const slidesWrap = document.querySelector('.c-flow__slides-wrap');

  if (window.innerWidth > 768) {
    // PC Viewport: 2-column sticky pin & image crossfade
    if (flowCards.length > 0 && flowImgs.length > 0 && document.querySelector('.c-flow__wrapper')) {
      ScrollTrigger.create({
        trigger: '.c-flow__wrapper',
        start: 'top top+=95',
        end: 'bottom bottom-=200',
        pin: '.c-flow__sticky',
        scrub: true,
        pinSpacing: true
      });

      flowCards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => activateFlowStep(index),
          onEnterBack: () => activateFlowStep(index),
        });
      });

      function activateFlowStep(index) {
        flowImgs.forEach((img, i) => {
          if (i === index) {
            img.classList.add('is-active');
          } else {
            img.classList.remove('is-active');
          }
        });
      }
    }
  } else {
    // Mobile Viewport: Staggered elegant fade-in timeline
    const flowItems = document.querySelectorAll('.c-flow__vertical-item');
    flowItems.forEach(item => {
      gsap.fromTo(item,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 86%',
            toggleActions: 'play none none none'
          }
        }
      );
    });
  }
}

/**
 * Fallback IntersectionObserver for scroll reveals (safety measure)
 */
function setupScrollRevealFallback() {
  const elements = document.querySelectorAll('.js-iv, .u-fade, .mask-img');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  elements.forEach(el => observer.observe(el));
}

/**
 * 8. Lead Booking Form Luxury Result
 */
function setupContactForm() {
  const form = document.getElementById('js-contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;

    const wrap = document.getElementById('contact');
    if (wrap) {
      wrap.style.transition = 'opacity 0.5s ease';
      wrap.style.opacity = '0';
      
      setTimeout(() => {
        wrap.innerHTML = `
          <div style="padding: 60px 20px; text-align: center; font-family: var(--font-serif); animation: hero-fade-in 1.2s ease forwards;">
            <span style="font-size: 3rem; color: var(--accent-gold); display: block; margin-bottom: 24px;">✓</span>
            <h3 style="font-size: 1.6rem; margin-bottom: 20px; color: var(--text-main); font-weight: 300;">体験レッスンのご予約、ありがとうございます。</h3>
            <p style="font-size: 0.9rem; color: var(--text-sub); line-height: 2; max-width: 550px; margin: 0 auto; font-family: var(--font-sans);">
              ${name}様、体験レッスンのお申し込みを受け付けました。<br>
              ご登録いただいたメールアドレス（${email}）へ、24時間以内に日程調整のご連絡をお送りいたします。今しばらくお待ちくださいませ。
            </p>
            <div style="margin-top: 40px;">
              <a href="#" onclick="window.location.reload(); return false;" class="c-button">
                <span class="c-button__text">トップへ戻る</span>
              </a>
            </div>
          </div>
        `;
        wrap.style.opacity = '1';
      }, 500);
    }
  });
}

/**
 * 8. Before-After interactive comparison slider
 */
function setupComparisonSlider() {
  const container = document.querySelector('.c-comparison');
  const beforeImg = document.getElementById('js-comparison-before');
  const handle = document.getElementById('js-comparison-handle');

  if (!container || !beforeImg || !handle) return;

  let isDragging = false;

  const updateSlider = (clientX) => {
    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;

    // Boundary constraints (0% to 100%)
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;

    // Update clipping path & handle position
    beforeImg.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
    handle.style.left = `${percentage}%`;
  };

  const startDrag = (e) => {
    isDragging = true;
    updateSlider(e.clientX || (e.touches && e.touches[0].clientX));
  };

  const drag = (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX || (e.touches && e.touches[0].clientX));
  };

  const stopDrag = () => {
    isDragging = false;
  };

  // Desktop events
  handle.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', drag);
  window.addEventListener('mouseup', stopDrag);

  // Mobile / Tablet touch events
  handle.addEventListener('touchstart', startDrag, { passive: true });
  window.addEventListener('touchmove', drag, { passive: false });
  window.addEventListener('touchend', stopDrag);
  
  // Click support on slider container
  container.addEventListener('click', (e) => {
    if (e.target.closest('#js-comparison-handle')) return;
    updateSlider(e.clientX);
  });
}

/**
 * 9. Setup FAQ Accordion with smooth GSAP animations
 */
function setupAccordion() {
  const accordions = document.querySelectorAll('.js-accordion');
  if (accordions.length === 0) return;

  accordions.forEach(item => {
    const question = item.querySelector('.c-post__question');
    const answer = item.querySelector('.c-post__answer');
    const icon = item.querySelector('.c-post__icon');

    if (!question || !answer) return;

    let isOpen = false;
    const hasGsap = typeof gsap !== 'undefined';

    question.addEventListener('click', () => {
      isOpen = !isOpen;
      
      if (isOpen) {
        item.classList.add('is-open');
        if (hasGsap) {
          gsap.killTweensOf(answer);
          gsap.fromTo(answer, 
            { height: 0, opacity: 0 },
            { height: 'auto', opacity: 1, duration: 0.45, ease: 'power2.out' }
          );
          gsap.to(icon, { rotate: 45, duration: 0.45, ease: 'power2.out' });
        } else {
          answer.style.height = 'auto';
          answer.style.opacity = '1';
          icon.style.transform = 'rotate(45deg)';
        }
      } else {
        item.classList.remove('is-open');
        if (hasGsap) {
          gsap.killTweensOf(answer);
          gsap.to(answer, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut' });
          gsap.to(icon, { rotate: 0, duration: 0.35, ease: 'power2.inOut' });
        } else {
          answer.style.height = '0';
          answer.style.opacity = '0';
          icon.style.transform = 'rotate(0deg)';
        }
      }
    });
  });
}

/**
 * 10. Setup AI Chatbot Widget (auto-responder)
 */
function setupChatbot(lenis) {
  const chatbot = document.getElementById('js-chatbot');
  const toggleBtn = document.getElementById('js-chatbot-toggle');
  const closeBtn = document.getElementById('js-chatbot-close');
  const windowEl = document.getElementById('js-chatbot-window');
  const messagesContainer = document.getElementById('js-chatbot-messages');
  const optionsContainer = document.getElementById('js-chatbot-options');
  const badge = toggleBtn ? toggleBtn.querySelector('.c-chatbot__toggle-badge') : null;

  if (!chatbot || !toggleBtn || !closeBtn || !windowEl || !messagesContainer) return;

  // Toggle chatbot window
  toggleBtn.addEventListener('click', () => {
    const isActive = windowEl.classList.toggle('is-active');
    windowEl.setAttribute('aria-hidden', !isActive);
    if (isActive) {
      if (badge) badge.style.display = 'none'; // hide unread badge
      
      // Force scroll to bottom on open to ensure greeting message is fully visible
      setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }, 100);
    }
  });

  closeBtn.addEventListener('click', () => {
    windowEl.classList.remove('is-active');
    windowEl.setAttribute('aria-hidden', 'true');
  });

  // Response database
  const responses = {
    price: {
      user: '体験レッスンの料金は？',
      bot: '体験レッスンは通常8,800円（税込）のところ、現在キャンペーン中のため**3,300円（税込）**でご受講いただけます。<br><br>さらに、体験レッスン当日にご入会いただいた場合、**入会金と事務手数料（計14,300円）が0円**になり、体験料3,300円も実質無料（全額キャッシュバック）となります！'
    },
    hard: {
      user: '体が硬くても大丈夫？',
      bot: 'はい、体が硬い方にこそマシンピラティスは非常におすすめです！<br><br>「リフォーマー」というピラティスマシンに搭載されたスプリング（バネ）がお身体の動きを適切にサポートし、関節の可動域を広げます。また、完全個室でインストラクターがマンツーマンで指導するため、周りの目を気にせずご自身のペースで安全に進められます。'
    },
    reserve: {
      user: '予約方法を知りたい',
      bot: '体験レッスンのご予約は、本ページの最下部にある**「体験予約フォーム」**から、ご希望日時とお名前等を入力して簡単に送信いただけます。<br><br>また、**「公式LINE」**からも24時間ご予約・事前のご相談が可能です。公式LINEでのご予約をご希望の場合は、メニューバナーから友だち追加を行ってください。'
    },
    tatami: {
      user: 'なぜ畳（和モダン）なの？',
      bot: '「透 - TOU -」では、凛とした和の美意識を感じられる畳敷きのプライベート空間をご用意しています。<br><br>畳が持つい草 of 香りにはリラックス効果があり、脳を落ち着かせ、呼吸を深くする効果があります。伝統的な日本の静寂の中で、慌ただしい日常を忘れ、自分自身の身体と静かに向き合う時間をお過ごしください。'
    }
  };

  // Add messages helper
  const addMessage = (text, sender = 'bot') => {
    const msgEl = document.createElement('div');
    msgEl.className = `c-chatbot__msg c-chatbot__msg--${sender}`;
    
    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'c-chatbot__bubble';
    bubbleEl.innerHTML = text;
    
    msgEl.appendChild(bubbleEl);
    messagesContainer.appendChild(msgEl);
    
    // Auto scroll bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  };

  // Add typing indicator helper
  const addTypingIndicator = () => {
    const typingEl = document.createElement('div');
    typingEl.className = 'c-chatbot__typing';
    typingEl.id = 'js-chatbot-typing';
    typingEl.innerHTML = '<span></span><span></span><span></span>';
    messagesContainer.appendChild(typingEl);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return typingEl;
  };

  const removeTypingIndicator = () => {
    const typingEl = document.getElementById('js-chatbot-typing');
    if (typingEl) typingEl.remove();
  };

  // Common Question handler
  const handleUserQuestion = (value) => {
    const qa = responses[value];
    if (!qa) return;

    // Temporarily disable options to prevent rapid clicks
    if (optionsContainer) optionsContainer.style.pointerEvents = 'none';
    messagesContainer.style.pointerEvents = 'none';

    // 1. User message shows immediately
    addMessage(qa.user, 'user');

    // 2. Typing indicator shows after a brief delay
    setTimeout(() => {
      addTypingIndicator();

      // 3. Bot response replaces indicator
      setTimeout(() => {
        removeTypingIndicator();
        addMessage(qa.bot, 'bot');
        
        // Extra helpful prompt with booking buttons inside chat
        if (value === 'reserve' || value === 'price') {
          setTimeout(() => {
            addMessage('よろしければ、以下から体験予約に進んでいただけます。', 'bot');
            
            const actionEl = document.createElement('div');
            actionEl.className = 'c-chatbot__msg c-chatbot__msg--bot';
            actionEl.innerHTML = `
              <div class="c-chatbot__bubble" style="background-color: transparent; border: none; padding: 0; box-shadow: none;">
                <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px;">
                  <a href="#contact" class="c-chatbot__opt-btn" style="text-align: center; background-color: var(--accent-gold); color: #fff; border-color: var(--accent-gold);">フォーム予約へ</a>
                  <a href="https://line.me" target="_blank" rel="noopener noreferrer" class="c-chatbot__opt-btn" style="text-align: center; border-color: #62b58f; color: #32865d;">LINEで相談・予約</a>
                </div>
              </div>
            `;
            messagesContainer.appendChild(actionEl);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            
            // Add click listeners to inner chatbot link
            actionEl.querySelectorAll('a[href^="#"]').forEach(link => {
              link.addEventListener('click', (ev) => {
                ev.preventDefault();
                windowEl.classList.remove('is-active');
                const target = document.querySelector(link.getAttribute('href'));
                if (target && lenis) {
                  lenis.scrollTo(target, { offset: -90 });
                }
              });
            });
          }, 600);
        }

        // Re-enable options
        if (optionsContainer) optionsContainer.style.pointerEvents = '';
        messagesContainer.style.pointerEvents = '';
      }, 1200);
    }, 400);
  };

  // Handle options Container clicks (if exists)
  if (optionsContainer) {
    optionsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.c-chatbot__opt-btn');
      if (!btn) return;
      const value = btn.getAttribute('data-value');
      handleUserQuestion(value);
    });
  }

  // Handle inline choices click (which reside inside messagesContainer)
  messagesContainer.addEventListener('click', (e) => {
    const btn = e.target.closest('.c-chatbot__inline-opt');
    if (!btn) return;
    const value = btn.getAttribute('data-value');
    handleUserQuestion(value);
  });

  // Handle custom text input & prevent default form submission reload
  const chatbotForm = document.getElementById('js-chatbot-form');
  const chatbotInput = document.getElementById('js-chatbot-input');

  if (chatbotForm && chatbotInput) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = chatbotInput.value.trim();
      if (!query) return;

      // 1. Show user input message immediately
      addMessage(query, 'user');
      chatbotInput.value = '';

      // Temporarily disable form elements during bot response
      chatbotInput.disabled = true;
      const submitBtn = chatbotForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      // 2. Typing indicator shows after a brief delay
      setTimeout(() => {
        addTypingIndicator();

        // 3. Bot response replaces indicator
        setTimeout(() => {
          removeTypingIndicator();

          // Simple keyword classification matching
          let replyText = 'ご質問ありがとうございます。<br>現在、自動応答にてサポートしております。お身体の状況に合わせた個別のご案内や空き枠状況は、公式LINEまたは体験予約フォームよりお気軽にお問い合わせください。';
          let matchedKey = null;

          if (query.includes('料金') || query.includes('価格') || query.includes('費用') || query.includes('いくら') || query.includes('安') || query.includes('キャンペーン') || query.includes('お金') || query.includes('コース')) {
            matchedKey = 'price';
          } else if (query.includes('硬') || query.includes('からだ') || query.includes('初心者') || query.includes('運動') || query.includes('苦手') || query.includes('体力') || query.includes('痛') || query.includes('歪み')) {
            matchedKey = 'hard';
          } else if (query.includes('予約') || query.includes('体験') || query.includes('日程') || query.includes('申') || query.includes('連絡') || query.includes('空き')) {
            matchedKey = 'reserve';
          } else if (query.includes('畳') || query.includes('和') || query.includes('和風') || query.includes('和モダン') || query.includes('空間') || query.includes('理由') || query.includes('個室')) {
            matchedKey = 'tatami';
          }

          if (matchedKey) {
            replyText = responses[matchedKey].bot;
          }

          addMessage(replyText, 'bot');

          // Extra booking or support prompts
          setTimeout(() => {
            let actionHtml = `
              <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px;">
                <a href="#contact" class="c-chatbot__opt-btn" style="text-align: center; background-color: var(--accent-gold); color: #fff; border-color: var(--accent-gold);">体験予約フォームへ</a>
                <a href="https://line.me" target="_blank" rel="noopener noreferrer" class="c-chatbot__opt-btn" style="text-align: center; border-color: #62b58f; color: #32865d;">LINEで相談・質問</a>
              </div>
            `;

            if (matchedKey === 'price' || matchedKey === 'reserve') {
              addMessage('よろしければ、以下から体験予約に進んでいただけます。', 'bot');
              actionHtml = `
                <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px;">
                  <a href="#contact" class="c-chatbot__opt-btn" style="text-align: center; background-color: var(--accent-gold); color: #fff; border-color: var(--accent-gold);">フォーム予約へ</a>
                  <a href="https://line.me" target="_blank" rel="noopener noreferrer" class="c-chatbot__opt-btn" style="text-align: center; border-color: #62b58f; color: #32865d;">LINEで相談・予約</a>
                </div>
              `;
            } else if (matchedKey === 'hard' || matchedKey === 'tatami') {
              actionHtml = `
                <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 5px;">
                  <a href="#contact" class="c-chatbot__opt-btn" style="text-align: center; background-color: var(--accent-gold); color: #fff; border-color: var(--accent-gold);">体験レッスンを予約する</a>
                  <a href="https://line.me" target="_blank" rel="noopener noreferrer" class="c-chatbot__opt-btn" style="text-align: center; border-color: #62b58f; color: #32865d;">LINEで相談する</a>
                </div>
              `;
            }

            const actionEl = document.createElement('div');
            actionEl.className = 'c-chatbot__msg c-chatbot__msg--bot';
            actionEl.innerHTML = `
              <div class="c-chatbot__bubble" style="background-color: transparent; border: none; padding: 0; box-shadow: none;">
                ${actionHtml}
              </div>
            `;
            messagesContainer.appendChild(actionEl);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;

            actionEl.querySelectorAll('a[href^="#"]').forEach(link => {
              link.addEventListener('click', (ev) => {
                ev.preventDefault();
                windowEl.classList.remove('is-active');
                const target = document.querySelector(link.getAttribute('href'));
                if (target && lenis) {
                  lenis.scrollTo(target, { offset: -90 });
                }
              });
            });
          }, 600);

          // Re-enable form elements and refocus
          chatbotInput.disabled = false;
          if (submitBtn) submitBtn.disabled = false;
          chatbotInput.focus();
        }, 1200);
      }, 400);
    });
  }
}
