# Smart POS interface

The workspace uses a restrained olive palette, clear typography and a persistent navigation sidebar. The register keeps the catalog and current order together on wide screens and stacks them on smaller screens.

## Color and typography

Theme tokens live in `src/index.css` and include light and dark variants. Olive is used for primary actions and active navigation. Neutral surfaces support readable tables and forms.

DM Sans is the main typeface. IBM Plex Mono is used for monetary values and quantities. Both fonts are bundled locally.

## Components

ReUI sidebar, card and empty-state examples are adapted in `src/components/examples`. Shared primitives live in `src/components/primitives`. Icons come from Lucide. Page layouts and responsive rules live in `src/styles.css`.

## Motion

Transitions provide feedback for navigation, buttons and dialogs. Reduced-motion preferences are respected. Keep motion brief so repeated register actions remain responsive.
