import '/index.css';

document.addEventListener('DOMContentLoaded', () => {
    const ageGate = document.getElementById('age-gate');
    const ageVerifyBtn = document.getElementById('age-verify');
    const ageFailBtn = document.getElementById('age-fail');
    const cursor = document.querySelector('.cursor-follower');
    const langSelect = document.getElementById('lang-switch');

    // --- 1. Language System ---
    const translations = {
        es: {
            "nav-featured": "Destacados",
            "nav-collection": "Colección",
            "nav-offers": "Ofertas",
            "nav-find": "Visítanos",
            "age-title": "Bienvenidos al Futuro",
            "age-desc": "Debes ser mayor de 21 años para ingresar a la experiencia premium de Future Health Dispensary.",
            "age-yes": "Tengo 21+",
            "age-no": "Soy menor",
            "hero-tag": "Haciendo la Historia",
            "hero-btn": "Explorar Flores",
            "feat-tag": "ISABELA FUTURE SERIES",
            "feat-desc": "Nuestra exclusiva Isabela Hybrid, parte de la serie limitada Future. Experimenta los terpenos frutales más puros de Puerto Rico. Elevación energética, claridad mental y suavidad inigualable.",
            "feat-type": "HÍBRIDA",
            "feat-origin": "CULTIVO LOCAL",
            "feat-btn": "Ver Detalles",
            "coll-tag": "El Dispensario",
            "coll-title": "Nuestra Colección",
            "coll-loading": "Cargando el futuro...",
            "offers-title": "Ofertas Especiales",
            "offer1-desc": "Calidad estelar a precio de otro mundo.",
            "offer2-desc": "Explora todas nuestras series exclusivas.",
            "footer-rights": "Nos reservamos los derechos de admisión",
            "footer-created": "Creado Por Arcano Intelligence",
            "card-select": "Seleccionar",
            "legal-terms": "Términos y Condiciones",
            "legal-privacy": "Política de Privacidad",
            "legal-license": "Información de Licencia",
            "legal-warnings-titles": "Advertencias Legales",
            "warn-authorized": "Solo para uso medicinal por pacientes autorizados.",
            "warn-pregnancy": "El uso de cannabis durante el embarazo o la lactancia puede ser perjudicial.",
            "warn-children": "Mantener fuera del alcance de los niños.",
            "warn-driving": "No opere vehículos de motor o maquinaria pesada mientras esté bajo los efectos del cannabis.",
            "warn-controlled": "SUSTANCIA CONTROLADA - Federalmente Ilegal en los EE.UU.",
            "tc-accept": "Al navegar este sitio, usted acepta nuestra política de privacidad y términos de servicio bajo las leyes de Puerto Rico.",
            "compliance-top": "ESTABLECIMIENTO AUTORIZADO POR EL DEPARTAMENTO DE SALUD DE PUERTO RICO"
        },
        en: {
            "nav-featured": "Featured",
            "nav-collection": "Collection",
            "nav-offers": "Deals",
            "nav-find": "Find Us",
            "age-title": "Welcome to the Future",
            "age-desc": "You must be 21+ to enter the premium Puerto Rican dispensary experience.",
            "age-yes": "I am 21+",
            "age-no": "Under 21",
            "hero-tag": "Making History",
            "hero-btn": "Explore Flowers",
            "feat-tag": "ISABELA FUTURE SERIES",
            "feat-desc": "Our exclusive Isabela Hybrid, part of the limited Future Series. Experience the purest fruit terpenes of Puerto Rico. Energy elevation, mental clarity, and unrivaled smoothness.",
            "feat-type": "HYBRID",
            "feat-origin": "LOCALLY GROWN",
            "feat-btn": "View Details",
            "coll-tag": "The Dispensary",
            "coll-title": "Our Collection",
            "coll-loading": "Loading the future...",
            "offers-title": "Special Offers",
            "offer1-desc": "Stellar quality at out-of-this-world prices.",
            "offer2-desc": "Explore all our exclusive series.",
            "footer-rights": "We reserve the right of admission",
            "footer-created": "Created By Arcano Intelligence",
            "card-select": "Select",
            "legal-terms": "Terms & Conditions",
            "legal-privacy": "Privacy Policy",
            "legal-license": "License Information",
            "legal-warnings-titles": "Legal Warnings",
            "warn-authorized": "For medical use only by authorized patients.",
            "warn-pregnancy": "Use of cannabis during pregnancy or breastfeeding may be harmful.",
            "warn-children": "Keep out of reach of children.",
            "warn-driving": "Do not operate motor vehicles or heavy machinery while under the influence of cannabis.",
            "warn-controlled": "CONTROLLED SUBSTANCE - Federally Illegal in the USA.",
            "tc-accept": "By browsing this site, you accept our privacy policy and terms of service under the laws of Puerto Rico.",
            "compliance-top": "AUTHORIZED ESTABLISHMENT BY THE PUERTO RICO DEPARTMENT OF HEALTH"
        }
    };

    function setLanguage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang][key]) {
                el.textContent = translations[lang][key];
            }
        });
        localStorage.setItem('preferred-lang', lang);
        if (langSelect) langSelect.value = lang;
        
        // Reload strains logic to update card buttons if needed
        loadStrains(lang);
    }

    if (langSelect) {
        langSelect.addEventListener('change', (e) => setLanguage(e.target.value));
    }

    const savedLang = localStorage.getItem('preferred-lang') || 'es';
    setLanguage(savedLang);

    // --- 2. Mouse Follower ---
    document.addEventListener('mousemove', (e) => {
        if (cursor) {
            gsap.to(cursor, {
                x: e.clientX - 10,
                y: e.clientY - 10,
                duration: 0.2,
                ease: "power2.out"
            });
        }
    });

    // --- 3. Age Gate Logic ---
    if (sessionStorage.getItem('age-verified') === 'true') {
        if (ageGate) {
            ageGate.style.display = 'none';
            triggerHeroAnimations();
        }
    }

    if (ageVerifyBtn) {
        ageVerifyBtn.addEventListener('click', () => {
            gsap.to(ageGate, {
                opacity: 0,
                duration: 0.8,
                onComplete: () => {
                    ageGate.style.display = 'none';
                    sessionStorage.setItem('age-verified', 'true');
                    triggerHeroAnimations();
                }
            });
        });
    }

    if (ageFailBtn) {
        ageFailBtn.addEventListener('click', () => {
            window.location.href = "https://www.google.com";
        });
    }

    // --- 4. Strains Loader ---
    const strainsContainer = document.getElementById('strains-container');
    let swiperInstance = null;

    async function loadStrains(lang = 'es') {
        try {
            const response = await fetch('/data/strains.json?v=' + new Date().getTime());
            if (!response.ok) throw new Error('Data fetch failed');
            const strains = await response.json();
            
            if (strainsContainer) {
                strainsContainer.innerHTML = '';
                strains.forEach(strain => {
                    const card = createStrainCard(strain, lang);
                    strainsContainer.appendChild(card);
                });
                
                if (swiperInstance) swiperInstance.destroy(true, true);
                swiperInstance = new Swiper('.mySwiper', {
                    slidesPerView: 1.2,
                    spaceBetween: 24,
                    grabCursor: true,
                    loop: false,
                    freeMode: {
                        enabled: true,
                        sticky: false,
                        momentum: true
                    },
                    mousewheel: {
                        forceToAxis: true,
                        sensitivity: 1
                    },
                    navigation: {
                        nextEl: '.swiper-button-next',
                        prevEl: '.swiper-button-prev',
                    },
                    breakpoints: {
                        640: { slidesPerView: 2, spaceBetween: 24 },
                        1024: { slidesPerView: 4, spaceBetween: 32 }
                    }
                });

                initScrollAnimations();
            }
        } catch (error) {
            console.error('Core Error:', error);
        }
    }

    function createStrainCard(strain, lang) {
        const div = document.createElement('div');
        div.className = 'swiper-slide';
        
        div.innerHTML = `
            <div class="strain-card-img-container">
                <img src="${strain.image}" alt="${strain.name}" class="strain-card-img">
            </div>
            <div class="strain-card-info">
                <div class="strain-card-meta">
                    <span class="feat-type">${strain.type.toUpperCase()}</span>
                    <span>${translations[lang]['feat-origin']}</span>
                </div>
                <h3>${strain.name}</h3>
                <p style="font-size: 0.85rem; color: var(--text-muted); opacity: 0.8; line-height: 1.5;">
                    ${strain.description}
                </p>
            </div>
        `;
        return div;
    }

    function initScrollAnimations() {
        gsap.registerPlugin(ScrollTrigger);
        document.querySelectorAll('.reveal').forEach(el => {
            gsap.set(el, { opacity: 0, y: 40 });
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: "top 95%",
                    toggleActions: "play none none reverse",
                },
                opacity: 1,
                y: 0,
                duration: 1.2,
                clearProps: "all",
                ease: "power3.out"
            });
        });
        ScrollTrigger.refresh();
    }

    function triggerHeroAnimations() {
        gsap.from(".hero-content .reveal", {
            y: 50,
            opacity: 0,
            duration: 1.2,
            stagger: 0.2,
            ease: "expo.out"
        });
    }

    // Initial load
    loadStrains(savedLang);
});
