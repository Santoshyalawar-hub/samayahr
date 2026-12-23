// Edit a plan's copy, visibility, or destination here; PricingSection reads this list on desktop and mobile.
export const plans = [
  {
    id: 'essentials',
    name: 'Essentials',
    price: '\u20B90',
    billingText: 'forever',
    description: 'Early-stage teams up to 10',
    buttonText: 'Get Started Free',
    buttonLink: '/signup',
    popular: false,
    visible: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    price: '\u20B90',
    billingText: '/ employee / month',
    description: 'For high-growth teams',
    buttonText: 'Start 14-Day Free Trial',
    buttonLink: '/signup',
    popular: true,
    visible: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    billingText: '',
    description: 'Large orgs, 500+ employees',
    buttonText: 'Talk to Our Team',
    buttonLink: '/demo',
    popular: false,
    visible: true,
  },
];

// Add, edit, or remove feature entries here; planIds must match plan ids above.
export const featureGroups = [
  {
    name: 'Core',
    features: [
      { id: 'people-directory', name: 'People Directory & Org Chart', visible: true, planIds: ['essentials', 'scale', 'enterprise'] },
      { id: 'document-vault', name: 'Document Vault', visible: true, planIds: ['essentials', 'scale', 'enterprise'] },
      { id: 'leave-tracking', name: 'Basic Leave Tracking', visible: true, planIds: ['essentials', 'scale', 'enterprise'] },
      { id: 'mobile-access', name: 'Mobile App Access', visible: true, planIds: ['essentials', 'scale', 'enterprise'] },
    ],
  },
  {
    name: 'Growth',
    features: [
      { id: 'automated-payroll', name: 'Automated Payroll (TDS, PF, ESI)', visible: true, planIds: ['scale', 'enterprise'] },
      { id: 'attendance-management', name: 'Attendance Management', visible: true, planIds: ['scale', 'enterprise'] },
      { id: 'performance-reviews', name: 'Performance Reviews & OKRs', visible: true, planIds: ['scale', 'enterprise'] },
      { id: 'onboarding-support', name: 'Dedicated Onboarding Support', visible: true, planIds: ['scale', 'enterprise'] },
    ],
  },
  {
    name: 'Enterprise',
    features: [
      { id: 'customer-success', name: 'Dedicated Customer Success', visible: true, planIds: ['enterprise'] },
      { id: 'white-label', name: 'White-label & Custom Branding', visible: true, planIds: ['enterprise'] },
      { id: 'payroll-api', name: 'HRMS + Payroll API Access', visible: true, planIds: ['enterprise'] },
      { id: 'on-premise', name: 'On-Premise Deployment', visible: true, planIds: ['enterprise'] },
    ],
  },
];