import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Heart, Camera, Send, Share2 } from 'lucide-react'
import heroPhoto from './2.webp'
import moonPhoto from './moon-apollo17.jpg'
import memory31 from './31.webp'
import memory32 from './32.webp'

const featuredMemoryCards = [
  { image: memory31, caption: 'Smiling Together' },
  { image: memory32, caption: 'A Caring Embrace' },
]

const remainingMemoryCards = [
  { image: '/1.webp', caption: 'Our First Trip' },
  { image: heroPhoto, caption: 'You & Me' },
  { image: '/3.webp', caption: 'Together Always' },
  ...Array.from({ length: 16 }, (_, index) => index + 4)
    .filter((number) => number !== 5 && number !== 18)
    .map((number) => ({
      image: `/${number}.webp`,
      caption: [
        'Forever',
        'Beautiful Days',
        'Our Little Adventures',
        'A Smile I Treasure',
        'With You, Always',
        'Making Memories',
        'Our Favourite Moment',
        'Just Us',
        'The Journey Continues',
        'One More Memory',
        'A Day to Remember',
        'Always Together',
        'My Favourite Person',
        'More Beautiful Moments',
        'Another Happy Memory',
        'Love in Every Frame',
        'Forever Yours',
      ][number - 4],
    })),
  { image: '/21.webp', caption: 'A Day Together' },
  { image: '/22.webp', caption: 'A New Memory' },
  { image: '/23.webp', caption: 'Another Special Moment' },
  { image: '/24.webp', caption: 'Making More Memories' },
  { image: '/25.webp', caption: 'Our Story Continues' },
]

const lanterns = [
  { color: 'orange', left: 5, size: 46, duration: 22, delay: -12, drift: 46, swing: 7 },
  { color: 'red', left: 12, size: 32, duration: 19, delay: -4, drift: -34, swing: 5 },
  { color: 'yellow', left: 19, size: 40, duration: 25, delay: -18, drift: 30, swing: 8 },
  { color: 'blue', left: 27, size: 28, duration: 18, delay: -9, drift: -48, swing: 6 },
  { color: 'white', left: 34, size: 36, duration: 23, delay: -2, drift: 42, swing: 5 },
  { color: 'green', left: 41, size: 50, duration: 28, delay: -20, drift: -38, swing: 9 },
  { color: 'orange', left: 48, size: 31, duration: 19, delay: -14, drift: 36, swing: 6 },
  { color: 'red', left: 55, size: 43, duration: 24, delay: -7, drift: -42, swing: 8 },
  { color: 'white', left: 62, size: 29, duration: 18, delay: -16, drift: 32, swing: 5 },
  { color: 'yellow', left: 69, size: 47, duration: 26, delay: -5, drift: -34, swing: 7 },
  { color: 'blue', left: 76, size: 35, duration: 21, delay: -11, drift: 46, swing: 6 },
  { color: 'green', left: 83, size: 30, duration: 19, delay: -3, drift: -36, swing: 8 },
  { color: 'orange', left: 90, size: 42, duration: 25, delay: -19, drift: 34, swing: 5 },
  { color: 'red', left: 97, size: 34, duration: 20, delay: -8, drift: -44, swing: 7 },
  { color: 'yellow', left: 23, size: 26, duration: 17, delay: -1, drift: 38, swing: 5 },
  { color: 'white', left: 73, size: 25, duration: 17, delay: -13, drift: -30, swing: 6 },
  ...Array.from({ length: 16 }, (_, index) => ({
    color: ['orange', 'red', 'yellow', 'green', 'blue', 'white'][index % 6],
    left: (index * 29 + 7) % 100,
    size: 14 + (index % 4) * 2,
    duration: 20 + (index % 7) * 2,
    delay: -((index * 1.9) % 24),
    drift: index % 2 === 0 ? 24 + index : -24 - index,
    swing: 4 + (index % 4),
    distant: true,
  })),
]

const nightStars = Array.from({ length: 72 }, (_, index) => ({
  left: `${(index * 73 + (index % 5) * 19 + 11) % 100}%`,
  top: `${(index * 47 + (index % 7) * 13 + 5) % 100}%`,
  '--star-size': index % 9 === 0 ? '2px' : '1px',
  '--star-delay': `${-((index * 1.37) % 8)}s`,
  '--star-duration': `${5 + (index % 6)}s`,
  '--star-opacity': index % 8 === 0 ? '.72' : '.38',
}))

const skySparks = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 47 + 13) % 100}%`,
  top: `${(index * 67 + 17) % 100}%`,
  animationDelay: `${-((index * 1.7) % 9)}s`,
}))

function NightSky() {
  return (
    <div className="night-sky" aria-hidden="true">
      <div className="night-stars">
        {nightStars.map((star, index) => <span className="night-star" key={index} style={star} />)}
      </div>
      <div className="moon-atmosphere" />
      {/* NASA Apollo 17 full-disc Moon photograph, AS17-152-23311. */}
      <div className="sky-moon">
        <img className="moon-photo" src={moonPhoto} alt="" draggable="false" />
      </div>
      <span className="night-cloud night-cloud--one" />
      <span className="night-cloud night-cloud--two" />
      <span className="night-cloud night-cloud--three" />
    </div>
  )
}

function LanternSky() {
  return (
    <div className="lantern-sky" aria-hidden="true">
      <div className="sky-stars">
        {skySparks.map((spark, index) => (
          <span className="sky-spark" key={index} style={spark} />
        ))}
      </div>
      {lanterns.map((lantern, index) => (
        <span
          className={`sky-lantern sky-lantern--${lantern.color}${lantern.distant ? ' sky-lantern--distant' : ''}`}
          key={index}
          style={{
            '--lantern-left': `${lantern.left}%`,
            '--lantern-size': `${lantern.size}px`,
            '--lantern-height': `${Math.round(lantern.size * 1.42)}px`,
            '--lantern-duration': `${lantern.duration}s`,
            '--lantern-delay': `${lantern.delay}s`,
            '--lantern-drift': `${lantern.drift}px`,
            '--lantern-swing': `${lantern.swing}deg`,
          }}
        >
          <span className="lantern-paper">
            <span className="lantern-glow" />
            <span className="lantern-flame" />
            <span className="lantern-rim" />
          </span>
        </span>
      ))}
    </div>
  )
}

function Intro({ onOpen, onClose }) {
  const [opening, setOpening] = useState(false)
  const open = () => {
    setOpening(true)
    onOpen()
  }
  return (
    <motion.div
      className={`intro compact-intro ${opening ? 'intro--opening' : ''}`}
      onAnimationEnd={(event) => {
        if (opening && event.target === event.currentTarget && event.animationName === 'introFadeOut') {
          onClose()
        }
      }}
    >
      <NightSky />
      <LanternSky />
      <motion.div className="intro-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="intro-kicker">A moment just for you</span>
        <h1>A Little Surprise For You ❤️</h1>
        <p>Some wishes are too special to keep inside...</p>
        <button className="button button--gold" onClick={open} disabled={opening}>
          {opening ? 'Opening...' : 'Open Your Surprise ✨'}
        </button>
      </motion.div>
    </motion.div>
  )
}

function Header() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <header className="reference-nav">
      <button className="nav-logo" onClick={() => scrollTo('home')} aria-label="Go home">
        <span className="nav-couple" aria-label="G and T">G🩵T</span>
        <span className="nav-journey">
          <Heart fill="currentColor" /><span>Our Journey</span><Heart fill="none" />
        </span>
      </button>
      <button className="year-pill" onClick={() => scrollTo('home')}>Happy New Year <Heart fill="currentColor" /></button>
    </header>
  )
}

function Memories() {
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (selected === null) return
    const close = (event) => event.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', close)
    document.body.classList.add('lightbox-open')
    return () => {
      window.removeEventListener('keydown', close)
      document.body.classList.remove('lightbox-open')
    }
  }, [selected])
  return (
    <section className="memories-reference" id="memories">
      <div className="memory-heading">
        <span />
        <h2>Our Memories <Heart fill="none" /></h2>
        <span />
      </div>
      <p className="memory-subtitle">A little gallery of our beautiful moments...</p>
      <div className="featured-memories">
        {featuredMemoryCards.map((card, index) => (
          <motion.button
            className="polaroid polaroid--featured"
            key={card.image}
            onClick={() => setSelected(card.image)}
            aria-label={`Open ${card.caption}`}
            whileHover={{ y: -6, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <img src={card.image} alt={card.caption} width="1024" height="1536" decoding="async" fetchPriority={index === 0 ? 'high' : 'auto'} loading="eager" />
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div className="reference-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="reference-lightbox-close" onClick={() => setSelected(null)}>×</button>
            <motion.img
              key={selected}
              initial={{ scale: .92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={selected}
              alt="Our memory"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function PhotoGallery() {
  const [selected, setSelected] = useState(null)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 680px)').matches)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 680px)')
    const updateIsMobile = () => setIsMobile(mediaQuery.matches)
    mediaQuery.addEventListener('change', updateIsMobile)
    return () => mediaQuery.removeEventListener('change', updateIsMobile)
  }, [])

  useEffect(() => {
    if (!selected) return
    const close = (event) => event.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', close)
    document.body.classList.add('lightbox-open')
    return () => {
      window.removeEventListener('keydown', close)
      document.body.classList.remove('lightbox-open')
    }
  }, [selected])

  return (
    <section className="photo-gallery-page" id="photo-gallery">
      <div className="gallery-page-heading">
        <span>Every moment is a little piece of forever</span>
        <h2>More Beautiful Memories <Heart fill="currentColor" /></h2>
      </div>
      <div className="full-memory-grid">
        {remainingMemoryCards.map((card, index) => (
          <motion.button
            className={`full-memory-card full-memory-card--${(index % 5) + 1}`}
            key={card.image}
            onClick={() => setSelected(card.image)}
            initial={isMobile ? false : { opacity: 0, y: 24 }}
            whileInView={isMobile ? undefined : { opacity: 1, y: 0 }}
            viewport={isMobile ? undefined : { once: true, amount: 0.15 }}
            transition={isMobile ? undefined : { duration: 0.45, delay: (index % 4) * 0.06 }}
            aria-label={`Open ${card.caption}`}
          >
            <div className="full-memory-image">
              <img src={card.image} alt={card.caption} loading="lazy" decoding="async" fetchPriority="low" />
            </div>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div className="reference-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="reference-lightbox-close" onClick={() => setSelected(null)}>×</button>
            <motion.img key={selected} initial={{ scale: .92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} src={selected} alt="Our memory" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function LowerSection() {
  return (
    <section className="lower-section" id="message">
      <div className="message-card">
        <div>
          <h2>Happy New Year! 🩵✨</h2>
          <p>
            I hope 2027 brings you lots of happiness, peace, success, and beautiful moments. May all your dreams come true, and may you always have reasons to smile.
            <br /><br />
            I hope this year brings you new opportunities, good health, and everything your heart wishes for.
            <br /><br />
            And one small wish from my side… I hope you find a little time for me too 😅, even with your busy schedule. Sometimes, a little time and a simple conversation with you mean a lot. ❤️
            <br /><br />
            Take care, keep smiling, and have a wonderful year ahead!
          </p>
          <strong>Wishing you a very Happy New Year 2027 🩵</strong>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [opened, setOpened] = useState(() => sessionStorage.getItem('tasvee-intro-opened') === 'true')
  const [introVisible, setIntroVisible] = useState(() => sessionStorage.getItem('tasvee-intro-opened') !== 'true')

  useEffect(() => {
    if (!opened || !window.location.hash) return undefined
    const timer = window.setTimeout(() => {
      document.querySelector(window.location.hash)?.scrollIntoView()
    }, 100)
    return () => window.clearTimeout(timer)
  }, [opened])

  return (
    <>
      {introVisible && <Intro onOpen={() => {
        sessionStorage.setItem('tasvee-intro-opened', 'true')
        setOpened(true)
      }} onClose={() => setIntroVisible(false)} />}
      {opened && (
        <motion.main className="reference-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.85, ease: 'easeOut' }}>
          <section className="reference-hero" id="home">
            <Header />
            <img className="hero-photo" src={heroPhoto} alt="Tasvee and Gaurav at sunset" decoding="async" fetchPriority="high" />
            <div className="hero-tint" />
            <motion.div className="hero-copy" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1 }}>
              <p>To My Amazing Partner <Heart className="hero-partner-heart" fill="currentColor" /></p>
              <h1>Happy <em>New Year!</em></h1>
              <div className="hero-line" />
              <span>Some memories stay in the heart forever 🩵</span>
              <button onClick={() => document.getElementById('memories')?.scrollIntoView({ behavior: 'smooth' })}>Explore Our Memories <ChevronRight /></button>
            </motion.div>
            <div className="hero-handwritten">
              <span>Same us...</span>
              <span>New year...</span>
              <span>Bigger dreams... <Heart fill="none" /></span>
            </div>
          </section>
          <Memories />
          <PhotoGallery />
          <LowerSection />
          <section className="important-message-cta">
            <span>A note from my heart, just for you</span>
            <a href="/important-message.html" className="important-message-button">
              <Heart fill="currentColor" />
              One Important Message For You ❤️
            </a>
          </section>
          <footer className="reference-footer">
            <span>Happy New Year to the one who makes my world complete. <Heart fill="currentColor" /></span>
            <div className="footer-right">
              <span>With Love, Gaurav <Heart fill="currentColor" /></span>
              <span className="footer-divider" />
              <a href="#" aria-label="Camera"><Camera /></a>
              <a href="#" aria-label="Share"><Share2 /></a>
              <a href="#" aria-label="Send"><Send /></a>
            </div>
          </footer>
        </motion.main>
      )}
    </>
  )
}
