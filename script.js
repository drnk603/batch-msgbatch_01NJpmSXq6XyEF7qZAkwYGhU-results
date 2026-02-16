(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var app = window.__app;

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var context = this;
      var args = arguments;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() {
          inThrottle = false;
        }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (app.burgerInit) return;
    app.burgerInit = true;

    var toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    var nav = document.querySelector('.navbar-collapse');
    var body = document.body;

    if (!toggle || !nav) return;

    var isOpen = false;

    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      nav.classList.remove('show', 'is-open');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      nav.classList.add('show', 'is-open');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function toggleMenu() {
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function(e) {
      if (isOpen && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    var navLinks = document.querySelectorAll('.c-nav__link, .nav-link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        closeMenu();
      });
    }

    var resizeHandler = debounce(function() {
      if (window.innerWidth >= 1024 && isOpen) {
        closeMenu();
      }
    }, 200);

    window.addEventListener('resize', resizeHandler, { passive: true });
  }

  function initSmoothScroll() {
    if (app.smoothScrollInit) return;
    app.smoothScrollInit = true;

    function getHeaderHeight() {
      var header = document.querySelector('.l-header');
      return header ? header.offsetHeight : 64;
    }

    document.addEventListener('click', function(e) {
      var target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (!target) return;

      var href = target.getAttribute('href');
      if (!href || !href.startsWith('#') || href === '#' || href === '#!') return;

      var targetId = href.substring(1);
      var targetElement = document.getElementById(targetId);

      if (targetElement) {
        e.preventDefault();
        var headerHeight = getHeaderHeight();
        var elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
        var offsetPosition = elementPosition - headerHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  }

  function initScrollSpy() {
    if (app.scrollSpyInit) return;
    app.scrollSpyInit = true;

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.c-nav__link[href^="#"], .nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    function getHeaderHeight() {
      var header = document.querySelector('.l-header');
      return header ? header.offsetHeight : 64;
    }

    var handleScroll = throttle(function() {
      var scrollPos = window.pageYOffset + getHeaderHeight() + 50;
      var currentSection = null;

      for (var i = 0; i < sections.length; i++) {
        var section = sections[i];
        var sectionTop = section.offsetTop;
        var sectionBottom = sectionTop + section.offsetHeight;

        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
          currentSection = section.getAttribute('id');
          break;
        }
      }

      for (var j = 0; j < navLinks.length; j++) {
        var link = navLinks[j];
        var href = link.getAttribute('href');
        
        if (href && href.startsWith('#')) {
          var targetId = href.substring(1);
          
          if (targetId === currentSection) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
          } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
          }
        }
      }
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  function initActiveMenu() {
    if (app.activeMenuInit) return;
    app.activeMenuInit = true;

    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.c-nav__link, .nav-link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkPath = link.getAttribute('href');

      if (!linkPath || linkPath.startsWith('#')) continue;

      link.classList.remove('active');
      link.removeAttribute('aria-current');

      if (linkPath === currentPath || 
          (currentPath === '/' && linkPath === '/index.html') ||
          (currentPath === '/index.html' && linkPath === '/')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      } else if (linkPath && linkPath !== '/' && currentPath.indexOf(linkPath) === 0) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      }
    }
  }

  function initImages() {
    if (app.imagesInit) return;
    app.imagesInit = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      var isCritical = img.classList.contains('c-logo__img') || img.hasAttribute('data-critical');
      if (!isCritical && !img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function(e) {
        var failedImg = e.target;
        var svgPlaceholder = 'data:image/svg+xml,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect fill="#f0f0f0" width="400" height="300"/><text x="50%" y="50%" text-anchor="middle" fill="#999" font-size="18" font-family="sans-serif">Image unavailable</text></svg>'
        );
        failedImg.src = svgPlaceholder;
      });
    }
  }

  function initForms() {
    if (app.formsInit) return;
    app.formsInit = true;

    var forms = document.querySelectorAll('.c-form, form[data-form-type]');

    app.notify = function(message, type) {
      var container = document.querySelector('.toast-container');
      if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
      }

      var toastEl = document.createElement('div');
      toastEl.className = 'toast align-items-center text-white border-0';
      toastEl.style.backgroundColor = type === 'success' ? '#4caf50' : type === 'danger' ? '#d32f2f' : '#2c2c2c';
      toastEl.setAttribute('role', 'alert');
      toastEl.setAttribute('aria-live', 'assertive');
      toastEl.setAttribute('aria-atomic', 'true');

      toastEl.innerHTML = '<div class="d-flex"><div class="toast-body">' + message + '</div><button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button></div>';

      container.appendChild(toastEl);

      toastEl.querySelector('.btn-close').addEventListener('click', function() {
        toastEl.remove();
      });

      toastEl.style.display = 'block';
      setTimeout(function() {
        toastEl.remove();
      }, 5000);
    };

    function validateField(field) {
      var value = field.value.trim();
      var type = field.type;
      var name = field.name;
      var isRequired = field.hasAttribute('required') || field.hasAttribute('aria-required');

      if (isRequired && !value) {
        return 'Dieses Feld ist erforderlich.';
      }

      if (type === 'email' && value) {
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
        }
      }

      if (type === 'tel' && value && isRequired) {
        var phoneRegex = /^[\d\s\+\(\)\-]{10,20}$/;
        if (!phoneRegex.test(value)) {
          return 'Bitte geben Sie eine gültige Telefonnummer ein.';
        }
      }

      if ((name === 'firstName' || name === 'lastName' || name === 'name') && value) {
        var nameRegex = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
        if (!nameRegex.test(value)) {
          return 'Name darf nur Buchstaben enthalten (min. 2 Zeichen).';
        }
      }

      if (name === 'message' && value && isRequired) {
        if (value.length < 10) {
          return 'Die Nachricht muss mindestens 10 Zeichen lang sein.';
        }
      }

      if (type === 'checkbox' && isRequired && !field.checked) {
        return 'Bitte akzeptieren Sie die Datenschutzbestimmungen.';
      }

      return null;
    }

    function showError(field, message) {
      field.classList.add('is-invalid');
      var feedback = field.parentElement.querySelector('.invalid-feedback');
      if (!feedback) {
        feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        field.parentElement.appendChild(feedback);
      }
      feedback.textContent = message;
      feedback.classList.add('is-visible');
    }

    function clearError(field) {
      field.classList.remove('is-invalid');
      var feedback = field.parentElement.querySelector('.invalid-feedback');
      if (feedback) {
        feedback.classList.remove('is-visible');
      }
    }

    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var currentForm = e.target;
        var fields = currentForm.querySelectorAll('input:not([type="hidden"]), textarea, select');
        var isValid = true;

        for (var j = 0; j < fields.length; j++) {
          var field = fields[j];
          var error = validateField(field);
          
          if (error) {
            showError(field, error);
            isValid = false;
            if (isValid === false && j === 0) {
              field.focus();
            }
          } else {
            clearError(field);
          }
        }

        if (!isValid) {
          app.notify('Bitte korrigieren Sie die Fehler im Formular.', 'danger');
          return;
        }

        var submitBtn = currentForm.querySelector('button[type="submit"]');
        var originalText = submitBtn ? submitBtn.innerHTML : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet...';
        }

        setTimeout(function() {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }

          app.notify('Vielen Dank! Ihre Nachricht wurde erfolgreich gesendet.', 'success');
          
          setTimeout(function() {
            window.location.href = 'thank_you.html';
          }, 1500);
        }, 1000);
      });

      var formFields = form.querySelectorAll('input:not([type="hidden"]), textarea, select');
      for (var k = 0; k < formFields.length; k++) {
        formFields[k].addEventListener('blur', function(e) {
          var error = validateField(e.target);
          if (error) {
            showError(e.target, error);
          } else {
            clearError(e.target);
          }
        });

        formFields[k].addEventListener('input', function(e) {
          if (e.target.classList.contains('is-invalid')) {
            clearError(e.target);
          }
        });
      }
    }
  }

  function initScrollToTop() {
    if (app.scrollToTopInit) return;
    app.scrollToTopInit = true;

    var scrollBtn = document.querySelector('[data-scroll-top], .scroll-to-top');
    if (!scrollBtn) return;

    var handleScroll = throttle(function() {
      if (window.pageYOffset > 300) {
        scrollBtn.classList.add('is-visible');
      } else {
        scrollBtn.classList.remove('is-visible');
      }
    }, 200);

    scrollBtn.addEventListener('click', function(e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  function initCountUp() {
    if (app.countUpInit) return;
    app.countUpInit = true;

    var counters = document.querySelectorAll('[data-count]');
    if (counters.length === 0) return;

    var hasStarted = [];

    function animateCounter(element, index) {
      if (hasStarted[index]) return;
      hasStarted[index] = true;

      var target = parseInt(element.getAttribute('data-count'), 10);
      var duration = 2000;
      var start = 0;
      var startTime = null;

      function updateCounter(currentTime) {
        if (!startTime) startTime = currentTime;
        var progress = currentTime - startTime;
        var percentage = Math.min(progress / duration, 1);
        var current = Math.floor(start + (target - start) * percentage);
        
        element.textContent = current.toLocaleString('de-DE');
        
        if (percentage < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          element.textContent = target.toLocaleString('de-DE');
        }
      }

      requestAnimationFrame(updateCounter);
    }

    var observer = new IntersectionObserver(function(entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var element = entries[i].target;
          var index = Array.prototype.indexOf.call(counters, element);
          animateCounter(element, index);
        }
      }
    }, { threshold: 0.5 });

    for (var i = 0; i < counters.length; i++) {
      hasStarted[i] = false;
      observer.observe(counters[i]);
    }
  }

  function initPrivacyModal() {
    if (app.privacyModalInit) return;
    app.privacyModalInit = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"]');
    
    for (var i = 0; i < privacyLinks.length; i++) {
      privacyLinks[i].addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href && href.indexOf('#') === -1) {
          return;
        }
      });
    }
  }

  function initRippleEffect() {
    if (app.rippleInit) return;
    app.rippleInit = true;

    var buttons = document.querySelectorAll('.c-button, .btn');

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function(e) {
        var button = this;
        button.classList.add('is-active');
        setTimeout(function() {
          button.classList.remove('is-active');
        }, 300);
      });
    }
  }

  app.init = function() {
    if (app.initialized) return;
    app.initialized = true;

    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initImages();
    initForms();
    initScrollToTop();
    initCountUp();
    initPrivacyModal();
    initRippleEffect();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }

})();
