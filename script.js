/**
 * AURUM - Luxury Event Management
 * Core Interactive Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Custom Liquid Cursor Logic
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');
    let posX = 0, posY = 0;
    let mouseX = 0, mouseY = 0;

    // Smooth cursor movement using requestAnimationFrame
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Immediate movement for the center dot
        cursor.style.left = `${mouseX}px`;
        cursor.style.top = `${mouseY}px`;
    });

    

    function renderCursor() {
        // Delayed follower effect (The "Liquid" feel)
        posX += (mouseX - posX) / 8;
        posY += (mouseY - posY) / 8;

        follower.style.left = `${posX}px`;
        follower.style.top = `${posY}px`;

        requestAnimationFrame(renderCursor);
    }
    renderCursor();

    // Hover effects for links and buttons
    const interactiveElements = document.querySelectorAll('a, button, .portfolio-item, .service-box');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            follower.style.transform = 'translate(-50%, -50%) scale(2)';
            follower.style.backgroundColor = 'rgba(197, 160, 89, 0.1)';
        });
        el.addEventListener('mouseleave', () => {
            follower.style.transform = 'translate(-50%, -50%) scale(1)';
            follower.style.backgroundColor = 'transparent';
        });
    });
    

    // 2. Scroll Reveal Animation (Intersection Observer)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Once it reveals, we can stop observing
                revealObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        revealObserver.observe(el);
    });

    // 3. Smooth Navigation for Navbar
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 80, // Adjust for fixed navbar height
                    behavior: 'smooth'
                });
            }
        });
    });

    // 4. Contact Form Submission (Supabase + EmailJS Integration)
    function setFormStatus(form, text, isError = false) {
        let statusEl = form.querySelector('.form-status');
        if (!statusEl) {
            statusEl = document.createElement('p');
            statusEl.className = 'form-status';
            statusEl.setAttribute('role', 'status');
            statusEl.setAttribute('aria-live', 'polite');
            form.appendChild(statusEl);
        }
        statusEl.textContent = text;
        statusEl.classList.toggle('is-error', isError);
        statusEl.classList.toggle('is-success', !isError && Boolean(text));
    }

    async function submitInquiryToSupabase(payload) {
        const client = supabaseClient || getSupabaseClient();
        if (!client) {
            throw new Error('Supabase library failed to load. Please refresh the page or check your internet connection.');
        }

        const { error } = await client.from('inquiries').insert([payload]);
        if (!error) return;

        // Fallback if the Supabase 'inquiries' table was created without a 'phone' column
        const isMissingPhoneCol = error.code === 'PGRST204' || /\bphone\b/i.test(error.message || '');
        if (!isMissingPhoneCol) throw error;

        const fallbackMessage = payload.phone
            ? `${payload.message ? payload.message + '\n\n' : ''}Phone: ${payload.phone}`
            : payload.message;

        const { error: retryError } = await client.from('inquiries').insert([{
            name: payload.name,
            email: payload.email,
            event_type: payload.event_type,
            message: fallbackMessage
        }]);
        if (retryError) throw retryError;
    }

    async function sendInquiryEmail(payload) {
        if (!window.emailjs || typeof EMAILJS_PUBLIC_KEY === 'undefined' || EMAILJS_PUBLIC_KEY === 'YOUR_EMAILJS_PUBLIC_KEY') {
            return false;
        }
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, payload);
        return true;
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            submitBtn.innerText = 'SENDING...';
            submitBtn.disabled = true;
            setFormStatus(contactForm, '');

            const formData = new FormData(contactForm);
            const raw = Object.fromEntries(formData.entries());
            const payload = {
                name: (raw.name || '').trim(),
                email: (raw.email || '').trim(),
                phone: (raw.phone || '').trim(),
                event_type: (raw.type || '').trim(),
                message: (raw.message || '').trim()
            };

            try {
                const [dbResult, emailResult] = await Promise.allSettled([
                    submitInquiryToSupabase(payload),
                    sendInquiryEmail(payload)
                ]);

                const dbOk = dbResult.status === 'fulfilled';
                const emailOk = emailResult.status === 'fulfilled' && emailResult.value === true;

                if (!dbOk) {
                    console.error('Supabase submission error:', dbResult.reason);
                }
                if (emailResult.status === 'rejected') {
                    console.error('EmailJS notification error:', emailResult.reason);
                }

                if (dbOk || emailOk) {
                    setFormStatus(contactForm, 'Your inquiry has been received. Our concierge will contact you shortly.');
                    contactForm.reset();
                } else {
                    const reason = dbResult.reason || emailResult.reason;
                    const message = (reason && reason.message)
                        ? reason.message
                        : 'Deepest apologies. There was a temporary glitch. Please email us directly.';
                    setFormStatus(contactForm, message, true);
                }
            } finally {
                submitBtn.innerText = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // 5. Navbar Background Change on Scroll
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            nav.style.padding = '1rem 0';
            nav.style.background = 'rgba(15, 15, 15, 0.95)';
        } else {
            nav.style.padding = '1.5rem 0';
            nav.style.background = 'linear-gradient(to bottom, rgba(15,15,15,0.8), transparent)';
        }
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('heroVideo');

    if (video) {
        video.addEventListener('timeupdate', function() {
            // Check if the video is within 0.1 seconds of the end
            if (this.currentTime >= this.duration - 0.1) {
                // Jump back to 2 seconds before the end
                this.currentTime = this.duration - 2.0;
                this.play();
            }
        });
    }

    // 6. Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when a link is clicked
        const navItems = navLinks.querySelectorAll('a');
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }
});