
import { useEffect, useRef } from 'react'
import { PawPrint } from 'lucide-react'

import AboutTabs from '../../features/about/components/AboutTabs.jsx'

import {
  PHOTOS,
  VALUES,
  EXPERIENCE,
  CARE_MOMENTS,
} from '../../features/about/data/aboutData.js'

import {
  AboutPhoto,
  AboutLocation,
} from '../../features/about/components/AboutElements.jsx'

import '../../features/about/styles/about.css'
import '../../styles/about-meomeo.css'

export default function AboutPage() {
  const pageRef = useRef(null)

  useEffect(() => {
    const previousTitle = document.title

    document.title =
        'Giới thiệu MEOMEO | Spa & Grooming cho thú cưng'

    if (
        !('IntersectionObserver' in window) ||
        window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches
    ) {
      return () => {
        document.title = previousTitle
      }
    }

    const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('about-entered')
              observer.unobserve(entry.target)
            }
          })
        },
        { threshold: 0.12 }
    )

    pageRef.current
        ?.querySelectorAll('[data-about-reveal]')
        .forEach((item) => observer.observe(item))

    return () => {
      observer.disconnect()
      document.title = previousTitle
    }
  }, [])

  return (
      <div
          className="about-page meomeo-about"
          ref={pageRef}
          id="about"
      >

        {/* ================= CARE MOMENTS ================= */}

        <section
            className="about-moments about-frame"
            aria-labelledby="about-moments-title"
        >
          <header className="about-moments__heading">
            <h2 id="about-moments-title">

            <span
                className="about-heading-cat"
                aria-hidden="true"
            >
              <LittleCat />
            </span>

              Nơi những người bạn nhỏ{' '}

              <span className="about-highlight">
              được yêu thương
            </span>
            </h2>
          </header>

          <div className="about-moments__grid">
            {CARE_MOMENTS.map((item) => (
                <article
                    className="about-moments__item"
                    key={item.title}
                >
                  <div className="about-moments__image">
                    <img
                        src={item.src}
                        alt={item.alt}
                        width="1200"
                        height="900"
                        loading="lazy"
                        decoding="async"
                    />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>
                </article>
            ))}
          </div>
        </section>

        {/* ================= OUR STORY ================= */}

        {/* ================= OUR STORY ================= */}

        <section
            className="meomeo-story about-frame"
            id="about-story"
            aria-labelledby="about-story-title"
        >
          <AboutPhoto
              photo={PHOTOS.portrait}
              className="meomeo-story__photo"
          />

          <div className="meomeo-story__text">
            <h2 id="about-story-title">
              Từ một điều{' '}
              <span className="about-highlight">rất nhỏ</span>
            </h2>

            <p className="meomeo-story__intro">
              Vì mỗi bé cưng đều xứng đáng được yêu thương.
            </p>

            <p>
              Một cái dụi đầu, một chiếc đuôi vẫy,
              một người bạn luôn chờ ở cửa. Chó mèo
              bước vào cuộc sống của chúng mình như thế,
              rồi trở thành một phần của gia đình.
            </p>

            <p>
              MEOMEO được xây dựng từ mong muốn dành
              cho những thành viên nhỏ ấy một nơi
              chăm sóc dịu dàng. Chúng mình trân trọng
              tính cách riêng của từng bé, từ người bạn
              hiếu động đến chiếc mèo còn đôi chút rụt rè.
            </p>

            <blockquote>
              <PawPrint size={24} strokeWidth={1.5} />
              <span>
        “Chăm sóc là niềm vui bắt đầu
        từ sự yêu thương.”
      </span>
            </blockquote>

            <p>
              Mỗi buổi spa là dịp để làm sạch,
              chăm chút bộ lông và dành thêm
              một chút quan tâm cho bé.
            </p>
          </div>
        </section>

        {/* ================= ABOUT MEOMEO ================= */}

        <section
            className="about-chapters about-frame"
            aria-labelledby="about-chapters-title"
            id="services"
        >
          <div
              className="about-section-heading"
              data-about-reveal
          >
            <h2 id="about-chapters-title">
              Chúng mình là{' '}

              <span className="about-brand-text">
              MEOMEO
            </span>
            </h2>
          </div>

          <AboutTabs />
        </section>

        {/* ================= EXPERIENCE ================= */}

        <section
            className="about-experience about-frame"
            aria-labelledby="about-experience-title"
        >
          <div
              className="about-section-heading"
              data-about-reveal
          >
            <h2 id="about-experience-title">
              Một buổi được{' '}

              <span className="about-highlight">
              nâng niu
            </span>
            </h2>
          </div>

          <ol className="about-experience__steps">
            {EXPERIENCE.map((step) => (
                <li
                    key={step.title}
                    data-about-reveal
                >
                  <h3>{step.title}</h3>

                  <p>{step.text}</p>
                </li>
            ))}
          </ol>
        </section>

        {/* ================= OUR VALUES ================= */}

        <section
            className="about-values about-frame"
            aria-labelledby="about-values-title"
        >
          <div data-about-reveal>
            <h2 id="about-values-title">
              Điều mình gìn giữ
            </h2>

            <p>
              Những điều giản dị làm nên cách
              MEOMEO chăm sóc.
            </p>
          </div>

          <div className="about-values__list">
            {VALUES.map((value) => (
                <article
                    key={value.title}
                    data-about-reveal
                >
                  <h3>{value.title}</h3>

                  <p>{value.text}</p>
                </article>
            ))}
          </div>
        </section>

        {/* ================= LOCATION ================= */}

        <section
            className="about-find about-frame"
            aria-label="Ghé thăm MEOMEO"
        >
          <AboutLocation />
        </section>

      </div>
  )
}

/* ================= LITTLE CAT MASCOT ================= */

function LittleCat() {
  return (
      <svg
          viewBox="0 0 110 78"
          className="about-little-cat"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
      >
        <g
            stroke="#2f2e27"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
          {/* Đầu và tai mèo */}
          <path
              d="M20 43 L18 12
             Q18 6 24 10
             L43 26
             Q55 22 67 26
             L86 10
             Q92 6 92 12
             L90 43
             Q103 58 83 69
             Q55 81 27 69
             Q7 58 20 43Z"
              fill="#fbc551"
          />

          {/* Bên trong tai */}
          <path
              d="M25 20 L27 34 L36 27
             M85 20 L83 34 L74 27"
              fill="#fff0cc"
              stroke="none"
          />

          {/* Vằn mèo */}
          <path
              d="M45 26 L47 36
             M55 25 L55 37
             M65 26 L63 36"
              stroke="#b7802b"
              strokeWidth="4"
          />

          {/* Mắt */}
          <path
              d="M33 47 Q38 41 43 47
             M67 47 Q72 41 77 47"
              fill="none"
          />

          {/* Mũi */}
          <path
              d="M51 53 Q55 50 59 53
             L55 57Z"
              fill="#2f2e27"
          />

          {/* Miệng */}
          <path
              d="M55 57 Q50 65 45 59
             M55 57 Q60 65 65 59"
              fill="none"
          />

          {/* Râu mèo */}
          <path
              d="M8 47 L25 51
             M9 58 L25 58
             M85 51 L102 47
             M85 58 L101 58"
              fill="none"
          />
        </g>
      </svg>
  )
}
