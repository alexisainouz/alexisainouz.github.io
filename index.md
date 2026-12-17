---
home: true
permalink: /
---

<section class="hero">
  {% if site.profile.idle != "" %}
  <video class="hero-bg is-idle" autoplay loop muted playsinline
         poster="{{ site.profile.photo | relative_url }}" aria-label="{{ site.profile.name }}">
    {% if site.profile.idle_webm != "" %}<source src="{{ site.profile.idle_webm | relative_url }}" type="video/webm">{% endif %}
    <source src="{{ site.profile.idle | relative_url }}" type="video/mp4">
    <img src="{{ site.profile.photo | relative_url }}" alt="{{ site.profile.name }}">
  </video>
  {% if site.profile.smile != "" %}
  <video class="hero-bg is-smile" muted playsinline preload="auto" aria-hidden="true">
    {% if site.profile.smile_webm != "" %}<source src="{{ site.profile.smile_webm | relative_url }}" type="video/webm">{% endif %}
    <source src="{{ site.profile.smile | relative_url }}" type="video/mp4">
  </video>
  {% endif %}
  {% else %}
  <img class="hero-bg" src="{{ site.profile.photo | relative_url }}" alt="{{ site.profile.name }}">
  {% endif %}

  <div class="hero-inner">
    <div class="hero-type">
      <h1 class="sr-only">{{ site.profile.name }}</h1>

      <!-- L'animation de frappe rejoue exactement ce texte : modifie-le ici,
           elle suit d'elle-même. Le sourire part au début du paragraphe marqué
           data-smile, ou à défaut du dernier paragraphe avant le PS. -->
      <div class="say">
        <p>I’m Alexis Gabriel Aïnouz — Alex is fine.</p>

        <p>I started making thorough food films on
        <a href="{{ site.links[0].url }}" rel="me noopener" target="_blank">YouTube</a>,
        235 million views ago. Along the way I wrote
        <a href="{{ site.book_url }}" rel="noopener" target="_blank">a bestselling cookbook</a>, and started
        <a href="{{ site.salut }}" rel="me noopener" target="_blank">a company</a>
        that makes dream tools for cooks.</p>

        <p>I have been an
        <a href="{{ site.links[2].url }}" rel="me noopener" target="_blank">entrepreneur</a>
        for more than twenty years. If you face a real challenge, try to
        <a href="{{ '/pick-alexs-brain/' | relative_url }}">pick my brain</a>.</p>

        <p><a href="{{ '/contact/' | relative_url }}">Say hello</a> ;)</p>

        <p class="say-end">PS — yes,
        <a href="{{ '/lab/pizza-dough/' | relative_url }}">the pizza calculator</a>
        still exists.</p>
      </div>
    </div>
  </div>
</section>

<script src="{{ '/assets/type.js' | relative_url }}?v={{ site.time | date: '%s' }}" defer></script>
