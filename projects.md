---
layout: page
title: Projects
description: Projects and tools for end-user computing, device management, and automation.
featured: true
hide_description: true
header_variant: projects
full_width: true
---

<div id="project-grid" class="project-grid">
{% for project in site.data.projects %}
{% if project.url %}
<a href="{{ project.url }}" class="project-card no-underline" target="_blank" rel="noopener noreferrer">
{% else %}
<div class="project-card">
{% endif %}
  <div class="project-card__body">
    <h3 class="project-card__title">{{ project.title }}</h3>
    <p class="project-card__description">{{ project.description }}</p>
    {% if project.tags %}
    <div class="project-card__tags">
      {% for tag in project.tags %}
      <span class="category-pill">{{ tag }}</span>
      {% endfor %}
    </div>
    {% endif %}
  </div>
{% if project.url %}
</a>
{% else %}
</div>
{% endif %}
{% endfor %}
</div>

<script>
(function () {
  var grid    = document.getElementById('project-grid');
  var gridBtn = document.getElementById('proj-grid-btn');
  var listBtn = document.getElementById('proj-list-btn');
  var KEY     = 'projects-view';

  function setView(view) {
    var isList = view === 'list';
    grid.classList.toggle('project-list', isList);
    gridBtn.classList.toggle('view-btn--active', !isList);
    listBtn.classList.toggle('view-btn--active', isList);
    localStorage.setItem(KEY, isList ? 'list' : 'grid');
  }

  gridBtn.addEventListener('click', function () { setView('grid'); });
  listBtn.addEventListener('click', function () { setView('list'); });

  setView(localStorage.getItem(KEY) || 'grid');
})();
</script>
