---
title: Pick Alex’s Brain
permalink: /pick-alexs-brain/
bare: true
image: /assets/pick-alexs-brain-share.jpg
description: "Once a week, I give 30 minutes of my time, for free, to someone facing a real challenge."
---

<figure class="call"><img src="/assets/pick-alexs-brain.webp" width="1200" height="757" alt="Alex on a video call, smiling, headphones on."></figure>

# Pick Alex's Brain

Once a week, I dedicate some of my time, for free, to someone facing a real challenge.
{: .lede}

It can be about business, food, YouTube, your career, or a dish you just can't get right. A company, an organization, a group or just you: it doesn't matter. What matters is a precise problem, and a sincere reason to think I can help.

## What I can bring

I've been an entrepreneur for 25 years and I've been making videos for 13. I'm a former engineer and a self-taught cook. I built a cooking channel on YouTube from scratch, then a company that designs and sells its own products online. Along the way I've met a lot of chefs, travelled a lot, and learned a fair amount about creativity, storytelling, communities, and what makes people trust you.

## How it works

1. Pitch your challenge with the form below.
2. I read every pitch myself and pick one each week.
3. If it's yours, we find 30 minutes that suit us both, by video call.
4. A few weeks later, I'll ask you what you did with it.

Please don't apply just to say hello. I'd genuinely love to, but this slot is for solving real challenges only.

<p class="lede is-sent" id="sent" hidden role="status" tabindex="-1">Thank you. I read every pitch myself. If yours is picked, I’ll write to you to find a time.</p>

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
    <label for="p-name">Name</label>
    <input id="p-name" type="text" name="name" required autocomplete="name">
  </div>

  <div class="row">
    <label for="p-mail">Email</label>
    <input id="p-mail" type="email" name="email" required autocomplete="email">
  </div>

  <div class="row">
    <label for="p-link">A link about you or your project: website, LinkedIn, channel… <span class="opt">(optional)</span></label>
    <input id="p-link" type="text" name="Link" inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false">
  </div>

  <div class="row">
    <label for="p-who">Who are you, in one line?</label>
    <input id="p-who" type="text" name="Who are you" required maxlength="150">
  </div>

  <div class="row">
    <label for="p-challenge">Your challenge, in three sentences</label>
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

  <div class="row">
    <label for="p-outcome">What would a great outcome look like after 30 minutes?</label>
    <textarea id="p-outcome" name="Great outcome" rows="3" required maxlength="300"></textarea>
  </div>

  <fieldset class="row">
    <legend>Recording <span class="opt">(optional)</span></legend>
    <div class="check">
      <input id="p-rec" type="checkbox" name="Recording for Alex's own use" value="Yes">
      <label for="p-rec">I’m OK with the call being recorded for Alex’s own use (notes, learning).</label>
    </div>
    <div class="check">
      <input id="p-share" type="checkbox" name="Public excerpts, with approval first" value="Yes">
      <label for="p-share">I’m OK with short excerpts being shared publicly, with my approval first.</label>
    </div>
  </fieldset>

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
    // Une case non cochée n'est pas envoyée : on écrit « No » pour que le mail
    // dise clairement ce qui a été refusé.
    f.querySelectorAll('.check input').forEach(box => {
      if (!box.checked) data.set(box.name, 'No');
    });

    try {
      const r = await fetch(f.action, { method: 'POST', body: data,
                                        headers: { Accept: 'application/json' } });
      // Web3Forms peut répondre 200 avec { success: false } : le code HTTP ne suffit pas.
      const res = await r.json().catch(() => ({}));
      if (!r.ok || res.success === false) throw new Error(res.message || r.status);
      /* Le formulaire a fini son travail : il disparaît, la confirmation
         prend sa place et reçoit le focus (lue par les lecteurs d'écran). */
      const sent = document.getElementById('sent');
      f.remove();
      sent.hidden = false;
      document.querySelector('.back').hidden = false;
      sent.scrollIntoView({ behavior: 'smooth', block: 'center' });
      sent.focus({ preventScroll: true });
    } catch (err) {
      // On ne vide jamais le formulaire sur erreur : le texte tapé doit survivre.
      note.textContent = 'Something went wrong. Please try again in a moment.';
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
