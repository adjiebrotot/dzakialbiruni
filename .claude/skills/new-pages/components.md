# Making a new block

One HTML file in `content/components/` becomes a block. `content/components/testimonial.html` is used like this, on any page:

```md
::: testimonial
name: Jane Doe
role: Head of Partnerships, Example Co
Dzaki made our launch **twice as fast**.
:::
```

```html
<!-- Testimonial. Settings: name, role, photo (optional) -->
<figure class="testimonial">
  {{#if photo}}<img src="{{ photo }}" alt="" width="56" height="56" loading="lazy">{{/if}}
  <blockquote>{{ content }}</blockquote>
  <figcaption><b>{{ name }}</b>{{#if role}}, {{ role }}{{/if}}</figcaption>
</figure>

<style>
  .testimonial { padding: var(--space-5); background: var(--color-surface); border-radius: var(--radius-md); }
  .testimonial figcaption { margin-top: var(--space-3); color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
```

## What a template can use

| Write | Result |
|---|---|
| `{{ content }}` | the block's text, with MD formatting |
| `{{ name }}` | a setting, from a `name: …` line at the start of the block. Any word works |
| `{{#if name}}…{{else}}…{{/if}}` | shows a part only when that setting is filled in |
| `{{#each items}}…{{ item }}…{{/each}}` | repeats a part for every `- ` line in the block |
| `{{ id }}` | a name that is different each time the block is used |

- A setting that is a picture name, such as `photo: jane.jpg`, turns into the right address.
- `<style>` and `<script>` are added once per page, only on pages that use the block.
- The file name becomes the block name: lowercase, with dashes. Don't reuse `numbers`, `callout`, `quote`, `video` or `columns`.

## Rules

- **Words stay in MD.** No headings, sentences or button labels typed into the HTML. Pass them in as settings or content, so they can be edited later.
- **Colours, sizes and spacing come from the design system.** Use `var(--…)` from `src/styles/tokens.css`, and only the pairs listed in `docs/design-system.md`. No HEX values and no new fonts.
- **Start every class name with the block name,** so styles don't leak into the rest of the site.
- **Works on a phone.** Nothing wider than a 360px screen. Use `minmax(min(100%, 16rem), 1fr)` for grids.
- **Works by keyboard and screen reader.** Use real `<button>`, `<a>`, `<details>` and `<label>` elements, and keep focus outlines.
- **Content is readable without JavaScript.** Put the text in the HTML and use scripts only to add behaviour, because many AI crawlers don't run them.
- **In scripts, handle every copy on the page:** `document.querySelectorAll(".testimonial")`.
- **Outside services** (forms, maps, embeds) can see visitors. Name the service and ask before adding one. Never put passwords or secret keys in a file, because this repository is public.
