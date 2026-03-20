import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

type Stat = {
  value: string;
  label: string;
};

type Feature = {
  title: string;
  text: string;
  eyebrow: string;
};

type EventItem = {
  title: string;
  meta: string;
  text: string;
  status: string;
  channel: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

type NavItem = {
  href: string;
  label: string;
};

type StatDisplay = {
  prefix?: string;
  numericValue: number;
  suffix?: string;
  decimals?: number;
};

const stats: Stat[] = [
  { value: '12k+', label: 'cross-platform members' },
  { value: '48', label: 'monthly raids, scrims, and labs' },
  { value: '96%', label: 'event attendance satisfaction' },
  { value: '24/7', label: 'moderation and community support' },
];

const features: Feature[] = [
  {
    title: 'Squad Channels That Stay Organized',
    text: 'Role-based spaces for ranked teams, casual squads, builders, and modders keep conversation useful instead of chaotic.',
    eyebrow: 'Ops routing',
  },
  {
    title: 'Creator + Modding Ecosystem',
    text: 'Showcases, build logs, release boards, and feedback loops help community projects feel visible and worth contributing to.',
    eyebrow: 'Creator stack',
  },
  {
    title: 'Premium Ops Layer',
    text: 'Clear schedules, event reminders, onboarding paths, and standards make the server feel like a real digital product, not a cluttered chat room.',
    eyebrow: 'Community OS',
  },
  {
    title: 'Holographic Release Boards',
    text: 'Patch notes, build reveals, and weekly objectives sit in a layered showcase that feels closer to a product dashboard than a feed.',
    eyebrow: 'Broadcast layer',
  },
];

const events: EventItem[] = [
  {
    title: 'Void Raid Night',
    meta: 'Fridays · 20:00 UTC',
    text: 'High-skill multiplayer sessions with team balancing, voice staging, and quick recap clips after each run.',
    status: 'Live queue',
    channel: 'Squad uplink',
  },
  {
    title: 'Forge Lab Sessions',
    meta: 'Wednesdays · Community workshop',
    text: 'Hands-on modding and tool-building nights for maps, server tweaks, UI packs, and collaborative experiments.',
    status: 'Build sync',
    channel: 'Workshop feed',
  },
  {
    title: 'Creator Dispatch',
    meta: 'Monthly spotlight stream',
    text: 'A curated community broadcast featuring builds, tactical breakdowns, patch discussion, and member projects.',
    status: 'On air',
    channel: 'Broadcast relay',
  },
];

const faqs: FaqItem[] = [
  {
    question: 'What kind of community is Voidforge built to represent?',
    answer:
      'It works as a premium Discord server, multiplayer gaming hub, modding collective, or hybrid digital community with events and creator activity.',
  },
  {
    question: 'Is the experience aimed only at competitive players?',
    answer:
      'No. The structure supports competitive squads, casual members, builders, creators, and technically minded contributors without blending everyone into one noisy feed.',
  },
  {
    question: 'How would new members get started?',
    answer:
      'The community model uses guided onboarding, visible event programming, and clear role pathways so people can find their lane quickly.',
  },
  {
    question: 'Can this design adapt to another niche community?',
    answer:
      'Yes. The layout, sectioning, and visual system are easy to revise for creator groups, esports teams, software communities, or tech-driven clubs.',
  },
];

const navItems: NavItem[] = [
  { href: '#ecosystem', label: 'Ecosystem' },
  { href: '#events', label: 'Events' },
  { href: '#faq', label: 'FAQ' },
];

const parseStatValue = (value: string): StatDisplay => {
  if (value.endsWith('k+')) {
    return {
      numericValue: Number.parseFloat(value.replace('k+', '')),
      suffix: 'k+',
      decimals: 0,
    };
  }

  if (value.endsWith('%')) {
    return {
      numericValue: Number.parseFloat(value.replace('%', '')),
      suffix: '%',
      decimals: 0,
    };
  }

  if (value.includes('/')) {
    const [firstPart, secondPart] = value.split('/');

    return {
      numericValue: Number.parseFloat(firstPart),
      suffix: `/${secondPart}`,
      decimals: 0,
    };
  }

  return {
    numericValue: Number.parseFloat(value),
    decimals: 0,
  };
};

function useCountUp(targetValue: string, shouldAnimate: boolean, prefersReducedMotion: boolean, replayKey = 0) {
  const [displayValue, setDisplayValue] = useState(targetValue);

  useEffect(() => {
    if (prefersReducedMotion || !shouldAnimate) {
      setDisplayValue(targetValue);
      return;
    }

    const statDisplay = parseStatValue(targetValue);
    const duration = 1500;
    const startTime = performance.now();

    let frameId = window.requestAnimationFrame(function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      const currentValue = statDisplay.numericValue * easedProgress;
      const precision = statDisplay.decimals ?? 0;
      const roundedValue =
        precision > 0 ? currentValue.toFixed(precision) : Math.round(currentValue).toString();

      setDisplayValue(`${statDisplay.prefix ?? ''}${roundedValue}${statDisplay.suffix ?? ''}`);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }

      setDisplayValue(targetValue);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [prefersReducedMotion, replayKey, shouldAnimate, targetValue]);

  return displayValue;
}

type AnimatedStatProps = {
  stat: Stat;
  isActive: boolean;
  prefersReducedMotion: boolean;
  onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
};

function AnimatedStat({ stat, isActive, prefersReducedMotion, onPointerLeave, onPointerMove }: AnimatedStatProps) {
  const [replayKey, setReplayKey] = useState(0);
  const displayValue = useCountUp(stat.value, isActive, prefersReducedMotion, replayKey);
  const statParts = parseStatValue(displayValue);

  const handlePointerEnter = () => {
    if (!isActive || prefersReducedMotion) {
      return;
    }

    setReplayKey((current) => current + 1);
  };

  return (
    <div
      className="stat-block"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerMove={onPointerMove}
    >
      <div className="stat-block-glow" aria-hidden="true" />
      <div className="stat-block-rim" aria-hidden="true" />
      <strong aria-label={stat.value}>
        <span className="stat-value-main">
          {statParts.prefix}
          {Number.isFinite(statParts.numericValue) ? statParts.numericValue : displayValue}
        </span>
        {statParts.suffix ? <span className="stat-value-suffix">{statParts.suffix}</span> : null}
      </strong>
      <span>{stat.label}</span>
    </div>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [statsInView, setStatsInView] = useState(false);
  const heroSceneRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const statsSectionRef = useRef<HTMLElement | null>(null);
  const navItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [navIndicator, setNavIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);

    return () => mediaQuery.removeEventListener('change', updateMotionPreference);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sectionIds = ['hero', 'ecosystem', 'events', 'faq'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) {
          setActiveSection(`#${visibleEntry.target.id}`);
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0.2, 0.35, 0.5, 0.7],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 760) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const section = statsSectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setStatsInView(entry.isIntersecting);
      },
      {
        threshold: 0.35,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);

    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  useEffect(() => {
    const syncIndicator = () => {
      const activeItem = navItemRefs.current[activeSection];
      const navBounds = navRef.current?.getBoundingClientRect();
      const activeBounds = activeItem?.getBoundingClientRect();

      if (!navBounds || !activeBounds) {
        setNavIndicator((current) => ({ ...current, opacity: 0 }));
        return;
      }

      setNavIndicator({
        left: activeBounds.left - navBounds.left,
        width: activeBounds.width,
        opacity: 1,
      });
    };

    syncIndicator();
    window.addEventListener('resize', syncIndicator);

    return () => window.removeEventListener('resize', syncIndicator);
  }, [activeSection, menuOpen]);

  const handleHeroPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !heroSceneRef.current) {
      return;
    }

    const bounds = heroSceneRef.current.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;

    heroSceneRef.current.style.setProperty('--pointer-x', `${offsetX.toFixed(3)}`);
    heroSceneRef.current.style.setProperty('--pointer-y', `${offsetY.toFixed(3)}`);
  };

  const resetHeroPointer = () => {
    if (!heroSceneRef.current) {
      return;
    }

    heroSceneRef.current.style.setProperty('--pointer-x', '0');
    heroSceneRef.current.style.setProperty('--pointer-y', '0');
  };

  const handleInteractivePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width;
    const offsetY = (event.clientY - bounds.top) / bounds.height;
    const rotateX = (offsetY - 0.5) * -7;
    const rotateY = (offsetX - 0.5) * 9;

    event.currentTarget.style.setProperty('--hover-x', `${(offsetX * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--hover-y', `${(offsetY * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`);
  };

  const handleEventCardPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (prefersReducedMotion) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width;
    const offsetY = (event.clientY - bounds.top) / bounds.height;
    const rotateX = (offsetY - 0.5) * -3;
    const rotateY = (offsetX - 0.5) * 4;

    event.currentTarget.style.setProperty('--hover-x', `${(offsetX * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--hover-y', `${(offsetY * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`);
    event.currentTarget.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`);
  };

  const resetInteractivePointer = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--hover-x', '50%');
    event.currentTarget.style.setProperty('--hover-y', '50%');
    event.currentTarget.style.setProperty('--rotate-x', '0deg');
    event.currentTarget.style.setProperty('--rotate-y', '0deg');
  };

  const handleNavClick = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <div className="background-glow background-glow-cyan" />
      <div className="background-glow background-glow-violet" />

      <header className={`topbar ${isScrolled ? 'topbar-scrolled' : ''}`}>
        <a className="brand" href="#hero" aria-label="Voidforge home">
          <span className="brand-mark" aria-hidden="true" />
          <span>Voidforge</span>
        </a>
        <div className={`nav-shell ${menuOpen ? 'is-open' : ''}`}>
          <nav className="nav" id="primary-navigation" aria-label="Primary" ref={navRef}>
            <span
              aria-hidden="true"
              className="nav-indicator"
              style={{
                transform: `translateX(${navIndicator.left}px)`,
                width: `${navIndicator.width}px`,
                opacity: navIndicator.opacity,
              }}
            />
            <a
              className={activeSection === '#hero' ? 'is-active' : ''}
              href="#hero"
              onClick={handleNavClick}
              ref={(node) => {
                navItemRefs.current['#hero'] = node;
              }}
            >
              Home
            </a>
            {navItems.map((item) => (
              <a
                className={activeSection === item.href ? 'is-active' : ''}
                href={item.href}
                key={item.href}
                onClick={handleNavClick}
                ref={(node) => {
                  navItemRefs.current[item.href] = node;
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <button
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen((current) => !current)}
          type="button"
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <main>
        <section className="hero section" id="hero">
          <div className="hero-copy">
            <div className="eyebrow">Gaming-tech community concept</div>
            <h1>Where competitive play, modding culture, and digital craft converge.</h1>
            <p className="lede">
              Voidforge is a premium community identity for squads, creators, and technically minded players who want
              more than a busy server. It feels coordinated, credible, and alive.
            </p>
            <div className="cta-group">
              <a
                className="button button-primary"
                href="#final-cta"
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleInteractivePointerMove}
              >
                Join the Community
                <span className="button-arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <a
                className="button button-secondary"
                href="#events"
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleInteractivePointerMove}
              >
                Explore Events
                <span className="button-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
            <div className="hero-note">Designed for Discord communities, multiplayer hubs, mod teams, and digital collectives.</div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div
              className="visual-frame"
              onPointerLeave={resetHeroPointer}
              onPointerMove={handleHeroPointerMove}
              ref={heroSceneRef}
            >
              <div className="visual-halo visual-halo-cyan" />
              <div className="visual-halo visual-halo-violet" />
              <div className="orbital-ring orbital-ring-large" />
              <div className="orbital-ring orbital-ring-small" />
              <div className="visual-card visual-card-front">
                <span className="visual-label">Live activity</span>
                <strong>4 featured channels active</strong>
                <p>Squad ops, lab builds, patch briefings, and creator rooms stay in sync.</p>
              </div>
              <div className="visual-card visual-card-side">
                <span className="visual-label">Tonight</span>
                <strong>Forge Lab Session</strong>
                <p>Collaborative map pass and UI mod review at 20:00 UTC.</p>
              </div>
              <div className="visual-card visual-card-rear">
                <span className="visual-label">Ops board</span>
                <strong>Member flow stabilized</strong>
                <p>Onboarding, event slots, and role routing are visible at a glance.</p>
              </div>
              <div className="dashboard-cluster">
                <div className="dashboard-panel dashboard-panel-main">
                  <div className="dashboard-header">
                    <span className="dashboard-pill">Ops overview</span>
                    <span className="dashboard-meta">Live sync</span>
                  </div>
                  <div className="dashboard-bars">
                    <span style={{ width: '82%' }} />
                    <span style={{ width: '64%' }} />
                    <span style={{ width: '91%' }} />
                  </div>
                  <div className="dashboard-stats">
                    <div>
                      <strong>128</strong>
                      <span>in voice</span>
                    </div>
                    <div>
                      <strong>18</strong>
                      <span>active squads</span>
                    </div>
                  </div>
                </div>
                <div className="dashboard-panel dashboard-panel-ghost" />
              </div>
              <div className="grid-plane" />
              <div className="orb orb-cyan" />
              <div className="orb orb-violet" />
              <div className="scene-shadow" />
            </div>
          </div>
        </section>

        <section className="section section-grid">
          <div className="section-orbit section-orbit-intro" aria-hidden="true">
            <span />
            <span />
          </div>
          <div>
            <div className="eyebrow">Community intro</div>
            <h2>Built to feel like a serious digital ecosystem, not a disposable server.</h2>
          </div>
          <div className="panel intro-panel">
            <p>
              Members join for coordination, but stay for the atmosphere: polished structure, visible leadership,
              recurring activity, and enough technical depth to attract people who care about the craft behind the games.
            </p>
            <p>
              The brand language signals trust through clarity, premium presentation, and a community model that appears
              already operational.
            </p>
          </div>
        </section>

        <section className="section" id="ecosystem">
          <div className="section-orbit section-orbit-ecosystem" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="section-heading">
            <div className="eyebrow">Ecosystem</div>
            <h2>An experience layer for events, collaboration, and contribution.</h2>
          </div>
          <div className="card-grid">
            {features.map((feature, index) => (
              <article
                className="panel feature-card"
                key={feature.title}
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleInteractivePointerMove}
                style={{ animationDelay: `${index * 1.4}s` }}
              >
                <div className="feature-card-stack" aria-hidden="true">
                  <span className="feature-card-plane feature-card-plane-back" />
                  <span className="feature-card-plane feature-card-plane-mid" />
                  <span className="feature-card-plane feature-card-plane-front" />
                </div>
                <div className="feature-card-orbit" aria-hidden="true">
                  <span />
                  <span />
                </div>
                <div className="feature-card-glow" aria-hidden="true" />
                <div className="feature-card-rim" aria-hidden="true" />
                <div className="card-icon" aria-hidden="true" />
                <div className="feature-card-eyebrow">{feature.eyebrow}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="stats-strip section" aria-label="Community statistics" ref={statsSectionRef}>
          {stats.map((stat) => (
            <AnimatedStat
              isActive={statsInView}
              key={stat.label}
              onPointerLeave={resetInteractivePointer}
              onPointerMove={handleInteractivePointerMove}
              prefersReducedMotion={prefersReducedMotion}
              stat={stat}
            />
          ))}
        </section>

        <section className="section" id="events">
          <div className="section-orbit section-orbit-events" aria-hidden="true">
            <span />
            <span />
          </div>
          <div className="section-heading">
            <div className="eyebrow">Events and activity</div>
            <h2>A believable rhythm of play, building, and shared momentum.</h2>
          </div>
          <div className="event-grid">
            {events.map((event, index) => (
              <article
                className="panel event-card"
                key={event.title}
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleEventCardPointerMove}
                style={{ animationDelay: `${index * 130}ms` }}
              >
                <div className="event-card-frame" aria-hidden="true">
                  <span className="event-card-scan" />
                  <span className="event-card-border" />
                </div>
                <div className="event-card-header">
                  <div className="event-meta">{event.meta}</div>
                  <div className="event-live-badge">
                    <span className="event-live-dot" aria-hidden="true" />
                    {event.status}
                  </div>
                </div>
                <div className="event-card-beam" aria-hidden="true" />
                <h3>{event.title}</h3>
                <p>{event.text}</p>
                <div className="event-card-footer" aria-hidden="true">
                  <span className="event-card-signal-label">{event.channel}</span>
                  <span className="event-card-signal-track">
                    <span className="event-card-signal-line" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-grid">
          <div className="section-heading">
            <div className="eyebrow">About the culture</div>
            <h2>Competitive enough to be respected. Welcoming enough to grow.</h2>
          </div>
          <div className="panel culture-panel">
            <ul className="culture-list">
              <li>Structured moderation and event ops keep the energy high without chaos.</li>
              <li>Shared standards around teamwork, contribution, and creative experimentation shape the tone.</li>
              <li>Design-forward presentation gives members a stronger reason to identify with the community.</li>
            </ul>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="section-heading">
            <div className="eyebrow">FAQ</div>
            <h2>Common questions before stepping inside.</h2>
          </div>
          <div className="faq-list">
            {faqs.map((item) => (
              <details className="panel faq-item" key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section final-cta" id="final-cta">
          <div className="panel final-cta-panel">
            <div className="final-cta-orbital" aria-hidden="true">
              <span />
              <span />
            </div>
            <div>
              <div className="eyebrow">Ready to launch a stronger community presence?</div>
              <h2>Bring members into a world that already feels active, premium, and worth joining.</h2>
            </div>
            <div className="cta-group">
              <a
                className="button button-primary"
                href="#hero"
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleInteractivePointerMove}
              >
                Join the Community
                <span className="button-arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <a
                className="button button-secondary"
                href="#events"
                onPointerLeave={resetInteractivePointer}
                onPointerMove={handleInteractivePointerMove}
              >
                Explore Events
                <span className="button-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
