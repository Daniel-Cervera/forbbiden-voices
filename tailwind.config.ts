// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                black: "#000000",
                platinum: "#E5E4E2",
                // Colores Térmicos para el rastro
                thermal: {
                    cold: "#020024",
                    mid: "#090979",
                    hot: "#ff0000",
                    core: "#ffff00",
                },
            },
            fontFamily: {
                // Aquí configuraremos tus fuentes más adelante
                mono: ['var(--font-geist-mono)', 'monospace'],
            },
            backgroundImage: {
                'thermal-gradient': 'linear-gradient(90deg, #020024 0%, #090979 35%, #00d4ff 100%)',
            }
        },
    },
    plugins: [],
};
export default config;