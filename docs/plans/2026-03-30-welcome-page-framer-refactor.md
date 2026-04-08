# WelcomePage Framer Motion Refactor Master Plan (V2: Zero-Damage & Magic Cursors)

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Overhaul the static "WelcomePage.tsx" logic with absolute top-tier Framer Motion physics without breaking *any* existing IDE hooks (e.g., "preloadEditorRuntime", "openModel"). 
**Core Enhancements:**
1. Staggered reveal for layout cards.
2. Magic Hover Backgrounds for list rows.
3. **NEW: Magic Active Cursor & Flying Pill for Theme selection.**
4. Physical click damping replacing static CSS scales.

---

## 🛠️ Step 1: CSS Cleanup (The Safe Preparation)
**Target**: "src/styles/base.css"
**Action**: 
- **Preserve** the baseline layout ".welcome-panel", ".welcome-shell" grids.
- **Delete/Comment out** ".ui-pressable" scaling (we will use Framer Motion physics instead).
- **Modify** ".theme-preview-card.is-active". Remove its hardcoded "border-color" and "box-shadow" overrides because the Magic Cursor will now render the glow physically on top of the DOM. 

---

## 🛠️ Step 2: Component Layout & State Definition
**Target**: "src/features/welcome/WelcomePage.tsx"
**Dependencies**: "import { useState } from 'react';" & "import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';"
**Action**:
- Add local hover state safely: "const [hoveredAction, setHoveredAction] = useState<string | null>(null);"
- Retain all "useIdeCommands" correctly.

---

## 🛠️ Step 3: Implement The Section Stagger (Container Reveal)
**Action**:
Transform the static page tree into an orchestrated sequence. Use standard stagger variants.

---

## 🛠️ Step 4: Implement Magic Hover on Operation Lists
**Action**:
For the lists, map "onMouseEnter" to set the hovered state without overriding the existing "preloadEditorRuntime" handlers. Use <motion.div layoutId="hover-bg"> as the absolute positioned background.

---

## 🛠️ Step 5: Implement The "Magic Active Cursor" (Theme Cards)
**Action**:
This is the highest-tier UI technique. 
Wrap the ".welcome-theme-grid" contents in "<LayoutGroup>".
Effect: When the user clicks a new theme, the glowing blue ring and the '当前主题' text pill will literally unmount from the old card, fly across the grid, and snap onto the new card simultaneously while the DOM injects the new CSS token variables.
