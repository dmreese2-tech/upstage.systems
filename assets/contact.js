// Contact form for upstage.systems.
// Sends through Web3Forms, so no email address appears anywhere in this site.
// Bot checks: hCaptcha (required in the Web3Forms dashboard), the Web3Forms
// "botcheck" honeypot, a second hidden honeypot field, and a minimum time on page.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('cf-status');
  var send = document.getElementById('cf-send');
  var key = form.getAttribute('data-access-key') || '';
  var openedAt = Date.now();
  var MIN_MS = 4000;

  function say(text, kind) {
    status.textContent = text;
    status.className = 'status' + (kind ? ' ' + kind : '');
  }

  if (!/^[0-9a-f-]{36}$/i.test(key)) {
    send.disabled = true;
    say('The message form is not switched on yet. Please check back soon.', 'err');
    return;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);

    // Honeypots: people never see these fields, so anything in them is a bot.
    if (data.get('botcheck') || (data.get('website') || '').trim()) {
      say('Thanks, your message was sent.', 'ok');
      form.reset();
      return;
    }
    if (Date.now() - openedAt < MIN_MS) {
      say('That was quick. Please take a moment and try again.', 'err');
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var token = data.get('h-captcha-response');
    if (!token) {
      say('Please complete the "I am human" check first.', 'err');
      return;
    }

    data.delete('website');
    data.append('access_key', key);
    var topic = data.get('topic') || 'Message';
    data.set('subject', 'upstage.systems: ' + topic + ' from ' + (data.get('name') || 'a visitor'));

    send.disabled = true;
    say('Sending…');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j && res.j.success) {
          say('Thanks, your message was sent. Douglas will get back to you soon.', 'ok');
          form.reset();
          openedAt = Date.now();
        } else {
          say('Sorry, the message did not go through. Please try again in a minute.', 'err');
        }
      })
      .catch(function () {
        say('Sorry, the message did not go through. Please check your connection and try again.', 'err');
      })
      .then(function () {
        send.disabled = false;
        if (window.hcaptcha) { try { window.hcaptcha.reset(); } catch (err) {} }
      });
  });
})();
