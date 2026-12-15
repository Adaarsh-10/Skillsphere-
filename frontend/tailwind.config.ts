import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

export default {
  content: ['./index.html', './src/**/*.{svelte,ts,js}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Stitch Design System Tokens
        primary: '#2563EB',
        'on-primary': '#FFFFFF',
        'primary-hover': '#1D4ED8',
        'primary-container': '#EFF6FF',
        'on-primary-container': '#1E3A8A',
        secondary: '#D93F1E',
        'on-secondary': '#060606',
        coral: '#FF5A36',
        'on-coral': '#111827',
        'coral-container': '#FFEDE9',
        'on-coral-container': '#8C1900',
        lime: '#BDF531',
        'on-lime': '#111827',
        'lime-container': '#ECFCCB',
        'on-lime-container': '#263500',
        'bento-sky': '#DCF0FF',
        'bento-lavender': '#EAE6FF',
        'bento-pink': '#FCE7F3',
        'bento-cream': '#FEF3C7',
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F1F3F9',
          canvas: '#F6F7FB'
        },
        'on-surface': '#111827',
        'on-surface-variant': '#4B5563',
        'on-surface-muted': '#525866',
        'player-bg': '#111827',
        'player-surface': '#1F2937',
        'on-player': '#F8FAFC',
        outline: '#E5E7EB',
        'outline-strong': '#111827',
        ink: {
          950: '#111827',
          800: '#1F2937'
        },
        success: '#0E5C45',
        'on-success': '#FFFFFF',
        'success-container': '#E6F7F1',
        'on-success-container': '#0E5C45',
        warning: '#B7791F',
        'on-warning': '#1F1F1F',
        'warning-container': '#FEF5E7',
        'on-warning-container': '#7A4F10',
        error: '#C24155',
        'on-error': '#FFFFFF',
        'error-container': '#FDECEF',
        'on-error-container': '#8A2435',
        info: '#2563EB',
        'on-info': '#FFFFFF',
        'info-container': '#DBEAFE',
        'on-info-container': '#1E3A8A',

        // Backward-compatible aliases mapped to Stitch Cobalt & Bento tokens
        brand: {
          primary: '#2563EB',
          'primary-hover': '#1D4ED8',
          'primary-soft': '#EFF6FF',
          secondary: '#1D4ED8'
        },
        aurora: {
          violet: '#2563EB',
          blue: '#4F8CFF',
          cyan: '#4DD7E8',
          mint: '#55D6B0'
        },
        canvas: '#F6F7FB',
        text: {
          primary: '#111827',
          secondary: '#4B5563',
          muted: '#525866'
        },
        border: {
          DEFAULT: '#E5E7EB',
          strong: '#111827'
        },
        semantic: {
          success: '#0E5C45',
          'success-soft': '#E6F7F1',
          'success-ink': '#0E5C45',
          warning: '#B7791F',
          'warning-soft': '#FEF5E7',
          'warning-ink': '#7A4F10',
          danger: '#C24155',
          'danger-soft': '#FDECEF',
          'danger-ink': '#8A2435',
          info: '#2563EB',
          'info-soft': '#DBEAFE',
          'info-ink': '#1E3A8A'
        }
      },
      fontFamily: {
        display: ['"Inter"', 'sans-serif'],
        headline: ['"Inter"', 'sans-serif'],
        title: ['"Inter"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        label: ['"Inter"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif']
      },
      fontSize: {
        'display-lg': ['56px', { lineHeight: '64px', letterSpacing: '-1.8px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.9px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'headline-lg-mobile': ['24px', { lineHeight: '32px', letterSpacing: '-0.4px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.4px', fontWeight: '700' }],
        'headline-sm': ['18px', { lineHeight: '26px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
        'label-md': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '500' }]
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section-sm': '32px',
        'section-md': '48px',
        'section-lg': '64px',
        'section-xl': '80px'
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        pill: '9999px'
      },
      boxShadow: {
        sm: '0 2px 8px rgba(17, 24, 39, 0.05)',
        md: '0 6px 20px rgba(17, 24, 39, 0.08)',
        lg: '0 14px 36px rgba(17, 24, 39, 0.12)',
        glass: '0 12px 40px rgba(17, 24, 39, 0.10)'
      },
      transitionDuration: {
        'state-change': '200ms',
        'card-hover': '220ms',
        'surface-enter': '250ms'
      },
      transitionTimingFunction: {
        aurora: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'state-change': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'card-hover': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'surface-enter': 'cubic-bezier(0.16, 1, 0.3, 1)'
      }
    }
  },
  plugins: [forms]
} satisfies Config;
