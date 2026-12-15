# Design

## Context

The [Phase 1 review](../../../docs/phase-1-review.md) fixes the camera and visual comparison. The stage boxes are baked into the venue mesh, while Signs draws the backdrop, display faces and Orbit labels. The [proposal](proposal.md) keeps the venue and replaces only the stage.

## Goals / Non-Goals

Make the silhouette clear at 1× and the structure convincing at 3× and from oblique angles. Keep the stage independent of audience visibility. Avoid new camera logic, real-time reflections and media pipelines.

## Decisions

### Keep a single stage assembly

Mount a dedicated React Three Fiber group at stageZ (−64 m). Move the stage boxes and artwork out of the venue and signs together to avoid duplicate surfaces. Leave labels and seeded points in place. A separate group allows different materials and two independently addressable screen faces while retaining shared geometry for repeated parts.

Keep the 66 × 15 m deck at 2 m high, the 68 × 11 m canopy topping out at 22.2 m and the front edge at Z = −56.5 m. The nearest central blocks start at −51 m. Keep that 5.5 m gap clear. Place risers to the sides or rear. Dimensions are model estimates, not surveyed measurements.

### Shape the arch for the seated view

Start with the old 23 × 17 m backdrop envelope above the deck. Stagger nested silver ribs in depth, with flat-shaded crystal facets, static luminous edges and small jewel accents at the crown. Keep the center open above the performance deck. Prefer opaque facets with varied normals over transparent layers to avoid sorting artifacts. Tune contrast under existing night lighting before adding finer ornament.

### Preserve the display footprint

Interpret 14 × 15 m as the outer assembly size, consistent with Phase 1. Retain centers at X = ±24 m and Y = 10.5 m, with a narrow dark bezel around each inset face. Use static original artwork on separate surfaces, subtle panel lines and physical rear bracing. A texture for seams avoids the cost and shimmer of individual LED geometry.

## Risks / Trade-offs

- Fine features may merge at 184.4 m. Compare the 1× silhouette and 3× facets before changing detail. Keep the lens fixed.
- Rear supports may intersect the old solid wall. Remove that obstruction and check both sides in Orbit.
- The unarchived Phase 1 venue scenario calls the screens placeholders. Preserve its placement check and flag the wording for reconciliation when syncing the two changes. Leave Phase 1 untouched during planning.

## Migration Plan

Replace the old stage and mount the new group together. Compare the production preview with the preserved captures. Roll back by restoring the prior venue boxes and sign planes and removing the new group. No saved data changes.
