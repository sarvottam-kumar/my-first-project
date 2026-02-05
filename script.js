// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
    
    // ============ MUSIC CONTROL ============
    const bgMusic = document.getElementById('bgMusic');
    const musicToggle = document.getElementById('musicToggle');
    const storyVideo = document.getElementById('storyVideo');
    const videoModal = document.getElementById('videoModal');
    
    let isPlaying = false;
    let musicWasPausedByVideo = false;

    // Function to play music
    function playMusic() {
        if (!isPlaying) {
            bgMusic.play().catch(e => {
                console.log('Audio play failed:', e);
            });
            isPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    }

    // Function to pause music
    function pauseMusic() {
        if (isPlaying) {
            bgMusic.pause();
            isPlaying = false;
            musicToggle.classList.remove('playing');
            musicToggle.innerHTML = '<i class="fas fa-music"></i>';
        }
    }

    // Function to resume music
    function resumeMusic() {
        if (!isPlaying) {
            bgMusic.play().catch(e => {
                console.log('Audio resume failed:', e);
            });
            isPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    }

    // Toggle music on button click
    musicToggle.addEventListener('click', function() {
        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    });

    // Auto-play music when page loads (after user interaction due to browser policy)
    document.addEventListener('click', function() {
        if (!isPlaying && !musicWasPausedByVideo) {
            playMusic();
        }
    }, { once: true });

    // Try to auto-play on page load (might be blocked)
    setTimeout(() => {
        playMusic();
    }, 500);

    // ============ VIDEO CONTROLS ============
    if (storyVideo) {
        // When video starts playing
        storyVideo.addEventListener('play', function() {
            if (isPlaying) {
                pauseMusic();
                musicWasPausedByVideo = true;
            }
        });

        // When video is paused
        storyVideo.addEventListener('pause', function() {
            // Check if video ended or was manually paused
            if (storyVideo.currentTime < storyVideo.duration - 0.1) {
                // Manually paused, don't resume music
                musicWasPausedByVideo = false;
            }
        });

        // When video ends
        storyVideo.addEventListener('ended', function() {
            // Resume music when video finishes
            if (musicWasPausedByVideo) {
                resumeMusic();
                musicWasPausedByVideo = false;
            }
        });

        // When video is closed/modal is closed
        if (videoModal) {
            videoModal.addEventListener('click', function(e) {
                if (e.target === videoModal) {
                    // Modal clicked outside, close it
                    closeModal(videoModal);
                }
            });
        }
    }

    // Smooth scroll for scroll indicator
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', function() {
            document.querySelector('.main-content').scrollIntoView({ 
                behavior: 'smooth' 
            });
        });
    }

    // Modal Elements
    const galleryModal = document.getElementById('galleryModal');
    const letterModal = document.getElementById('letterModal');
    const finalModal = document.getElementById('finalModal');

    // Card Elements
    const cards = document.querySelectorAll('.card');
    const finallyBtn = document.querySelector('.finally-btn');

    // Close buttons
    const closeBtns = document.querySelectorAll('.close-btn');

    // ============ CARD CLICK EVENTS ============
    cards.forEach(card => {
        card.addEventListener('click', function() {
            const cardType = this.getAttribute('data-card');
            
            // Add click animation
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);

            // Open appropriate modal
            setTimeout(() => {
                switch(cardType) {
                    case 'gallery':
                        openModal(galleryModal);
                        initGalleryEffects();
                        break;
                    case 'letter':
                        openModal(letterModal);
                        typeLetterEffect();
                        break;
                    case 'video':
                        openModal(videoModal);
                        break;
                }
            }, 300);
        });
    });

    // ============ FINALLY BUTTON ============
    finallyBtn.addEventListener('click', function() {
        this.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.style.transform = '';
            openModal(finalModal);
            startConfetti();
        }, 200);
    });

    // ============ MODAL FUNCTIONS ============
    function openModal(modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Stop and reset video if closing video modal
        if (modal === videoModal && storyVideo) {
            storyVideo.pause();
            storyVideo.currentTime = 0;
            
            // Resume background music
            if (musicWasPausedByVideo) {
                resumeMusic();
                musicWasPausedByVideo = false;
            }
        }
    }

    // ============ CLOSE BUTTON EVENTS ============
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            [galleryModal, letterModal, videoModal, finalModal].forEach(modal => {
                if (modal && modal.style.display === 'block') {
                    closeModal(modal);
                }
            });
        }
    });

    // ============ GALLERY EFFECTS ============
    function initGalleryEffects() {
        const galleryItems = document.querySelectorAll('.gallery-item');
        
        galleryItems.forEach((item, index) => {
            item.style.opacity = '0';
            item.style.transform = 'scale(0.8)';
            
            setTimeout(() => {
                item.style.transition = 'all 0.5s ease';
                item.style.opacity = '1';
                item.style.transform = 'scale(1)';
            }, index * 100);
        });

        // Lightbox effect for gallery images
        galleryItems.forEach(item => {
            item.addEventListener('click', function() {
                const img = this.querySelector('img');
                const lightbox = createLightbox(img.src);
                document.body.appendChild(lightbox);
            });
        });
    }

    // Create Lightbox
    function createLightbox(imgSrc) {
        const lightbox = document.createElement('div');
        lightbox.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            z-index: 10000;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
        `;

        const img = document.createElement('img');
        img.src = imgSrc;
        img.style.cssText = `
            max-width: 90%;
            max-height: 90%;
            border-radius: 10px;
            box-shadow: 0 0 50px rgba(255, 105, 180, 0.5);
        `;

        lightbox.appendChild(img);

        lightbox.addEventListener('click', function() {
            document.body.removeChild(lightbox);
        });

        return lightbox;
    }

    // ============ LETTER TYPING EFFECT ============
    function typeLetterEffect() {
    const letterBody = document.querySelector('.letter-body');
    const originalHTML = letterBody.innerHTML;
    letterBody.style.opacity = '0';
    
    setTimeout(() => {
        letterBody.style.transition = 'opacity 1s ease';
        letterBody.style.opacity = '1';
    }, 300);
}

    // ============ CONFETTI EFFECT ============
    function startConfetti() {
        const duration = 5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10001 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            // Create confetti particles
            createConfettiParticles(particleCount);
        }, 250);
    }

    function createConfettiParticles(count) {
        const colors = ['#ff69b4', '#ff1493', '#ffd700', '#fff', '#ff85c0'];
        
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                top: -10px;
                left: ${Math.random() * 100}%;
                z-index: 10001;
                border-radius: 50%;
                pointer-events: none;
            `;

            document.body.appendChild(particle);

            const duration = Math.random() * 3 + 2;
            const delay = Math.random() * 0.5;
            
            particle.animate([
                { 
                    transform: 'translateY(0) rotate(0deg)',
                    opacity: 1
                },
                { 
                    transform: `translateY(${window.innerHeight + 10}px) rotate(${Math.random() * 720}deg)`,
                    opacity: 0
                }
            ], {
                duration: duration * 1000,
                delay: delay * 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });

            setTimeout(() => {
                document.body.removeChild(particle);
            }, (duration + delay) * 1000);
        }
    }

    // ============ PARALLAX EFFECT ============
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        const heroContent = document.querySelector('.hero-content');
        
        if (hero && heroContent) {
            heroContent.style.transform = `translateY(${scrolled * 0.5}px)`;
            heroContent.style.opacity = 1 - (scrolled / 500);
        }
    });

    // Add floating animation to cards
    cards.forEach((card, index) => {
        setInterval(() => {
            if (!card.matches(':hover')) {
                card.style.animation = 'none';
                setTimeout(() => {
                    card.style.animation = `float ${3 + index * 0.5}s ease-in-out infinite`;
                }, 10);
            }
        }, (3 + index * 0.5) * 1000);
    });

    // Create CSS animation for floating
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% {
                transform: translateY(0);
            }
            50% {
                transform: translateY(-10px);
            }
        }
    `;
    document.head.appendChild(style);

    // Add particle effect on mouse move
    let lastParticleTime = 0;
    document.addEventListener('mousemove', function(e) {
        const now = Date.now();
        if (now - lastParticleTime > 50) {
            createMouseParticle(e.clientX, e.clientY);
            lastParticleTime = now;
        }
    });

    function createMouseParticle(x, y) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 5px;
            height: 5px;
            background: #ff69b4;
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            left: ${x}px;
            top: ${y}px;
            opacity: 0.6;
        `;

        document.body.appendChild(particle);

        particle.animate([
            { 
                transform: 'scale(1)',
                opacity: 0.6
            },
            { 
                transform: 'scale(0)',
                opacity: 0
            }
        ], {
            duration: 1000,
            easing: 'ease-out'
        });

        setTimeout(() => {
            document.body.removeChild(particle);
        }, 1000);
    }

    // Add entrance animation for main content
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    // Observe cards
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = 'all 0.6s ease';
        observer.observe(card);
    });

    // Observe section title
    const sectionTitle = document.querySelector('.section-title');
    if (sectionTitle) {
        sectionTitle.style.opacity = '0';
        sectionTitle.style.transform = 'translateY(-30px)';
        sectionTitle.style.transition = 'all 0.8s ease';
        observer.observe(sectionTitle);
    }

    // Add glow effect to finally button
    const finallyBtnGlow = document.querySelector('.finally-btn');
    setInterval(() => {
        finallyBtnGlow.style.boxShadow = '0 10px 30px rgba(255, 20, 147, 0.4)';
        setTimeout(() => {
            finallyBtnGlow.style.boxShadow = '0 10px 50px rgba(255, 20, 147, 0.8)';
        }, 1000);
    }, 2000);

    console.log('Birthday website loaded successfully! 🎉❤️');
    console.log('✨ Audio auto-plays on page load!');
    console.log('🎬 Video pauses background music automatically!');
});

// Prevent right-click context menu (optional, for protection)
document.addEventListener('contextmenu', function(e) {
    // Uncomment to disable right-click
    // e.preventDefault();
});

// Loading animation
window.addEventListener('load', function() {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 1s ease';
        document.body.style.opacity = '1';
    }, 100);
});