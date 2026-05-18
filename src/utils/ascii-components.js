// ASCII representations of Dialtone components for wireframe placement.
// Each template uses Unicode box-drawing characters by default.
// Templates are stored as multi-line strings where each character maps to one grid cell.

export const COMPONENT_CATEGORIES = [
  { id: 'inputs', label: 'Inputs' },
  { id: 'actions', label: 'Actions' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'layout', label: 'Layout' },
  { id: 'feedback', label: 'Feedback' },
];

export const DIALTONE_COMPONENTS = [
  // --- Inputs ---
  {
    id: 'input',
    name: 'Text Input',
    category: 'inputs',
    template: '┌──────────────────┐\n│ Placeholder      │\n└──────────────────┘',
  },
  {
    id: 'input-label',
    name: 'Input w/ Label',
    category: 'inputs',
    template: '  Label\n┌──────────────────┐\n│ Placeholder      │\n└──────────────────┘',
  },
  {
    id: 'textarea',
    name: 'Textarea',
    category: 'inputs',
    template: '┌──────────────────┐\n│ Text content     │\n│                  │\n│                  │\n└──────────────────┘',
  },
  {
    id: 'select',
    name: 'Select',
    category: 'inputs',
    template: '┌──────────────────┐\n│ Select         ▼ │\n└──────────────────┘',
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'inputs',
    template: '[x] Checkbox label',
  },
  {
    id: 'checkbox-unchecked',
    name: 'Checkbox (off)',
    category: 'inputs',
    template: '[ ] Checkbox label',
  },
  {
    id: 'radio',
    name: 'Radio',
    category: 'inputs',
    template: '(●) Radio label',
  },
  {
    id: 'radio-off',
    name: 'Radio (off)',
    category: 'inputs',
    template: '( ) Radio label',
  },
  {
    id: 'toggle',
    name: 'Toggle (on)',
    category: 'inputs',
    template: '[━━●] On',
  },
  {
    id: 'toggle-off',
    name: 'Toggle (off)',
    category: 'inputs',
    template: '[●━━] Off',
  },
  {
    id: 'search',
    name: 'Search Input',
    category: 'inputs',
    template: '┌──────────────────┐\n│ ⌕ Search...      │\n└──────────────────┘',
  },

  // --- Actions ---
  {
    id: 'button-primary',
    name: 'Button (primary)',
    category: 'actions',
    template: '[ Button ]',
  },
  {
    id: 'button-pair',
    name: 'Button Pair',
    category: 'actions',
    template: '[ Cancel ]  [ Submit ]',
  },
  {
    id: 'icon-button',
    name: 'Icon Button',
    category: 'actions',
    template: '[ ✕ ]',
  },
  {
    id: 'link',
    name: 'Link',
    category: 'actions',
    template: '[Link text]',
  },
  {
    id: 'chip',
    name: 'Chip / Tag',
    category: 'actions',
    template: '( Tag )',
  },

  // --- Navigation ---
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'navigation',
    template: '┌──────┐──────┬──────┐\n│ Tab1 │ Tab2 │ Tab3 │\n└──────┘      └──────┘',
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    category: 'navigation',
    template: 'Home / Section / Page',
  },
  {
    id: 'navbar',
    name: 'Navigation Bar',
    category: 'navigation',
    template: '┌──────────────────────────────────┐\n│ Logo   Nav1  Nav2  Nav3    [ ≡ ] │\n└──────────────────────────────────┘',
  },
  {
    id: 'sidebar-nav',
    name: 'Sidebar Nav',
    category: 'navigation',
    template: '┌────────────┐\n│  > Item 1  │\n│    Item 2  │\n│    Item 3  │\n│    Item 4  │\n└────────────┘',
  },
  {
    id: 'pagination',
    name: 'Pagination',
    category: 'navigation',
    template: '[ < ] 1 2 [3] 4 5 [ > ]',
  },

  // --- Layout ---
  {
    id: 'card',
    name: 'Card',
    category: 'layout',
    template: '┌────────────────────┐\n│  Card Title        │\n│                    │\n│  Content goes here │\n│                    │\n└────────────────────┘',
  },
  {
    id: 'modal',
    name: 'Modal / Dialog',
    category: 'layout',
    template: '┌──────────────────────────┐\n│  Modal Title         [✕] │\n├──────────────────────────┤\n│                          │\n│  Content area            │\n│                          │\n├──────────────────────────┤\n│       [ Cancel ] [ OK ]  │\n└──────────────────────────┘',
  },
  {
    id: 'table',
    name: 'Table',
    category: 'layout',
    template: '┌────────┬────────┬────────┐\n│ Col 1  │ Col 2  │ Col 3  │\n├────────┼────────┼────────┤\n│ Data   │ Data   │ Data   │\n│ Data   │ Data   │ Data   │\n└────────┴────────┴────────┘',
  },
  {
    id: 'divider',
    name: 'Divider',
    category: 'layout',
    template: '────────────────────────────',
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'layout',
    template: '(@@)',
  },
  {
    id: 'list-item',
    name: 'List Item',
    category: 'layout',
    template: '┌──────────────────────────────┐\n│ (@@)  Title text             │\n│       Subtitle / description │\n└──────────────────────────────┘',
  },
  {
    id: 'header-section',
    name: 'Page Header',
    category: 'layout',
    template: '┌──────────────────────────────────┐\n│  Page Title                      │\n│  Description text goes here      │\n│                                  │\n│  [ Action ]                      │\n└──────────────────────────────────┘',
  },

  // --- Feedback ---
  {
    id: 'toast',
    name: 'Toast / Notice',
    category: 'feedback',
    template: '┌──────────────────────────┐\n│  ✓ Success message   [✕] │\n└──────────────────────────┘',
  },
  {
    id: 'badge',
    name: 'Badge',
    category: 'feedback',
    template: '[3]',
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'feedback',
    template: '┌────────────────┐\n│ Tooltip message │\n└───────┬────────┘\n        ▼',
  },
  {
    id: 'progress-bar',
    name: 'Progress Bar',
    category: 'feedback',
    template: '[████████░░░░░░░░] 50%',
  },
  {
    id: 'skeleton',
    name: 'Skeleton Loader',
    category: 'feedback',
    template: '░░░░░░░░░░░░░░░░░░░░\n░░░░░░░░░░░░░░░░░░░░\n░░░░░░░░░░░░░░░░░░░░',
  },
  {
    id: 'empty-state',
    name: 'Empty State',
    category: 'feedback',
    template: '┌──────────────────────────┐\n│                          │\n│       ¯\\_(ツ)_/¯         │\n│                          │\n│   No items to display    │\n│                          │\n│      [ Add Item ]        │\n│                          │\n└──────────────────────────┘',
  },
];

export function getComponentsByCategory (categoryId) {
  return DIALTONE_COMPONENTS.filter(c => c.category === categoryId);
}

export function getComponentById (id) {
  return DIALTONE_COMPONENTS.find(c => c.id === id);
}

export function getTemplateDimensions (template) {
  const lines = template.split('\n');
  const height = lines.length;
  const width = Math.max(...lines.map(l => [...l].length));
  return { width, height };
}
