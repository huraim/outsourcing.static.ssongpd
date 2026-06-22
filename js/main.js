(function () {
  'use strict';

  var ALLOWED_PATHS = ['livepl.html', 'index.html', './livepl.html', './index.html', '/', './'];

  function isAllowedLink(anchor) {
    if (anchor.hasAttribute('data-allow-navigate')) {
      return true;
    }

    var href = anchor.getAttribute('href');
    if (!href || href === '#' || href.indexOf('javascript:') === 0) {
      return false;
    }

    return ALLOWED_PATHS.some(function (allowedPath) {
      return href === allowedPath || href.endsWith(allowedPath);
    });
  }

  function initLinkGuard() {
    document.addEventListener('click', function (event) {
      var anchor = event.target.closest('a');
      if (!anchor || isAllowedLink(anchor)) {
        return;
      }
      event.preventDefault();
    });
  }

  function initSsongpdLogo() {
    document.querySelectorAll('.logo-btn img').forEach(function (logoImage) {
      logoImage.setAttribute('src', 'assets/icons/logo_full_ssongpd.svg');
    });
  }

  function slideToggle(element, duration) {
    if (!element) {
      return;
    }

    var computedDisplay = window.getComputedStyle(element).display;
    var isHidden = computedDisplay === 'none';

    if (isHidden) {
      element.style.display = 'block';
      element.style.overflow = 'hidden';
      element.style.height = '0';
      element.offsetHeight;
      element.style.transition = 'height ' + duration + 'ms ease';
      element.style.height = element.scrollHeight + 'px';

      window.setTimeout(function () {
        element.style.removeProperty('height');
        element.style.removeProperty('overflow');
        element.style.removeProperty('transition');
      }, duration);
      return;
    }

    element.style.overflow = 'hidden';
    element.style.height = element.scrollHeight + 'px';
    element.offsetHeight;
    element.style.transition = 'height ' + duration + 'ms ease';
    element.style.height = '0';

    window.setTimeout(function () {
      element.style.display = 'none';
      element.style.removeProperty('height');
      element.style.removeProperty('overflow');
      element.style.removeProperty('transition');
    }, duration);
  }

  function initPcGnbMegaMenu() {
    var upGnb = document.querySelector('.up-gnb');
    var upGnbInnerRelative = document.querySelector('.up-gnb-inner-relative');
    var oneDepthMenuArea = document.querySelector('.one-depth-menu-area');
    var twoDepthMenuAreas = document.querySelectorAll('.two-depth-menu-area');

    if (!upGnb || !oneDepthMenuArea || !twoDepthMenuAreas.length) {
      return;
    }

    var SCROLL_THRESHOLD_PX = 120;
    var TWO_DEPTH_OPACITY_DELAY_MS = 100;
    var opacityTimer = null;
    var isMenuHovered = false;

    function isScrolledPastThreshold() {
      return window.pageYOffset > SCROLL_THRESHOLD_PX;
    }

    function updateScrollState() {
      if (isMenuHovered) {
        return;
      }

      var isScrolled = isScrolledPastThreshold();
      upGnb.classList.toggle('scroll', isScrolled);
      if (upGnbInnerRelative) {
        upGnbInnerRelative.classList.toggle('scroll', isScrolled);
      }
    }

    function setExpanded(isExpanded) {
      isMenuHovered = isExpanded;

      if (!isExpanded) {
        upGnb.classList.remove('active');
        upGnb.classList.remove('scroll_active');
        updateScrollState();
        return;
      }

      if (isScrolledPastThreshold()) {
        upGnb.classList.add('scroll_active');
        upGnb.classList.remove('active');
      } else {
        upGnb.classList.add('active');
        upGnb.classList.remove('scroll_active');
      }
    }

    function showTwoDepthMenus() {
      if (opacityTimer) {
        window.clearTimeout(opacityTimer);
      }

      opacityTimer = window.setTimeout(function () {
        twoDepthMenuAreas.forEach(function (twoDepthMenuArea) {
          twoDepthMenuArea.style.opacity = '1';
        });
      }, TWO_DEPTH_OPACITY_DELAY_MS);
    }

    function hideTwoDepthMenus() {
      if (opacityTimer) {
        window.clearTimeout(opacityTimer);
        opacityTimer = null;
      }

      twoDepthMenuAreas.forEach(function (twoDepthMenuArea) {
        twoDepthMenuArea.style.opacity = '0';
      });
    }

    oneDepthMenuArea.addEventListener('mouseenter', function () {
      setExpanded(true);
      showTwoDepthMenus();
    });

    oneDepthMenuArea.addEventListener('mouseleave', function () {
      setExpanded(false);
      hideTwoDepthMenus();
    });

    window.addEventListener('scroll', updateScrollState);
    updateScrollState();
  }

  function initGnb() {
    initPcGnbMegaMenu();

    var hamburgerButton = document.querySelector('.gnb_hamburger_btn');
    var mobileGnb = document.querySelector('.mobile-gnb');
    var dim = document.querySelector('.dim');

    if (hamburgerButton && mobileGnb && dim) {
      hamburgerButton.addEventListener('click', function () {
        mobileGnb.classList.add('active');
        dim.classList.add('active');
      });

      dim.addEventListener('click', function () {
        mobileGnb.classList.remove('active');
        dim.classList.remove('active');
      });
    }

    document.querySelectorAll('.mobile-one-depth-btn').forEach(function (oneDepthButton) {
      oneDepthButton.addEventListener('click', function () {
        oneDepthButton.classList.toggle('active');
        var twoDepthWrap = oneDepthButton.nextElementSibling;
        if (!twoDepthWrap) {
          return;
        }
        var listElement = twoDepthWrap.querySelector('ul');
        slideToggle(listElement, 300);
      });
    });

    document.querySelectorAll('.mobile-two-depth-btn').forEach(function (twoDepthButton) {
      twoDepthButton.addEventListener('click', function () {
        document.querySelectorAll('.mobile-two-depth-btn').forEach(function (button) {
          button.classList.remove('active');
        });
        twoDepthButton.classList.add('active');
      });
    });
  }

  function initFooter() {
    var footerYear = document.getElementById('footer-year');
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }

    var footerLogo = document.querySelector('.footer-logo');
    if (footerLogo) {
      footerLogo.addEventListener('mouseenter', function () {
        footerLogo.setAttribute('src', 'assets/icons/logo_full.png');
      });
      footerLogo.addEventListener('mouseleave', function () {
        footerLogo.setAttribute('src', 'assets/icons/logo_full_white.svg');
      });
    }

    [
      { selector: '.social-icon_fb', hover: 'assets/images/layouts/footer/facebook.png', normal: 'assets/images/layouts/footer/facebook_grey.png' },
      { selector: '.social-icon_yt', hover: 'assets/images/layouts/footer/youtube.png', normal: 'assets/images/layouts/footer/youtube_grey.png' },
      { selector: '.social-icon_nb', hover: 'assets/images/layouts/footer/naver_blog.png', normal: 'assets/images/layouts/footer/naver_blog_grey.png' },
    ].forEach(function (pair) {
      document.querySelectorAll(pair.selector).forEach(function (iconImage) {
        iconImage.addEventListener('mouseenter', function () {
          iconImage.setAttribute('src', pair.hover);
        });
        iconImage.addEventListener('mouseleave', function () {
          iconImage.setAttribute('src', pair.normal);
        });
      });
    });
  }

  function initAiCategoryLoop() {
    var categoryItems = document.querySelectorAll('.ssongpd_ai_category_li');
    var aiBubble = document.querySelector('.ssongpd_ai_current_mode');
    if (!categoryItems.length || !aiBubble) {
      return;
    }

    var loopCount = 0;
    var categoryLoopTimer = setInterval(loopCategory, 200);

    new MutationObserver(function () {
      setTimeout(function () {
        categoryLoopTimer = setInterval(loopCategory, 200);
      }, 1000);
    }).observe(aiBubble, { childList: true });

    setInterval(function () {
      clearInterval(categoryLoopTimer);
      categoryItems.forEach(function (categoryItem) {
        if (categoryItem.classList.contains('active')) {
          aiBubble.textContent = categoryItem.textContent.trim();
        }
      });
    }, 2000);

    function loopCategory() {
      loopCount += 1;
      if (loopCount === categoryItems.length) {
        loopCount = 0;
      }
      categoryItems.forEach(function (categoryItem, index) {
        categoryItem.classList.remove('active');
        if (index === loopCount) {
          categoryItem.classList.add('active');
        }
      });
    }
  }

  function initDecoLineHeight() {
    var decoLine = document.querySelector('.ssongpd_deco_line');
    var firstCircle = document.querySelector('.ssongpd_section:first-child .ssongpd_deco_circle');
    var customCircle = document.querySelector('.ssongpd_section.ssongpd_custom_area .ssongpd_deco_circle');
    if (!decoLine || !firstCircle || !customCircle) {
      return;
    }
    decoLine.style.height = (customCircle.getBoundingClientRect().top - firstCircle.getBoundingClientRect().top) + 'px';
  }

  function initDisabledButtons() {
    document.querySelectorAll('.ssongpd_type_sample_btn, .ssongpd_download_btn').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLinkGuard();
    initSsongpdLogo();
    initGnb();
    initFooter();
    initAiCategoryLoop();
    initDecoLineHeight();
    initDisabledButtons();
  });
})();
