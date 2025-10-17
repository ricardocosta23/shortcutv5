# Design Guidelines: Shortcut Real Estate Platform

## Design Approach
**Reference-Based**: Drawing inspiration from Airbnb's clean card layouts, Booking.com's information hierarchy, and Zillow's property browsing patterns. Modern, trustworthy aesthetic that balances visual appeal with efficient property discovery.

## Color Palette

**Light Mode:**
- Primary: 220 90% 56% (Mediterranean blue - trust and professionalism)
- Surface: 0 0% 98% (soft white backgrounds)
- Card Background: 0 0% 100% (pure white cards with subtle shadows)
- Text Primary: 220 20% 15% (near black for readability)
- Text Secondary: 220 10% 45% (muted gray for metadata)
- Border: 220 15% 88% (soft dividers)
- Success: 145 65% 45% (available status)
- Accent: 25 85% 55% (warm orange for CTAs - WhatsApp, Check Owner)

**Dark Mode:**
- Primary: 220 85% 62% (slightly lighter blue)
- Surface: 220 18% 12% (deep charcoal)
- Card Background: 220 15% 16% (elevated cards)
- Text Primary: 0 0% 95% (off-white)
- Text Secondary: 220 8% 65% (medium gray)
- Border: 220 12% 25% (subtle dividers)
- Accent: 25 80% 60% (warmer orange for visibility)

## Typography

**Font Stack:**
- Primary: 'Inter' from Google Fonts (clean, modern, excellent readability)
- System fallback: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif

**Hierarchy:**
- Hero/H1: text-4xl font-bold (property titles on detail pages)
- H2/Section Headers: text-2xl font-semibold
- H3/Card Titles: text-lg font-semibold (e.g., "3-br in Sliema")
- Body: text-base font-normal
- Metadata/Labels: text-sm font-medium (price, availability)
- Small print: text-xs (feature tags, logs)

## Layout System

**Spacing Units:** Tailwind scale of 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Component padding: p-4 to p-6 for cards
- Section spacing: py-12 to py-20 for major sections
- Gap between items: gap-4 for grids, gap-6 for larger sections

**Grid Structure:**
- Property Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Admin Tables: Single column with horizontal scroll on mobile
- Max container width: max-w-7xl mx-auto px-4

## Component Library

### Property Cards
- White elevated cards (shadow-md) with rounded-xl corners
- Thumbnail: aspect-video with object-cover, rounded-t-xl
- City default images prominently displayed if no photo
- Card content: p-5 with structured layout
- Title format: "3-br Apartment in Sliema" - bold, prominent
- Price: Large text-xl font-bold in primary color
- Availability date: text-sm with calendar icon
- Feature tags: Inline badges with rounded-full, bg-primary/10 text-primary
- Action buttons row: flex gap-3 items-center
  - Check Owner: Full button variant, primary color
  - WhatsApp: Icon button with green accent (37 211% 42%)
- Hover state: subtle lift with shadow-lg transition

### Navigation Header
- Sticky top-0 with backdrop-blur
- Logo left (Shortcut branding), theme toggle + user menu right
- Mobile: Hamburger menu, collapsible
- Height: h-16 for comfortable touch targets

### Property Detail Page
- Full-width hero image (aspect-[21/9]) with overlay gradient
- Property title overlaid on hero (text-white with shadow)
- Details grid: 2-column layout on desktop showing all fields
- Owner reveal section: Border-l-4 accent color when activated
- Sticky CTA bar on mobile for WhatsApp/Check Owner actions

### Admin Panel
- Sidebar navigation (fixed left) with role-based menu items
- Data tables: Striped rows (even/odd), hover highlight
- Export buttons: Outlined style with download icon
- Filter controls: Top bar with date pickers, dropdowns
- User management: Modal forms for create/edit
- Logs table: Monospace font for timestamps, color-coded actions

### Forms & Inputs
- Upload area: Dashed border-2 with drag-and-drop zone, h-32
- Text inputs: border rounded-lg px-4 py-2.5, focus ring-2 primary
- Dark mode: Consistent border and background on all inputs
- Labels: font-medium mb-2 block
- Validation: Red border + error message text-sm text-red-500

### Theme Toggle
- Sun/Moon icon button in header
- Smooth transition-colors duration-200
- Persist to localStorage immediately on toggle

## Images

**Hero Section (Homepage):**
Large hero image showcasing Malta properties - Mediterranean architecture, coastal views. aspect-[21/9] with gradient overlay (from transparent to surface color). Text overlaid: "Find Your Perfect Home in Malta" with subtitle about long-let properties.

**City Default Images:**
Curated photos for each Malta city (Sliema waterfront, St Julians nightlife, Valletta historic walls, Balzan residential, Mellieha beach) - use as card thumbnails when property has no image.

**Property Detail Pages:**
Full-width hero image (if available) at aspect-[21/9], otherwise largest city default image.

## Interactions & Feedback

- Loading states: Skeleton screens for property cards during fetch
- Toast notifications: Bottom-right for upload success/errors, slide-in animation
- Button states: All CTAs have subtle scale hover (scale-105), disabled states at 50% opacity
- Counter feedback: Subtle badge animation when Check Owner/WhatsApp clicked
- Rate limit warning: Alert banner when user hits limit

## Accessibility & Responsiveness

- Mobile breakpoints: Stacked cards, full-width buttons, collapsible filters
- Touch targets: Minimum 44x44px (p-3 for icon buttons)
- Focus visible: ring-2 ring-offset-2 for keyboard navigation
- Alt text on all city images: "Default image for [City Name]"
- ARIA labels on icon-only buttons (WhatsApp, theme toggle)

**Mobile Optimization:**
- Fixed bottom action bar on property detail (WhatsApp + Check Owner)
- Swipeable property cards on small screens
- Collapsible filter drawer for admin tables

This design creates a trustworthy, efficient property browsing experience with Malta-specific visual identity while maintaining professional admin functionality.