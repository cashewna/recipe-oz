# ADR 0003: SolidJS 2.0, Vite, Tailwind v4 & solidcn Frontend

## Status
Accepted

## Context
We want a fast, reactive, accessible UI built on SolidJS, Vite, and `solidcn` (shadcn-style registry components powered by Kobalte 2 and Tailwind CSS v4), and we want to evaluate multiple design directions before committing to one visual language.

## Decision
- Use **SolidJS 2.0** (`solid-js`, `@solidjs/web`, `@solidjs/vite-plugin`), **Vite**, **Tailwind CSS v4**, and **solidcn**.
- Before wiring the full-stack production UI, build **4 interactive clickable design drafts** (Editorial/NYT Cooking, Swiss/Linear, Material 3 Warm Expressive, Apple HIG Airy) behind a live draft switcher for user review.
- Once a draft is selected, strip unused shells and wire the typed API client to the Rust Axum backend.

## Consequences
- Design commitment happens against a live, interactive prototype rather than static text descriptions.
- `solidcn` components live in our repository and can be styled cleanly for the chosen design system.
