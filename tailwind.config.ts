import type { Config } from "tailwindcss";

// all in fixtures is set to tailwind v3 as interims solutions

const config: Config = {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./components/**/*.{js,ts,jsx,tsx,mdx}",
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
		"./lib/types/**/*.{ts,tsx}",
		"*.{js,ts,jsx,tsx,mdx}"
	],
	theme: {
		extend: {
			fontFamily: {
				serif: ['"Playfair Display"', 'Georgia', 'serif'],
				sans: ['"Space Grotesk"', 'var(--font-geist-sans)', 'system-ui', 'sans-serif'],
				mono: ['"JetBrains Mono"', 'var(--font-geist-mono)', 'monospace'],
			},
			colors: {
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				frame: 'hsl(var(--frame-border))',
				/* ── Surface hierarchy ── */
				surface: {
					DEFAULT: 'hsl(var(--surface))',
					deep: 'hsl(var(--surface-deep))',
					container: 'hsl(var(--surface-container))',
					low: 'hsl(var(--surface-container-low))',
					high: 'hsl(var(--surface-container-high))',
					highest: 'hsl(var(--surface-container-highest))',
					lowest: 'hsl(var(--surface-container-lowest))',
					bright: 'hsl(var(--surface-bright))',
					variant: 'hsl(var(--surface-variant))',
				},
				outline: {
					variant: 'hsl(var(--outline-variant))',
				},
				panel: {
					DEFAULT: 'hsl(var(--panel))',
					foreground: 'hsl(var(--panel-foreground))',
					border: 'hsl(var(--panel-border))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					bright: 'hsl(var(--primary-bright))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				status: {
					success: {
						DEFAULT: 'hsl(var(--status-success))',
						foreground: 'hsl(var(--status-success-foreground))',
					},
					danger: {
						DEFAULT: 'hsl(var(--status-danger))',
						foreground: 'hsl(var(--status-danger-foreground))',
					},
					warning: {
						DEFAULT: 'hsl(var(--status-warning))',
						foreground: 'hsl(var(--status-warning-foreground))',
					},
					info: {
						DEFAULT: 'hsl(var(--status-info))',
						foreground: 'hsl(var(--status-info-foreground))',
					},
				},
				cat: {
					'0': 'hsl(var(--cat-0))',
					'1': 'hsl(var(--cat-1))',
					'2': 'hsl(var(--cat-2))',
					'3': 'hsl(var(--cat-3))',
					'4': 'hsl(var(--cat-4))',
					'5': 'hsl(var(--cat-5))',
					'6': 'hsl(var(--cat-6))',
					'7': 'hsl(var(--cat-7))',
					'8': 'hsl(var(--cat-8))',
					'9': 'hsl(var(--cat-9))',
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				grade: {
					's-plus': 'hsl(var(--grade-s-plus))',
					s: 'hsl(var(--grade-s))',
					'a-plus': 'hsl(var(--grade-a-plus))',
					a: 'hsl(var(--grade-a))',
					'b-plus': 'hsl(var(--grade-b))',
					'c-plus': 'hsl(var(--grade-c))',
					'd-plus': 'hsl(var(--grade-d))',
					f: 'hsl(var(--grade-f))'
				}
			},
			boxShadow: {
				ink: '7px 7px 0 hsl(var(--shadow-ink))',
				'ink-sm': '4px 4px 0 hsl(var(--shadow-ink))',
				'ink-accent': '7px 7px 0 hsl(var(--primary))',
				'ink-hover': '6px 6px 0 hsl(var(--shadow-ink))',
				'ink-press': '1px 1px 0 hsl(var(--shadow-ink))',
			},
			borderRadius: {
				DEFAULT: 'var(--radius)',
				lg: 'var(--radius)',
				md: 'var(--radius)',
				sm: 'var(--radius)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'pulse-glow': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.6' },
				},
				'fade-in': {
					from: { opacity: '0' },
					to: { opacity: '1' },
				},
				'slide-up': {
					from: { opacity: '0', transform: 'translateY(8px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
				'pulse-soft': {
					'0%, 100%': { opacity: '0.5' },
					'50%': { opacity: '1' },
				},
				'card-exit-left': {
					from: { transform: 'translateX(0px) scale(1)', opacity: '1' },
					to: { transform: 'translateX(-60px) scale(0.96)', opacity: '0' },
				},
				'card-enter-right': {
					from: { transform: 'translateX(60px) scale(0.96)', opacity: '0' },
					to: { transform: 'translateX(0px) scale(1)', opacity: '1' },
				},
				'card-exit-right': {
					from: { transform: 'translateX(0px) scale(1)', opacity: '1' },
					to: { transform: 'translateX(60px) scale(0.96)', opacity: '0' },
				},
				'card-enter-left': {
					from: { transform: 'translateX(-60px) scale(0.96)', opacity: '0' },
					to: { transform: 'translateX(0px) scale(1)', opacity: '1' },
				},
				'pop-count': {
					'0%': { transform: 'scale(1)' },
					'50%': { transform: 'scale(1.25)' },
					'100%': { transform: 'scale(1)' },
				},
				'scanline-sweep': {
					'0%': { transform: 'translateY(-100%)', opacity: '0' },
					'10%': { opacity: '0.06' },
					'90%': { opacity: '0.06' },
					'100%': { transform: 'translateY(100%)', opacity: '0' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
				'fade-in': 'fade-in 0.3s ease-out',
				'slide-up': 'slide-up 0.3s ease-out',
				'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
				'card-exit-left': 'card-exit-left 0.25s ease-out both',
				'card-enter-right': 'card-enter-right 0.25s ease-out both',
				'card-exit-right': 'card-exit-right 0.25s ease-out both',
				'card-enter-left': 'card-enter-left 0.25s ease-out both',
				'pop-count': 'pop-count 0.35s ease-out',
				'scanline-sweep': 'scanline-sweep 3s ease-in-out infinite',
			},
		}
	},
	plugins: [require("tailwindcss-animate")],
};
export default config;