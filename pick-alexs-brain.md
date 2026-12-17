---
title: Pick Alex’s Brain
permalink: /pick-alexs-brain/
bare: true
wide: true
retro: true
image: /assets/pick-alexs-brain-share.jpg
description: "Once a week, I dedicate some of my time, for free, to a person or a company facing a real challenge."
---

<figure class="call"><img src="/assets/4o42y3reuh.webp" width="1400" height="766" alt="Alex on a video call with a guest, both wearing headphones."></figure>

# Pick Alex's Brain

Once a week, I dedicate some of my time, for free, to a person or a company facing a real challenge.
{: .lede}

Creative work, YouTube, business, career, or a dish you just can't get right. What matters is a precise problem, and a sincere reason to think I can help.

## What can you bring?

I've been an entrepreneur for 25 years and I've made videos for 13. A former engineer and self-taught cook, I built a YouTube cooking channel from scratch, wrote a bestselling cookbook, and started a company that designs and sells its own products. Along the way I learned a fair amount about creativity, storytelling, communities, and trust.

## How does it work?

1. Pitch your challenge below.
2. I read every pitch and pick one a week.
3. If it's yours, we book a 30-minute video call.
4. A few weeks later, I ask what you did with it.

Please don't apply just to say hello. I'd genuinely love to, but this slot is for solving real challenges only.

<!-- Après l'envoi, la page prend la mise en page de la confirmation de Contact :
     « Thank you. » en titre (posé par le script plus bas), cette phrase dessous, puis
     le retour à l'accueil — dans le style de cette page (néon, grille, musique). -->
<p class="lede" id="sent" hidden role="status">I read every pitch myself. If yours is picked, I’ll write to you to find a time.</p>

<p class="back" hidden><a href="{{ '/' | relative_url }}">← Back home</a></p>

{% if site.form.access_key != "" %}
<form id="pitch-form" class="form is-long" action="{{ site.form.endpoint }}" method="POST">
  <input type="hidden" name="access_key" value="{{ site.form.access_key }}">
  <!-- Sujet du mail. Sans JavaScript, il reste tel quel ; avec, le script
       remplace « new pitch » par le nom saisi, juste avant l'envoi. -->
  <input type="hidden" name="subject" value="Pick Alex's Brain — new pitch">
  <input type="hidden" name="from_name" value="alexisainouz.com">

  <!-- Leurre : invisible pour un humain, rempli par la plupart des robots.
       S'il est rempli, l'envoi est rejeté. -->
  <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off">

  <!-- Les « name » ci-dessous sont les intitulés que tu liras dans le mail. -->
  <div class="row">
    <label for="p-name">Name?</label>
    <input id="p-name" type="text" name="name" required autocomplete="name">
  </div>

  <div class="row">
    <label for="p-mail">Email?</label>
    <input id="p-mail" type="email" name="email" required autocomplete="email">
  </div>

  <div class="row">
    <label for="p-link">A link about you or your project? Website, LinkedIn, channel… <span class="opt">(optional)</span></label>
    <input id="p-link" type="text" name="Link" inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false">
  </div>

  <div class="row">
    <label for="p-who">Who are you, in one line?</label>
    <input id="p-who" type="text" name="Who are you" required maxlength="150">
  </div>

  <div class="row">
    <label for="p-challenge">Your challenge, in three sentences?</label>
    <textarea id="p-challenge" name="Challenge" rows="5" required maxlength="600"></textarea>
  </div>

  <div class="row">
    <label for="p-tried">What have you already tried?</label>
    <textarea id="p-tried" name="Already tried" rows="5" required maxlength="600"></textarea>
  </div>

  <div class="row">
    <label for="p-why">Why me?</label>
    <textarea id="p-why" name="Why me" rows="4" required maxlength="400"></textarea>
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
  const f = document.getElementById('pitch-form');
  if (!f) return;

  /* Revenir ici par le bouton Retour après un envoi : certains navigateurs
     restaurent la page telle qu'on l'a laissée, donc sans formulaire. On
     repart alors d'une page neuve, pour qu'un second envoi reste possible. */
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  /* Compteurs : un par champ limité (attribut maxlength), créés ici, donc
     absents sans JavaScript — la limite, elle, tient toujours. Ils ne sont
     pas annoncés à chaque frappe : le lecteur d'écran les lit avec le champ. */
  f.querySelectorAll('[maxlength]').forEach(field => {
    const max = +field.maxLength;
    const c = document.createElement('p');
    c.className = 'count';
    c.id = field.id + '-count';
    field.setAttribute('aria-describedby', c.id);
    field.after(c);
    const show = () => {
      const n = field.value.length;
      c.textContent = n + ' / ' + max;
      c.classList.toggle('is-near', n >= max * .9 && n < max);
      c.classList.toggle('is-full', n >= max);
    };
    field.addEventListener('input', show);
    show();
  });

  const note = f.querySelector('.form-note');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = f.querySelector('button');
    btn.disabled = true; note.textContent = 'Sending…'; note.className = 'form-note';

    const data = new FormData(f);
    // Le nom dans le sujet du mail : on reconnaît chaque pitch dans la boîte.
    const name = (data.get('name') || '').trim();
    if (name) data.set('subject', "Pick Alex's Brain — " + name);

    try {
      const r = await fetch(f.action, { method: 'POST', body: data,
                                        headers: { Accept: 'application/json' } });
      // Web3Forms peut répondre 200 avec { success: false } : le code HTTP ne suffit pas.
      const res = await r.json().catch(() => ({}));
      if (!r.ok || res.success === false) throw new Error(res.message || r.status);
      /* Le formulaire a fini son travail. La page reprend la mise en page de la
         confirmation de Contact — « Thank you. » en titre, la phrase dessous, le retour
         à l'accueil, au centre de l'écran — sans quitter son style : la grille néon
         et la musique restent. Le texte de la conversation et l'image s'en vont.     */
      const main = document.querySelector('main');
      const title = main.querySelector('h1');
      const sent = document.getElementById('sent');
      const back = document.querySelector('.back');
      [...main.children].forEach(el => { if (![title, sent, back].includes(el)) el.remove(); });
      title.textContent = 'Thank you.';
      sent.hidden = false;
      back.hidden = false;
      document.body.classList.remove('is-wide');
      document.body.classList.add('is-done');
      window.scrollTo(0, 0);
    } catch (err) {
      /* La page n'a pas pu lire la réponse (TypeError) : coupure réseau, ou contrôle
         anti-robot de Cloudflare, qui protège Web3Forms et ne se laisse pas passer par
         un envoi en arrière-plan. On envoie alors le formulaire à l'ancienne : le
         navigateur va sur la page de Web3Forms, qui peut afficher son contrôle à un
         humain puis confirmer l'envoi. Le texte tapé part quand même. */
      if (err instanceof TypeError && !f.dataset.fallback) {
        f.dataset.fallback = '1';
        f.elements.subject.value = data.get('subject');
        note.textContent = 'Sending…';
        HTMLFormElement.prototype.submit.call(f);
        return;
      }
      // On ne vide jamais le formulaire sur erreur : le texte tapé doit survivre.
      // Le message de Web3Forms, s'il en a donné un, s'affiche : c'est la vraie raison.
      console.error('Pick form:', err);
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

<!-- La musique 8-bit et son bouton (coin bas droit). Tout est dans ce fichier. -->
<script src="{{ '/assets/chiptune.js' | relative_url }}?v={{ site.time | date: '%s' }}" defer></script>
