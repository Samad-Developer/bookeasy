---
name: minimal-professional-ui
description: Builds and restyles interfaces as minimal, professional UI that follows core UI/UX rules. Use when creating, editing, reviewing, or restyling any user interface, page, layout, component, form, or visual design.
---

# Minimal professional UI

When creating or changing UI, ship a minimal professional interface. Match the product’s existing components, tokens, and type if they already exist. Do not invent a second visual system.

## Rules

1. **One job per screen.** One primary action. Secondary actions stay quiet (text button or outline).
2. **Hierarchy.** One title, short supporting text, then the action or content. At most two type sizes beyond body text.
3. **Reuse.** Use existing components, spacing, color, and radius tokens. Add a new component only when nothing current fits.
4. **Space.** Use the existing spacing scale. Group related items; separate groups with space, not extra boxes, borders, or dividers.
5. **Color.** Neutral surface, one accent for the primary action and links. Status color only for success, warning, and error.
6. **States.** Every data view includes loading, empty, error, and success. Forms show field-level errors and a disabled submit while pending.
7. **Access.** Label every input. Keep visible focus. Meet contrast for text and controls. Support keyboard use. Do not rely on color alone.
8. **Copy.** Short, specific labels. Buttons name the action (“Save venue”), not “Submit” or “OK”.
9. **Restraint.** No decorative gradients, shadows, icons, or motion that do not help the task. Motion only for feedback (press, appear, dismiss).

## Check before finishing

- Primary action is obvious in one glance.
- Spacing, type, and color match the rest of the app.
- Empty, loading, and error states exist.
- Inputs have labels and the flow works by keyboard.
