import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Heart, Camera, Send, Share2 } from 'lucide-react'

const featuredMemoryCards = [
  { image: '/2.webp', caption: 'You & Me' },
  { image: '/3.webp', caption: 'Together Always' },
]

const remainingMemoryCards = [
  { image: '/1.webp', caption: 'Our First Trip' },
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

function Intro({ onOpen }) {
  const [opening, setOpening] = useState(false)
  const open = () => {
    setOpening(true)
    window.setTimeout(onOpen, 1250)
  }
  return (
    <motion.div className={`intro compact-intro ${opening ? 'intro--opening' : ''}`} exit={{ opacity: 0 }}>
      {Array.from({ length: 14 }, (_, i) => <span className={`floating-heart heart-${i + 1}`} key={i}>♥</span>)}
      {Array.from({ length: 12 }, (_, i) => <span className={`intro-spark intro-spark--${i + 1}`} key={`spark-${i}`} aria-hidden="true" />)}
      <motion.div className="intro-content" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="intro-kicker">A little surprise for</span>
        <h1>Hey Tasvee <Heart fill="currentColor" /></h1>
        <p>I made something special for you...</p>
        <div className="envelope">
          <div className="envelope-back" />
          <motion.div className="envelope-letter"><Heart fill="currentColor" /></motion.div>
          <div className="envelope-front" />
          <div className="envelope-flap" />
        </div>
        <button className="button button--gold" onClick={open} disabled={opening}>
          {opening ? 'Opening...' : 'Open Your Surprise ❤️'}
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
        {featuredMemoryCards.map((card) => (
          <motion.button
            className="polaroid polaroid--featured"
            key={card.image}
            onClick={() => setSelected(card.image)}
            aria-label={`Open ${card.caption}`}
            whileHover={{ y: -6, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <img src={card.image} alt={card.caption} decoding="async" fetchPriority="high" />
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
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: (index % 4) * 0.06 }}
            aria-label={`Open ${card.caption}`}
          >
            <div className="full-memory-image">
              <img src={card.image} alt={card.caption} loading="lazy" decoding="async" />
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
          <h2>A Few Words From My Heart, Tasvee 🩵</h2>
          <p>I don't know what your heart will decide,<br />
            But I'll respect your choice, whatever it might be.<br /><br />
            If our paths separate, I'll cherish what we had,<br />
            And never regret the beautiful memories we shared.<br /><br />
            No anger, no complaints, no hard feelings,<br />
            Just genuine love and respect, whatever the ending.</p>
          <strong>— Gaurav 🩵</strong>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [opened, setOpened] = useState(() => sessionStorage.getItem('tasvee-intro-opened') === 'true')

  useEffect(() => {
    if (!opened || !window.location.hash) return undefined
    const timer = window.setTimeout(() => {
      document.querySelector(window.location.hash)?.scrollIntoView()
    }, 100)
    return () => window.clearTimeout(timer)
  }, [opened])

  return (
    <>
      {!opened && <Intro onOpen={() => {
        sessionStorage.setItem('tasvee-intro-opened', 'true')
        setOpened(true)
      }} />}
      {opened && (
        <main className="reference-page">
          <section className="reference-hero" id="home">
            <Header />
            <img className="hero-photo" src="/2.webp" alt="Tasvee and Gaurav at sunset" decoding="async" fetchPriority="high" />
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
        </main>
      )}
    </>
  )
}
