---
title: Contact
permalink: /contact/
bare: true
grain: true
description: Get in touch.
---

# Contact

<p class="lede" id="ask">Brand work, press, speaking, or a question about a recipe —
write below and it reaches me directly.</p>

<p class="lede" id="sent" hidden role="status">Your message is on its way.</p>

<p class="back" hidden><a href="{{ '/' | relative_url }}">← Back home</a></p>

{% if site.form.access_key != "" %}
<form id="contact-form" class="form" action="{{ site.form.endpoint }}" method="POST">
  <input type="hidden" name="access_key" value="{{ site.form.access_key }}">
  <input type="hidden" name="subject" value="alexisainouz.com — new message">
  <input type="hidden" name="from_name" value="alexisainouz.com">

  <!-- Leurre : invisible pour un humain, rempli par la plupart des robots.
       S'il est rempli, l'envoi est rejeté. -->
  <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off">

  <div class="row">
    <label for="f-name">Your name</label>
    <input id="f-name" type="text" name="name" required autocomplete="name">
  </div>

  <div class="row">
    <label for="f-mail">Your email</label>
    <input id="f-mail" type="email" name="email" required autocomplete="email">
  </div>

  <div class="row">
    <label for="f-msg">Message</label>
    <textarea id="f-msg" name="message" rows="6" required></textarea>
  </div>

  {% if site.form.turnstile_key != "" %}
  <div class="cf-turnstile" data-sitekey="{{ site.form.turnstile_key }}" data-theme="light"></div>
  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
  {% endif %}

  <button type="submit">Send</button>
  <p class="form-note" role="status" aria-live="polite"></p>
</form>

<script>
(() => {
  const f = document.getElementById('contact-form');
  if (!f) return;

  /* Revenir ici par le bouton Retour après un envoi : certains navigateurs
     restaurent la page telle qu'on l'a laissée, donc sans formulaire. On
     repart alors d'une page neuve, pour qu'un second message reste possible. */
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  const note = f.querySelector('.form-note');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = f.querySelector('button');
    btn.disabled = true; note.textContent = 'Sending…'; note.className = 'form-note';
    try {
      const r = await fetch(f.action, { method: 'POST', body: new FormData(f),
                                        headers: { Accept: 'application/json' } });
      // Web3Forms peut répondre 200 avec { success: false } : le code HTTP ne suffit pas.
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.success === false) throw new Error(data.message || r.status);
      /* Le formulaire a fini son travail : il disparaît. La confirmation prend
         sa place en haut de page, à la taille du texte d'accroche — c'est
         l'information la plus importante de cet écran.                       */
      document.querySelector('main > h1').textContent = 'Thank you.';
      document.getElementById('ask').hidden = true;
      document.getElementById('sent').hidden = false;
      document.querySelector('.back').hidden = false;
      f.remove();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      /* La page n'a pas pu lire la réponse (TypeError) : coupure réseau, ou contrôle
         anti-robot de Cloudflare, qui protège Web3Forms et ne se laisse pas passer par
         un envoi en arrière-plan. On envoie alors le formulaire à l'ancienne : le
         navigateur va sur la page de Web3Forms, qui peut afficher son contrôle à un
         humain puis confirmer l'envoi. Le message tapé part quand même. */
      if (err instanceof TypeError && !f.dataset.fallback) {
        f.dataset.fallback = '1';
        note.textContent = 'Sending…';
        HTMLFormElement.prototype.submit.call(f);
        return;
      }
      // On ne vide jamais le formulaire sur erreur : le texte tapé doit survivre.
      // Le message de Web3Forms, s'il en a donné un, s'affiche : c'est la vraie raison.
      console.error('Contact form:', err);
      const why = err && err.message && isNaN(err.message) ? ' (' + err.message + ')' : '';
      note.textContent = 'Something went wrong' + why + '. Please try again in a moment.';
      note.className = 'form-note ko';
      btn.disabled = false;
    }
  });
})();
</script>
{% else %}
<p>The form is being set up. In the meantime, reach me through
<a href="{{ site.links[2].url }}" rel="me noopener" target="_blank">LinkedIn</a>.</p>
{% endif %}
