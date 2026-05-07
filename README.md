# Daems shared DatePicker

Reusable themed calendar popover. Replaces the unstylable native
`<input type="date">` with a popover that respects the app's design tokens.

## Usage

```html
<button id="my-date-trigger" type="button">Pick date</button>
<link rel="stylesheet" href="/shared/date-picker/date-picker.css">
<script src="/shared/date-picker/date-picker.js" defer></script>
<script>
  document.getElementById('my-date-trigger').addEventListener('click', function () {
    DaemsDatePicker.open(this, {
      initial:  '2026-04-26',           // optional, '' for none
      onSelect: function (ymd) {
        // ymd is 'YYYY-MM-DD' or null (Clear button)
        console.log('Picked:', ymd);
      }
    });
  });
</script>
```

## Tokens consumed

The CSS expects standard backstage design-system variables (defined in
`daems-backstage.css` / `daems-backstage-system.css`):

- Surface: `--surface-dark`, `--surface-light`, `--surface-border`
- Text: `--text-primary`, `--text-secondary`, `--text-muted`
- Brand: `--brand-primary`
- Misc: `--shadow-xl`, `--radius-md`, `--radius-lg`, `--space-2/3/4`,
  `--text-xs`, `--weight-semibold`, `--transition-fast`, `--z-modal`

The footer Clear/Today buttons use the standard `.btn .btn--ghost
.btn--sm` and `.btn .btn--outline .btn--sm` classes — make sure those
are loaded too.

## Path serving

The module lives at `C:\laragon\www\modules\shared\date-picker\`.
Consuming sites need to expose it under `/shared/...` — see
`daem-society/public/index.php` for the asset router that maps
`/shared/<path>` to `../../modules/shared/<path>` with a path-traversal
guard.
