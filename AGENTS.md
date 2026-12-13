# Project Guidelines

AGENTS.md contains only lasting rules that apply across the project. Do not add task plans, feature requirements, or implementation notes.

## PROJECT ARCHITECTURE

- Follow the architecture, naming, formatting, and error-handling patterns established in the surrounding code.
- Choose the simplest complete solution. Reuse existing utilities and avoid redundant checks, wrappers, abstractions, and comments.
- Add type assertions, runtime checks, validation, and fallbacks only for concrete type constraints, reachable runtime states, or external input boundaries.
- Every runtime check must protect a specific reachable condition. Do not add defensive checks, validation, or tests merely in case an internal invariant is broken.
- Fix underlying causes. Do not retain duplicate implementations or compatibility code for unshipped behavior.
- Keep changes within the task scope and preserve unrelated behavior and public interfaces.
- Use pnpm for package management. Prefer existing dependencies and obtain explicit user approval before installing new ones.
- Preserve SolidJS fine-grained reactivity. Do not destructure reactive props or design components around React-style re-renders.
- Prefer SolidJS primitives and existing patterns over custom reactive abstractions, unnecessary effects, or manual state synchronization.
- Store a single independent persisted preference in a persisted signal. For a related group of settings, define a typed store in `src/store/` and persist the whole state under one key with `makePersistedStore` from `src/utils/makePersistedStore.ts`. Merge stored state with current defaults so new fields remain backward-compatible. Use `createStoreWithApi` when the store owns domain operations that should not be repeated by consumers.
- Debounce persistence when settings can update rapidly, such as during dragging or resizing.
- Configure API URLs in the project .env files without hardcoded fallbacks in application code.
- Use lifecycle hooks for DOM measurement; do not defer layout work with `queueMicrotask` when the component lifecycle can express the correct timing.
- When a component requires data to render, make the prop required and handle conditional rendering at the caller instead of wrapping the entire component in `Show`.
- Before introducing a custom reactive abstraction, check whether the task can be solved more simply with SolidJS primitives and the project's existing patterns.

## CODE STYLE

- Use BEM for custom SCSS classes (`block`, `block__element`, `block--modifier`, `block__element--modifier`). Nest elements and modifiers with `&__` and `&--` as in the existing project styles.
- Whenever the user establishes or clarifies a project code-style rule, immediately record it in `AGENTS.md`.
- Keep one component per file. The filename must match the component name.
- Use default exports for page components and named exports for all other components.
- Declare components as const arrow functions with an explicit `Component<Props>` type and a named props interface: `export const ComponentName: Component<ComponentNameProps> = (props) => { ... }`. Components without props may omit the interface; generic components use the equivalent generic form.
- Move large event handlers out of JSX into named functions. Keep render callbacks for `For`, `Show`, and similar JSX helpers inline.
- When a render callback is an element's only child, start it immediately after the opening tag closes: `<For>{() =>`. Do not insert a line or blank line between `>` and `{`.
- Use `undefined` instead of `null` wherever possible. Use `null` only when required by an API, such as DOM APIs.
- Use optional parameter syntax (`value?: Type`) when callers may omit a trailing argument. Use `value: Type | undefined` only when the argument position is required.
- Use explicit named imports instead of namespace imports.
- Declare top-level non-component functions with function declarations, not arrow-function expressions. This does not apply to components.
- A `const` declaration is sufficient by default. Do not add `as const` unless a concrete type constraint requires a const assertion.
- At module scope, do not interleave declaration categories. After imports, use this order: types, global variables, executable statements, classes, functions.
- In multiline ternaries, place `?` and `:` at the end of the preceding line.
- Do not use nested ternary expressions. Use `if`, `else`, or `switch` instead.
- Use multiline JSX for nested elements. Avoid unnecessary fragments.
- When a JSX opening tag spans multiple lines, put every attribute on its own line and align the closing `>` with the opening `<`. Do not group attributes on wrapped lines.
- Put children of block-level JSX elements on separate lines. Keep short inline phrasing elements on one line.
- Use braces for `if` statements with an `else` branch or a multiline body.

## UX

- Use English (`en`) for all user-facing interface text.
- Use semantic structure and the design system to create a clear visual hierarchy.
- Write short, concrete descriptions. Omit promotional language, repeated information, implementation details, and explanations of obvious interactions.
- Keep related controls, progress, errors, and results together. Disable unavailable actions and allow cancellation of long operations.
- Do not use horizontal scrolling as a layout solution. Reflow or wrap controls, adapt the layout at narrow widths, and remove nonessential information instead.
- Provide explicit input labels, clear action labels, accessible names for icon buttons, visible status and error feedback, and keyboard navigation.
- Follow the existing Bootstrap and solid-bootstrap visual language; reuse nearby layout and interaction patterns before adding custom styles or components.
- Keep tool interfaces compact. Prefer small controls, dense tables, concise action rows, and `mb-2`/`mb-3` spacing over cards, large headings, and excessive whitespace.
- Maximize useful information density. Every visible element should support the current task, and labels or explanatory text should not repeat context that is already clear.
- Prefer single-line toolbars for secondary actions and numeric options, and compact inline lists for selectable collections.
- Do not use `table-layout: fixed`. Let columns size naturally from their content. Percentage widths may be assigned to individual columns when proportions need to be controlled.
- Keep the primary workflow visible and group related controls in one row when practical. Let controls wrap responsively on narrow screens.
- Use modals for focused secondary configuration, not for primary actions or information that belongs on the page.
- Keep tables within the available width and preserve identifying context when results from multiple sources are combined.

## CODE REVIEW

- Before declaring a final code review complete, reread the current `AGENTS.md` and audit the entire diff against every applicable rule one by one, including rules that tests and static checks cannot verify.
- Review correctness, simplicity, architecture, scope, error handling, redundant abstractions, and questionable workarounds. Report concrete unresolved findings with file and line references; do not infer compliance from a successful build or test run.
- Run relevant checks and fix errors introduced by the changes.
- Use Playwright only for complex or high-risk UI scenarios where browser behavior materially needs verification, and only after the interface is complete. Do not run it for routine changes when the implementation and static checks provide sufficient confidence, or after each intermediate UI change.
