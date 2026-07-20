export type CategoryItem = {
  id: string
  label: string
  href: string
  count?: number
  badge?: 'New'
  icon: string
}

export type CategorySection = {
  id: string
  title: string
  items: CategoryItem[]
}

export const topNavItems: CategoryItem[] = [
  { id: 'featured', label: 'Featured', href: '/community/components/featured', icon: 'sparkles' },
  { id: 'newest', label: 'Newest', href: '/community/components/week', icon: 'clock' },
  { id: 'top-authors', label: 'Top Authors', href: '/community/authors', icon: 'users' },
]

export const categorySections: CategorySection[] = [
  {
    id: 'marketing',
    title: 'Marketing Blocks',
    items: [
      { id: 'announcement', label: 'Announcements', href: '/community/components/s/announcement', count: 13, icon: 'megaphone' },
      { id: 'ascii', label: 'ASCII Art', href: '/community/ascii', badge: 'New', icon: 'grid-3x3' },
      { id: 'background', label: 'Backgrounds', href: '/community/components/s/background', count: 103, icon: 'image' },
      { id: 'border', label: 'Borders', href: '/community/components/s/border', count: 32, icon: 'square' },
      { id: 'cta', label: 'Calls to Action', href: '/community/components/s/cta', count: 69, icon: 'megaphone' },
      { id: 'clients', label: 'Clients', href: '/community/components/s/clients', count: 27, icon: 'building-2' },
      { id: 'comparison', label: 'Comparisons', href: '/community/components/s/comparison', count: 8, icon: 'columns-2' },
      { id: 'dock', label: 'Docks', href: '/community/components/s/dock', count: 27, icon: 'panel-bottom' },
      { id: 'faq', label: 'FAQs', href: '/community/components/s/faq', count: 39, icon: 'circle-help' },
      { id: 'features', label: 'Features', href: '/community/components/s/features', count: 112, icon: 'layout-grid' },
      { id: 'footer', label: 'Footers', href: '/community/components/s/footer', count: 53, icon: 'panel-bottom' },
      { id: 'gallery', label: 'Galleries', href: '/community/components/s/gallery', count: 40, icon: 'images' },
      { id: 'gradients', label: 'Gradients', href: '/community/gradients', badge: 'New', icon: 'blend' },
      { id: 'hero', label: 'Heroes', href: '/community/components/s/hero', count: 306, icon: 'sparkle' },
      { id: 'hook', label: 'Hooks', href: '/community/components/s/hook', count: 26, icon: 'hook' },
      { id: 'image', label: 'Images', href: '/community/components/s/image', count: 123, icon: 'image' },
      { id: 'map', label: 'Maps', href: '/community/components/s/map', count: 50, icon: 'map' },
      { id: 'marquee', label: 'Marquees', href: '/community/components/s/marquee', count: 16, icon: 'gallery-horizontal-end' },
      { id: 'navigation-menu', label: 'Navigation Menus', href: '/community/components/s/navigation-menu', count: 17, icon: 'menu' },
      { id: 'pricing-section', label: 'Pricing Sections', href: '/community/components/s/pricing-section', count: 53, icon: 'circle-dollar-sign' },
      { id: 'scroll-area', label: 'Scroll Areas', href: '/community/components/s/scroll-area', count: 38, icon: 'mouse' },
      { id: 'shaders', label: 'Shaders', href: '/community/shaders', badge: 'New', icon: 'sparkles' },
      { id: 'stat', label: 'Stats & KPIs', href: '/community/components/s/stat', count: 28, icon: 'chart-column' },
      { id: 'steps', label: 'Steppers', href: '/community/components/s/steps', count: 24, icon: 'list-ordered' },
      { id: 'team', label: 'Team Sections', href: '/community/components/s/team', count: 15, icon: 'users' },
      { id: 'testimonials', label: 'Testimonials', href: '/community/components/s/testimonials', count: 55, icon: 'quote' },
      { id: 'text', label: 'Texts', href: '/community/components/s/text', count: 140, icon: 'type' },
      { id: 'timeline', label: 'Timelines', href: '/community/components/s/timeline', count: 20, icon: 'git-commit-horizontal' },
      { id: 'video', label: 'Videos', href: '/community/components/s/video', count: 31, icon: 'video' },
    ],
  },
  {
    id: 'ui',
    title: 'UI Components',
    items: [
      { id: 'accordion', label: 'Accordions', href: '/community/components/s/accordion', count: 152, icon: 'rows-3' },
      { id: 'ai-chat', label: 'AI Chats', href: '/community/components/s/ai-chat', count: 77, icon: 'messages-square' },
      { id: 'alert', label: 'Alerts', href: '/community/components/s/alert', count: 80, icon: 'triangle-alert' },
      { id: 'avatar', label: 'Avatars', href: '/community/components/s/avatar', count: 147, icon: 'circle-user' },
      { id: 'badge', label: 'Badges', href: '/community/components/s/badge', count: 132, icon: 'badge-check' },
      { id: 'button', label: 'Buttons', href: '/community/components/s/button', count: 588, icon: 'mouse-pointer-click' },
      { id: 'calendar', label: 'Calendars', href: '/community/components/s/calendar', count: 174, icon: 'calendar' },
      { id: 'card', label: 'Cards', href: '/community/components/s/card', count: 503, icon: 'rectangle-horizontal' },
      { id: 'carousel', label: 'Carousels', href: '/community/components/s/carousel', count: 78, icon: 'gallery-horizontal' },
      { id: 'data-visualization', label: 'Charts & Data Viz', href: '/community/components/s/data-visualization', count: 94, icon: 'chart-pie' },
      { id: 'checkbox', label: 'Checkboxes', href: '/community/components/s/checkbox', count: 116, icon: 'square-check' },
      { id: 'cursor', label: 'Cursors', href: '/community/components/s/cursor', count: 52, icon: 'mouse-pointer' },
      { id: 'dashboard', label: 'Dashboards', href: '/community/components/s/dashboard', count: 36, icon: 'layout-dashboard' },
      { id: 'date-picker', label: 'Date Pickers', href: '/community/components/s/date-picker', count: 56, icon: 'calendar-days' },
      { id: 'modal', label: 'Dialogs / Modals', href: '/community/components/s/modal', count: 94, icon: 'app-window' },
      { id: 'dropdown', label: 'Dropdowns', href: '/community/components/s/dropdown', count: 85, icon: 'chevron-down' },
      { id: 'empty-state', label: 'Empty States', href: '/community/components/s/empty-state', count: 16, icon: 'inbox' },
      { id: 'file-tree', label: 'File Trees', href: '/community/components/s/file-tree', count: 30, icon: 'folder-tree' },
      { id: 'upload-download', label: 'File Uploads', href: '/community/components/s/upload-download', count: 9, icon: 'upload' },
      { id: 'form', label: 'Forms', href: '/community/components/s/form', count: 185, icon: 'file-input' },
      { id: 'globe', label: 'Globes', href: '/community/components/s/globe', count: 20, icon: 'globe' },
      { id: 'grid', label: 'Grids & Bento', href: '/community/components/s/grid', count: 62, icon: 'layout-grid' },
      { id: 'icon', label: 'Icons', href: '/community/components/s/icon', count: 23, icon: 'component' },
      { id: 'input', label: 'Inputs', href: '/community/components/s/input', count: 362, icon: 'text-cursor-input' },
      { id: 'link', label: 'Links', href: '/community/components/s/link', count: 47, icon: 'link' },
      { id: 'list', label: 'Lists', href: '/community/components/s/list', count: 39, icon: 'list' },
      { id: 'menu', label: 'Menus', href: '/community/components/s/menu', count: 107, icon: 'ellipsis' },
      { id: 'notification', label: 'Notifications', href: '/community/components/s/notification', count: 49, icon: 'bell' },
      { id: 'number', label: 'Numbers', href: '/community/components/s/number', count: 27, icon: 'hash' },
      { id: 'onboarding', label: 'Onboarding', href: '/community/components/s/onboarding', count: 15, icon: 'footprints' },
      { id: 'pagination', label: 'Paginations', href: '/community/components/s/pagination', count: 53, icon: 'chevrons-left-right' },
      { id: 'popover', label: 'Popovers', href: '/community/components/s/popover', count: 55, icon: 'message-square' },
      { id: 'profile', label: 'Profiles', href: '/community/components/s/profile', count: 45, icon: 'user-round' },
      { id: 'progress', label: 'Progress', href: '/community/components/s/progress', count: 46, icon: 'loader' },
      { id: 'radio-group', label: 'Radio Groups', href: '/community/components/s/radio-group', count: 70, icon: 'circle-dot' },
      { id: 'search', label: 'Search Bars', href: '/community/components/s/search', count: 56, icon: 'search' },
      { id: 'select', label: 'Selects', href: '/community/components/s/select', count: 146, icon: 'chevrons-up-down' },
      { id: 'sidebar', label: 'Sidebars', href: '/community/components/s/sidebar', count: 24, icon: 'panel-left' },
      { id: 'sign-in', label: 'Sign Ins', href: '/community/components/s/sign-in', count: 34, icon: 'log-in' },
      { id: 'sign-up', label: 'Sign ups', href: '/community/components/s/sign-up', count: 24, icon: 'user-plus' },
      { id: 'slider', label: 'Sliders', href: '/community/components/s/slider', count: 105, icon: 'sliders-horizontal' },
      { id: 'spinner', label: 'Spinner Loaders', href: '/community/components/s/spinner', count: 37, icon: 'loader-circle' },
      { id: 'table', label: 'Tables', href: '/community/components/s/table', count: 76, icon: 'table' },
      { id: 'tabs', label: 'Tabs', href: '/community/components/s/tabs', count: 146, icon: 'layout-grid' },
      { id: 'chip', label: 'Tags', href: '/community/components/s/chip', count: 11, icon: 'tag' },
      { id: 'textarea', label: 'Text Areas', href: '/community/components/s/textarea', count: 79, icon: 'text' },
      { id: 'toast', label: 'Toasts', href: '/community/components/s/toast', count: 33, icon: 'bell' },
      { id: 'toggle', label: 'Toggles', href: '/community/components/s/toggle', count: 83, icon: 'toggle-left' },
      { id: 'tooltip', label: 'Tooltips', href: '/community/components/s/tooltip', count: 81, icon: 'message-circle' },
    ],
  },
]
