# Cannon Crest — Art Style Guide (Direction A: 햇살 하늘섬)

- **Approved Direction**: A. 햇살 하늘섬 (Sunlit Sky Islands, 2026-12-31 user selection)
- **Art Family**: Hand-painted storybook 2D miniature artillery (warm Ghibli-meets-Advance-Wars daylight enamel & brass craft)
- **Projection**: Pure flat 90° side-profile view facing RIGHT, zero 3/4 perspective twist, aligned bottom tread baseline
- **Outlines**: Crisp warm dark-umber ink lines (`#1c1816`), medium uniform weight, readable at 56px mobile sprite scale
- **Lighting & Shading**: Warm sunlit top-left key light, rich layered cel-painterly shading, subtle metallic highlights, rivets and painted enamel wear
- **Tank Barrel Convention**: Sprites depict chassis, treads, turret dome, exhausts/accessories, and a front-right circular turret collar mount without an extended barrel; the Canvas 2D engine draws each tank's custom-matched articulated rotating barrel from the turret pivot for crisp 0°–90° aiming and recoil animation
- **Cutout Contract**: Generated on pure `#FFFFFF` white background with no ground shadow, then background-removed cleanly to transparent RGBA and packed into a single `2040×204` transparent WebP sprite sheet (`6 × 340×204` cells with ≥14px horizontal gutters) at `assets/cannon-crest/tanks.webp`
- **Tank Palette Signatures**:
  1. `ironclad`: Teal-cobalt `#1f7a8c` / `#56c1d3` + antique brass `#f6c453`
  2. `striker`: Crimson `#c94a38` / `#f2836b` + cream-white `#fff5e4` + gold `#ffd166`
  3. `arcbolt`: Royal blue `#2563eb` / `#60a5fa` + ivory `#f3f7ff` + glowing cyan `#38f8ff`
  4. `bowshot`: Forest emerald `#2e8b57` / `#66cd94` + varnished oak `#a97142` + brass `#facc15`
  5. `bastion`: Forged bronze `#8c6239` / `#c99864` + charcoal iron `#3b424c` + hazard amber `#fb923c`
  6. `zephyr`: Royal violet `#7c3aed` / `#b794f4` + pearl gold `#fde68a` + copper `#d97706`
