class AgroMedPresentation {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = 11;
        this.slides = document.querySelectorAll('.slide');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.currentSlideSpan = document.getElementById('currentSlide');
        this.totalSlidesSpan = document.getElementById('totalSlides');
        this.progressFill = document.getElementById('progressFill');
        
        // Animation and interaction states
        this.isTransitioning = false;
        this.autoAdvanceTimer = null;
        this.autoAdvanceEnabled = false;
        
        this.init();
    }
    
    init() {
        // Set initial state
        this.updateSlideCounter();
        this.updateProgressBar();
        this.updateNavigationButtons();
        
        // Add event listeners with improved handling
        this.prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.previousSlide();
        });
        
        this.nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.nextSlide();
        });
        
        // Also add mousedown events for better responsiveness
        this.prevBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
        });
        
        this.nextBtn.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
        });
        
        // Enhanced keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Touch/swipe support for mobile
        this.addTouchSupport();
        
        // Mouse wheel navigation
        this.addWheelSupport();
        
        // Visibility change handling (pause when tab is not active)
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // Set total slides display
        this.totalSlidesSpan.textContent = this.totalSlides;
        
        // Initialize accessibility features
        this.initAccessibility();
        
        // Add agricultural theme enhancements
        this.addThemeEnhancements();
        
        console.log('🌱 Agro Med Presentation initialized successfully!');
        console.log('Navigation: Arrow keys, mouse wheel, or touch gestures');
        console.log('Help: Press ? for keyboard shortcuts');
    }
    
    showSlide(slideNumber, direction = 'next') {
        if (slideNumber < 1 || slideNumber > this.totalSlides) {
            return false;
        }
        
        // Prevent rapid clicking during transitions
        if (this.isTransitioning) {
            return false;
        }
        
        this.isTransitioning = true;
        
        // Remove active class from current slide
        this.slides.forEach((slide, index) => {
            slide.classList.remove('active', 'prev');
            if (index + 1 === this.currentSlide) {
                slide.classList.add(direction === 'next' ? 'prev' : 'next');
            }
        });
        
        // Add active class to target slide with animation
        const targetSlide = document.querySelector(`[data-slide="${slideNumber}"]`);
        if (targetSlide) {
            // Reset animation delay for slide content
            this.resetContentAnimations(targetSlide);
            
            setTimeout(() => {
                targetSlide.classList.add('active');
                this.playSlideEntranceEffects(targetSlide);
            }, 50);
        }
        
        this.currentSlide = slideNumber;
        this.updateSlideCounter();
        this.updateProgressBar();
        this.updateNavigationButtons();
        
        // Update page title for better accessibility
        this.updatePageTitle();
        
        // Re-enable transitions after animation completes
        setTimeout(() => {
            this.isTransitioning = false;
        }, 400);
        
        // Announce slide change for screen readers
        this.announceSlideChange();
        
        return true;
    }
    
    nextSlide() {
        if (this.currentSlide < this.totalSlides && !this.isTransitioning) {
            this.showSlide(this.currentSlide + 1, 'next');
            this.pauseAutoAdvance();
        }
    }
    
    previousSlide() {
        if (this.currentSlide > 1 && !this.isTransitioning) {
            this.showSlide(this.currentSlide - 1, 'prev');
            this.pauseAutoAdvance();
        }
    }
    
    goToSlide(slideNumber) {
        if (this.isTransitioning) return false;
        const direction = slideNumber > this.currentSlide ? 'next' : 'prev';
        return this.showSlide(slideNumber, direction);
    }
    
    updateSlideCounter() {
        this.currentSlideSpan.textContent = this.currentSlide;
        
        // Add slide type indicator
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        const slideTitle = currentSlideElement?.querySelector('.slide-title, .main-title')?.textContent || `Slide ${this.currentSlide}`;
        
        // Update browser history for bookmarking
        if (history.replaceState) {
            history.replaceState(null, slideTitle, `#slide-${this.currentSlide}`);
        }
    }
    
    updateProgressBar() {
        const progress = (this.currentSlide / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;
        
        // Add progress bar accessibility
        this.progressFill.setAttribute('aria-valuenow', this.currentSlide);
        this.progressFill.setAttribute('aria-valuemax', this.totalSlides);
    }
    
    updateNavigationButtons() {
        // Disable/enable navigation buttons based on current slide
        const isFirstSlide = this.currentSlide === 1;
        const isLastSlide = this.currentSlide === this.totalSlides;
        
        this.prevBtn.disabled = isFirstSlide;
        this.nextBtn.disabled = isLastSlide;
        
        // Update button accessibility
        this.prevBtn.setAttribute('aria-disabled', isFirstSlide);
        this.nextBtn.setAttribute('aria-disabled', isLastSlide);
        
        // Update button tooltips
        this.prevBtn.title = isFirstSlide ? 'Already at first slide' : 'Previous slide';
        this.nextBtn.title = isLastSlide ? 'Already at last slide' : 'Next slide';
        
        // Visual feedback for disabled state
        if (isFirstSlide) {
            this.prevBtn.style.opacity = '0.5';
            this.prevBtn.style.cursor = 'not-allowed';
        } else {
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.cursor = 'pointer';
        }
        
        if (isLastSlide) {
            this.nextBtn.style.opacity = '0.5';
            this.nextBtn.style.cursor = 'not-allowed';
        } else {
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.cursor = 'pointer';
        }
    }
    
    handleKeyboard(event) {
        // Prevent default behavior for navigation keys
        const navigationKeys = ['ArrowLeft', 'ArrowRight', 'Space', 'Home', 'End', 'PageUp', 'PageDown'];
        if (navigationKeys.includes(event.key)) {
            event.preventDefault();
        }
        
        // Don't handle keyboard if transitioning
        if (this.isTransitioning) return;
        
        switch (event.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
            case 'PageDown':
                this.nextSlide();
                break;
            case 'ArrowLeft':
            case 'PageUp':
                this.previousSlide();
                break;
            case 'Home':
                this.goToSlide(1);
                break;
            case 'End':
                this.goToSlide(this.totalSlides);
                break;
            case 'Escape':
                this.hideKeyboardHelp();
                break;
            case '?':
                this.toggleKeyboardHelp();
                break;
            case 'f':
            case 'F':
                if (event.ctrlKey || event.metaKey) return; // Don't interfere with browser find
                this.toggleFullscreen();
                break;
            case 'a':
            case 'A':
                if (event.ctrlKey || event.metaKey) return; // Don't interfere with select all
                this.toggleAutoAdvance();
                break;
        }
    }
    
    addTouchSupport() {
        let touchStartX = 0;
        let touchEndX = 0;
        let touchStartY = 0;
        let touchEndY = 0;
        let touchStartTime = 0;
        
        const slidesContainer = document.getElementById('slidesContainer');
        
        const handleTouchStart = (e) => {
            const touch = e.changedTouches[0];
            touchStartX = touch.screenX;
            touchStartY = touch.screenY;
            touchStartTime = Date.now();
        };
        
        const handleTouchEnd = (e) => {
            if (this.isTransitioning) return; // Prevent during transitions
            
            const touch = e.changedTouches[0];
            touchEndX = touch.screenX;
            touchEndY = touch.screenY;
            
            const touchDuration = Date.now() - touchStartTime;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;
            const minSwipeDistance = 50;
            const maxSwipeTime = 500; // milliseconds
            
            // Ignore if touch was too long (likely scrolling)
            if (touchDuration > maxSwipeTime) return;
            
            // Check if horizontal swipe is more significant than vertical
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        // Swipe right (go to previous slide)
                        this.previousSlide();
                    } else {
                        // Swipe left (go to next slide)
                        this.nextSlide();
                    }
                }
            }
        };
        
        slidesContainer.addEventListener('touchstart', handleTouchStart, { passive: true });
        slidesContainer.addEventListener('touchend', handleTouchEnd, { passive: true });
    }
    
    addWheelSupport() {
        let wheelTimeout;
        let isWheelActive = false;
        
        document.addEventListener('wheel', (e) => {
            if (this.isTransitioning || isWheelActive) return;
            
            // Prevent default scrolling
            e.preventDefault();
            
            isWheelActive = true;
            
            // Debounce wheel events
            clearTimeout(wheelTimeout);
            wheelTimeout = setTimeout(() => {
                if (e.deltaY > 0) {
                    this.nextSlide();
                } else if (e.deltaY < 0) {
                    this.previousSlide();
                }
                
                // Reset wheel active state
                setTimeout(() => {
                    isWheelActive = false;
                }, 100);
            }, 50);
        }, { passive: false });
    }
    
    initAccessibility() {
        // Create live region for announcements
        const liveRegion = document.createElement('div');
        liveRegion.id = 'slide-announcer';
        liveRegion.className = 'sr-only';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        document.body.appendChild(liveRegion);
        
        // Add progress bar accessibility
        this.progressFill.setAttribute('role', 'progressbar');
        this.progressFill.setAttribute('aria-label', 'Presentation progress');
        this.progressFill.setAttribute('aria-valuemin', '1');
        
        // Add slide navigation landmarks
        this.slides.forEach((slide, index) => {
            slide.setAttribute('role', 'region');
            slide.setAttribute('aria-label', `Slide ${index + 1} of ${this.totalSlides}`);
        });
    }
    
    updatePageTitle() {
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        const slideTitle = currentSlideElement?.querySelector('.slide-title, .main-title')?.textContent;
        
        if (slideTitle) {
            document.title = `${slideTitle} - Agro Med Presentation`;
        } else {
            document.title = `Slide ${this.currentSlide} - Agro Med Presentation`;
        }
    }
    
    announceSlideChange() {
        const announcer = document.getElementById('slide-announcer');
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        const slideTitle = currentSlideElement?.querySelector('.slide-title, .main-title')?.textContent || `Slide ${this.currentSlide}`;
        
        if (announcer) {
            announcer.textContent = `${slideTitle}, slide ${this.currentSlide} of ${this.totalSlides}`;
        }
    }
    
    resetContentAnimations(slideElement) {
        const elements = slideElement.querySelectorAll('.slide-content > *');
        elements.forEach((el, index) => {
            el.style.animationDelay = `${0.2 + (index * 0.1)}s`;
        });
    }
    
    playSlideEntranceEffects(slideElement) {
        // Add special effects for different slide types
        const slideIcon = slideElement.querySelector('.slide-icon, .title-icon, .closing-icon');
        if (slideIcon) {
            slideIcon.style.animation = 'bounceIn 0.8s ease-out';
        }
        
        // Animate list items sequentially
        const listItems = slideElement.querySelectorAll('.bullet-list li, .numbered-list li');
        listItems.forEach((item, index) => {
            item.style.animationDelay = `${0.4 + (index * 0.1)}s`;
        });
    }
    
    handleVisibilityChange() {
        if (document.hidden && this.autoAdvanceEnabled) {
            this.pauseAutoAdvance();
        } else if (!document.hidden && this.autoAdvanceEnabled) {
            this.startAutoAdvance();
        }
    }
    
    // Auto-advance functionality
    startAutoAdvance(delay = 10000) { // 10 seconds default
        this.pauseAutoAdvance(); // Clear any existing timer
        
        this.autoAdvanceTimer = setTimeout(() => {
            if (this.currentSlide < this.totalSlides) {
                this.nextSlide();
                this.startAutoAdvance(delay);
            } else {
                this.autoAdvanceEnabled = false;
                this.showAutoAdvanceMessage('Presentation completed');
            }
        }, delay);
        
        this.autoAdvanceEnabled = true;
        this.showAutoAdvanceMessage(`Auto-advance enabled (${delay/1000}s intervals)`);
    }
    
    pauseAutoAdvance() {
        if (this.autoAdvanceTimer) {
            clearTimeout(this.autoAdvanceTimer);
            this.autoAdvanceTimer = null;
        }
    }
    
    toggleAutoAdvance() {
        if (this.autoAdvanceEnabled) {
            this.pauseAutoAdvance();
            this.autoAdvanceEnabled = false;
            this.showAutoAdvanceMessage('Auto-advance disabled');
        } else {
            this.startAutoAdvance();
        }
    }
    
    showAutoAdvanceMessage(message) {
        // Create temporary notification
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 24px;
            background: linear-gradient(135deg, #22c55e, #16a34a);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Keyboard help functionality
    toggleKeyboardHelp() {
        let helpOverlay = document.querySelector('.keyboard-help-overlay');
        
        if (!helpOverlay) {
            helpOverlay = this.createKeyboardHelpOverlay();
            document.body.appendChild(helpOverlay);
        }
        
        helpOverlay.classList.toggle('hidden');
    }
    
    hideKeyboardHelp() {
        const helpOverlay = document.querySelector('.keyboard-help-overlay');
        if (helpOverlay) {
            helpOverlay.classList.add('hidden');
        }
    }
    
    createKeyboardHelpOverlay() {
        const helpOverlay = document.createElement('div');
        helpOverlay.className = 'keyboard-help-overlay hidden';
        helpOverlay.innerHTML = `
            <div class="keyboard-help-content">
                <h3>🌱 Keyboard Shortcuts</h3>
                <ul>
                    <li><span>Next slide</span><kbd>→</kbd> or <kbd>Space</kbd></li>
                    <li><span>Previous slide</span><kbd>←</kbd></li>
                    <li><span>First slide</span><kbd>Home</kbd></li>
                    <li><span>Last slide</span><kbd>End</kbd></li>
                    <li><span>Fullscreen toggle</span><kbd>F</kbd></li>
                    <li><span>Auto-advance toggle</span><kbd>A</kbd></li>
                    <li><span>Help toggle</span><kbd>?</kbd></li>
                    <li><span>Close help</span><kbd>Esc</kbd></li>
                </ul>
                <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--color-border); font-size: 12px; color: var(--color-text-secondary); text-align: center;">
                    🖱️ Mouse wheel, touch gestures also supported
                </div>
            </div>
        `;
        
        // Close on click outside
        helpOverlay.addEventListener('click', (e) => {
            if (e.target === helpOverlay) {
                this.hideKeyboardHelp();
            }
        });
        
        return helpOverlay;
    }
    
    // Fullscreen functionality
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    addThemeEnhancements() {
        // Add agricultural theme particles effect
        this.createParticlesEffect();
        
        // Add slide-specific theme variations
        this.addSlideThemes();
        
        // Enhanced visual feedback for interactions
        this.addInteractionEffects();
    }
    
    createParticlesEffect() {
        // Subtle floating agricultural particles
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'particles-container';
        particlesContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 0;
            overflow: hidden;
        `;
        
        // Create floating agricultural symbols
        const symbols = ['🌱', '🍃', '🌾', '💚'];
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            particle.style.cssText = `
                position: absolute;
                font-size: ${12 + Math.random() * 8}px;
                opacity: ${0.1 + Math.random() * 0.2};
                animation: float ${10 + Math.random() * 10}s infinite linear;
                left: ${Math.random() * 100}%;
                animation-delay: ${Math.random() * 10}s;
            `;
            particlesContainer.appendChild(particle);
        }
        
        // Add CSS for particle animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes float {
                from {
                    transform: translateY(100vh) rotate(0deg);
                }
                to {
                    transform: translateY(-100px) rotate(360deg);
                }
            }
            
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(particlesContainer);
    }
    
    addSlideThemes() {
        // Add special styling for different slide types
        this.slides.forEach((slide, index) => {
            const slideNumber = index + 1;
            
            // Add slide-specific classes for enhanced theming
            switch(slideNumber) {
                case 1: // Title
                    slide.classList.add('title-slide-theme');
                    break;
                case 2: // Problem
                    slide.classList.add('problem-slide-theme');
                    break;
                case 6: // Workflow
                    slide.classList.add('workflow-slide-theme');
                    break;
                case 11: // Closing
                    slide.classList.add('closing-slide-theme');
                    break;
            }
        });
    }
    
    addInteractionEffects() {
        // Enhanced button feedback - bind methods properly to avoid duplicate listeners
        const handleMouseDown = (e) => {
            e.target.style.transform = 'scale(0.95)';
        };
        
        const handleMouseUp = (e) => {
            e.target.style.transform = 'scale(1.05)';
            setTimeout(() => {
                e.target.style.transform = '';
            }, 100);
        };
        
        const handleMouseLeave = (e) => {
            e.target.style.transform = '';
        };
        
        [this.prevBtn, this.nextBtn].forEach(btn => {
            btn.addEventListener('mousedown', handleMouseDown);
            btn.addEventListener('mouseup', handleMouseUp);
            btn.addEventListener('mouseleave', handleMouseLeave);
        });
        
        // Add ripple effect to clickable elements
        document.querySelectorAll('button, .team-card, .tech-category').forEach(el => {
            el.addEventListener('click', this.createRippleEffect);
        });
    }
    
    createRippleEffect(e) {
        const ripple = document.createElement('div');
        const rect = e.currentTarget.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: rgba(34, 197, 94, 0.3);
            border-radius: 50%;
            transform: scale(0);
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
            animation: ripple 0.6s ease-out;
        `;
        
        const rippleStyle = document.createElement('style');
        rippleStyle.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(rippleStyle);
        
        e.currentTarget.style.position = 'relative';
        e.currentTarget.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
    
    // Public API methods
    getCurrentSlideInfo() {
        const currentSlideElement = document.querySelector(`[data-slide="${this.currentSlide}"]`);
        const title = currentSlideElement?.querySelector('.slide-title, .main-title')?.textContent || `Slide ${this.currentSlide}`;
        
        return {
            current: this.currentSlide,
            total: this.totalSlides,
            title: title,
            progress: (this.currentSlide / this.totalSlides) * 100
        };
    }
    
    // Export presentation data (for debugging or external use)
    exportPresentationData() {
        return {
            title: 'Agro Med - Smart Crop Disease Detection',
            currentSlide: this.currentSlide,
            totalSlides: this.totalSlides,
            progress: this.getCurrentSlideInfo().progress,
            autoAdvanceEnabled: this.autoAdvanceEnabled
        };
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize the presentation
    const presentation = new AgroMedPresentation();
    
    // Add fullscreen support button
    const addFullscreenButton = () => {
        const fullscreenBtn = document.createElement('button');
        fullscreenBtn.className = 'nav-btn';
        fullscreenBtn.title = 'Toggle fullscreen (F)';
        fullscreenBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
        `;
        
        fullscreenBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            presentation.toggleFullscreen();
        });
        
        const navControls = document.querySelector('.nav-controls');
        navControls.insertBefore(fullscreenBtn, navControls.firstChild);
    };
    
    // Check for hash-based navigation (deep linking)
    const initializeFromHash = () => {
        const hash = window.location.hash;
        if (hash.startsWith('#slide-')) {
            const slideNumber = parseInt(hash.replace('#slide-', ''));
            if (slideNumber >= 1 && slideNumber <= presentation.totalSlides) {
                presentation.goToSlide(slideNumber);
            }
        }
    };
    
    // Add fullscreen button
    addFullscreenButton();
    
    // Initialize from URL hash
    initializeFromHash();
    
    // Handle browser back/forward buttons
    window.addEventListener('popstate', initializeFromHash);
    
    // Handle fullscreen change events
    document.addEventListener('fullscreenchange', () => {
        const fullscreenBtn = document.querySelector('.nav-controls .nav-btn');
        if (document.fullscreenElement) {
            fullscreenBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
                </svg>
            `;
            fullscreenBtn.title = 'Exit fullscreen (F)';
        } else {
            fullscreenBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                </svg>
            `;
            fullscreenBtn.title = 'Toggle fullscreen (F)';
        }
    });
    
    // Make presentation globally available for external control/debugging
    window.agroMedPresentation = presentation;
    
    // Welcome message
    console.log('🌱 Welcome to Agro Med Presentation!');
    console.log('🎮 Controls:');
    console.log('  → Arrow keys or mouse wheel for navigation');
    console.log('  → Touch/swipe gestures on mobile');
    console.log('  → Press ? for full keyboard shortcuts');
    console.log('  → Press F for fullscreen mode');
    console.log('  → Press A to toggle auto-advance');
    console.log('📊 Current slide data:', presentation.getCurrentSlideInfo());
    
    // Performance monitoring (optional)
    if ('performance' in window) {
        const loadTime = performance.now();
        console.log(`⚡ Presentation loaded in ${Math.round(loadTime)}ms`);
    }
});

// Service worker registration for offline capability (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable offline functionality
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered:', registration))
        //     .catch(error => console.log('SW registration failed:', error));
    });
}

// Export for module environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AgroMedPresentation;
}