import { FILM_WORKS } from '../data/filmPricing.js'
import Carousel from './Carousel.jsx'

const particles = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 17) % 100}%`,
  size: `${2 + (i % 4)}px`,
  delay: `${(i % 7) * 1.7}s`,
  duration: `${7 + (i % 5) * 2}s`,
}))

const carouselItems = FILM_WORKS.map((work) => ({
  id: work.id,
  title: work.title,
  description: work.curationQuote || work.description,
  video: work.video,
}))

export default function Hero({ onOpenFilms }) {

  return (
    <section id="home" className="hero">
      <div className="hero-media" aria-hidden="true">
        <div className="hero-bg" />
        <div className="hero-vignette" />
        <div className="hero-glow" />
        <div className="particles">
          {particles.map((particle, index) => (
            <span
              key={index}
              className="particle"
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
              }}
            />
          ))}
        </div>
      </div>

      <div className="hero-content">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            曜境光影 · AI WEDDING STUDIO
            <span className="eyebrow-line" />
            EST. 2026
          </div>
          <h1>
            Step into
            <br />
            <em>Wonder</em>
          </h1>
          <p className="hero-desc">
            用 AI 重新想象你们的爱情故事。从一张高定婚纱照，到一支会呼吸的婚礼电影 ——
            让每一个瞬间，都成为永恒的序章。
          </p>
        </div>

        <div className="hero-folder-wrap">
          <div className="hero-carousel-stage">
            <Carousel
              items={carouselItems}
              baseWidth="100%"
              aspectRatio={1.25}
              effect="tilt"
              indicator="dots"
              frame={true}
              arrows={false}
              loop={false}
              autoplay={false}
              autoplayDelay={3000}
              pauseOnHover={false}
              theme="dark"
              onItemClick={(item) => {
                onOpenFilms?.(item?.id)
              }}
            />
          </div>
        </div>
      </div>

      <div className="hero-bottom">
        <div className="hero-index">
          01 <span>/</span> 04
        </div>
      </div>
    </section>
  )
}
