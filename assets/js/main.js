/* Systemised Maths - site scripts */
(function () {
  'use strict';

  var root = document.documentElement;

  /* =========================================================
     META PIXEL
     Paste your Pixel ID (a number from Meta Events Manager)
     between the quotes below to switch it on. Leave it empty
     to keep it off. Once on, visitors see a small cookie
     banner and the pixel only loads if they press Accept.
     ========================================================= */
  var META_PIXEL_ID = '1792839331777704';

  /* ---------- page loader: the page is ready to use ---------- */
  root.classList.remove('is-loading');


  /* ---------- Meta pixel, only after cookie consent ---------- */
  var CONSENT_KEY = 'sm-cookie-consent';
  function loadPixel() {
    if (window.fbq) return;
    /* Meta's standard base code */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  function track(event) { if (window.fbq) window.fbq('track', event); }

  if (/^\d+$/.test(META_PIXEL_ID)) {
    var choice = null;
    try { choice = localStorage.getItem(CONSENT_KEY); } catch (e) {}
    if (choice === 'yes') {
      loadPixel();
    } else if (choice !== 'no') {
      var bar = document.createElement('div');
      bar.className = 'cookie-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Cookie choice');
      bar.innerHTML =
        '<p>We\'d like to use a cookie from Meta to see how our Facebook and Instagram ads perform. ' +
        '<a href="privacy.html#cookies">Learn more</a></p>' +
        '<div class="cookie-bar__actions">' +
        '<button type="button" class="btn btn--ghost" data-c="no">No thanks</button>' +
        '<button type="button" class="btn btn--dark" data-c="yes">Accept</button></div>';
      bar.addEventListener('click', function (e) {
        var c = e.target.getAttribute && e.target.getAttribute('data-c');
        if (!c) return;
        try { localStorage.setItem(CONSENT_KEY, c); } catch (err) {}
        if (c === 'yes') loadPixel();
        bar.remove();
      });
      document.body.appendChild(bar);
    }
  }

  /* ---------- fade images in once loaded ---------- */
  document.querySelectorAll('img[data-fade]').forEach(function (img) {
    function done() { img.classList.add('is-loaded'); }
    if (img.complete && img.naturalWidth) return done();
    img.addEventListener('load', done);
    img.addEventListener('error', done);
  });

  /* ---------- mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- header fades away once the page is scrolled ---------- */
  if (header) {
    var ticking = false;
    function update() {
      ticking = false;
      var hide = window.scrollY > 80;
      if (hide === header.classList.contains('is-hidden')) return;
      header.classList.toggle('is-hidden', hide);
      if (hide && toggle) {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- booking form ---------- */
  var form = document.getElementById('book-form');
  if (form) {
    var done = document.getElementById('book-done');
    var email = 'hello@systemisedmaths.co.uk';

    /* the call is optional: call-only fields show when "With a quick call" is picked */
    var phone = document.getElementById('f-phone');
    var phoneNote = form.querySelector('[data-phone-note]');
    var submitBtn = form.querySelector('[data-submit]');
    function isCall() {
      var r = form.querySelector('input[name="request"]:checked');
      return !!r && r.value === 'Call request';
    }
    function syncCall() {
      var call = isCall();
      form.querySelectorAll('[data-call-only]').forEach(function (el) { el.hidden = !call; });
      if (phone) phone.required = call;
      if (phoneNote) phoneNote.hidden = call;
      if (submitBtn) submitBtn.textContent = call ? 'Request a call' : 'Send enquiry';
    }
    form.querySelectorAll('input[name="request"]').forEach(function (r) {
      r.addEventListener('change', syncCall);
    });

    syncCall();

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      function val(name) { return (data.get(name) || '').toString().trim(); }

      var call = isCall();
      var lines = [
        'Request: ' + (call ? 'Call request' : 'Enquiry by email'),
        '',
        'Parent name: ' + val('name'),
        'Email: ' + val('email'),
        'Phone: ' + (val('phone') || '-'),
        '',
        'Student name: ' + (val('student') || '-'),
        'Level: ' + val('level'),
        'Year group: ' + (val('year') || '-'),
        'Exam board: ' + val('board'),
        '',
        call ? 'Good times for a call: ' + (val('times') || '-') : null,
        call ? '' : null,
        'Anything else:',
        val('message') || '-'
      ];

      var subject = val('request') + ' - ' + val('name') + ' (' + val('level') + ')';
      var href = 'mailto:' + email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.filter(function (l) { return l !== null; }).join('\n'));

      track('Lead');
      window.location.href = href;

      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }
})();
