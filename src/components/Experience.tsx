"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { X, Music, ShoppingBag, Info } from "lucide-react";
import AsciiWalker from "./AsciiHorse";

const SECTIONS = [
    { id: "start", title: "INICIO", offset: 0 },
    { id: "playlist", title: "MÚSICA", offset: 1000, icon: <Music aria-hidden="true" /> },
    { id: "merch", title: "TIENDA", offset: 2000, icon: <ShoppingBag aria-hidden="true" /> },
    { id: "about", title: "LABEL", offset: 3000, icon: <Info aria-hidden="true" /> },
];

export default function Experience() {
    const targetRef = useRef<HTMLDivElement>(null);
    const [activeModal, setActiveModal] = useState<string | null>(null);

    const { scrollYProgress } = useScroll({ target: targetRef });
    const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

    // Caballo: se achica y se mueve al fondo al salir de la sección 1
    // Sección 1 termina ~scrollYProgress 0.25
    const horseScale   = useTransform(scrollYProgress, [0, 0.20, 0.32], [1,   0.45, 0.22]);
    const horseOpacity = useTransform(scrollYProgress, [0, 0.18, 0.30], [1,   0.55, 0.10]);
    const horseX       = useTransform(scrollYProgress, [0, 0.28],       ["0px", "-38vw"]);
    const horseY       = useTransform(scrollYProgress, [0, 0.28],       ["0px", "80px"]);

    const openModal = (sectionId: string) => {
        if (sectionId === "start") {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        setActiveModal(sectionId);
        document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
        setActiveModal(null);
        document.body.style.overflow = "auto";
    };

    const activeSection = SECTIONS.find((s) => s.id === activeModal);

    return (
        <>
            <div ref={targetRef} className="h-[400vh] bg-black">
                <div className="sticky top-0 h-screen w-screen overflow-hidden flex items-center">

                    {/* Layer fondo reservado para ambiente visual */}
                    <div className="absolute inset-0 z-0 pointer-events-none" />

                    {/* Mundo horizontal animado */}
                    <motion.div style={{ x }} className="flex h-full w-[400vw] relative z-10">

                        <section
                            className="w-screen h-full flex flex-col justify-center items-center border-r border-white/5 relative"
                            aria-label="Sección de inicio"
                        >
                            <h1 className="text-8xl font-bold text-platinum tracking-tighter mix-blend-difference">
                                FORBIDD3N VOICES
                            </h1>
                            <p className="text-thermal-mid mt-4 font-mono text-sm tracking-[0.5em] animate-pulse">
                                SCROLL TO WALK
                            </p>
                        </section>

                        <section
                            className="w-screen h-full flex justify-center items-center border-r border-white/5 relative"
                            aria-label="Sección de música"
                        >
                            <button
                                onClick={() => openModal("playlist")}
                                className="group relative"
                                aria-label="Abrir catálogo musical"
                            >
                                <div className="w-64 h-96 border border-platinum/20 bg-black/50 backdrop-blur-sm flex items-center justify-center group-hover:border-thermal-hot transition-colors duration-500">
                                    <Music className="text-platinum w-12 h-12 opacity-50 group-hover:opacity-100 group-hover:text-thermal-hot" aria-hidden="true" />
                                </div>
                                <span className="absolute -bottom-10 left-0 text-xs font-mono text-platinum/50 group-hover:text-thermal-hot">
                                    INTERACT [CLICK]
                                </span>
                            </button>
                        </section>

                        <section
                            className="w-screen h-full flex justify-center items-center border-r border-white/5 relative"
                            aria-label="Sección de tienda"
                        >
                            <button
                                onClick={() => openModal("merch")}
                                className="group relative"
                                aria-label="Abrir inventario de merch"
                            >
                                <div className="w-64 h-64 bg-thermal-cold/20 border border-thermal-mid animate-pulse flex items-center justify-center">
                                    <ShoppingBag className="text-platinum w-12 h-12" aria-hidden="true" />
                                </div>
                                <div className="absolute inset-0 bg-thermal-hot blur-2xl opacity-0 group-hover:opacity-20 transition-opacity" />
                            </button>
                        </section>

                        <section
                            className="w-screen h-full flex flex-col justify-center items-center gap-8 relative"
                            aria-label="Sección sobre el sello"
                        >
                            <h2 className="text-6xl text-platinum font-mono tracking-tighter">FIN DE TRANSMISIÓN</h2>
                            <button
                                onClick={() => openModal("about")}
                                className="text-xs font-mono text-platinum/50 hover:text-thermal-hot border border-platinum/20 hover:border-thermal-hot px-6 py-3 transition-colors"
                                aria-label="Conocer más sobre el sello"
                            >
                                SOBRE EL SELLO →
                            </button>
                        </section>

                    </motion.div>

                    {/* Caballo — scroll-aware: se empequeñece y retrocede al fondo */}
                    <motion.div
                        className="absolute left-1/2 bottom-32 -translate-x-1/2 z-20 pointer-events-none"
                        style={{
                            scale: horseScale,
                            opacity: horseOpacity,
                            x: horseX,
                            y: horseY,
                        }}
                    >
                        <AsciiWalker />
                    </motion.div>

                    {/* Navbar */}
                    <nav
                        className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-50 mix-blend-difference"
                        aria-label="Navegación principal"
                    >
                        <span className="font-mono text-xs text-platinum">FV-SYSTEM v1.0</span>
                        <div className="flex gap-4" role="list">
                            {SECTIONS.map((sec) => (
                                <button
                                    key={sec.id}
                                    role="listitem"
                                    onClick={() => openModal(sec.id)}
                                    className="text-xs text-platinum/50 hover:text-platinum font-mono uppercase transition-colors"
                                    aria-label={`Ir a ${sec.title}`}
                                >
                                    {sec.title}
                                </button>
                            ))}
                        </div>
                    </nav>

                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {activeModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md"
                        onClick={closeModal}
                        role="dialog"
                        aria-modal="true"
                        aria-label={activeSection?.title}
                    >
                        <motion.div
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 100, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-[80vw] h-[80vh] bg-black border border-platinum/20 relative overflow-hidden flex flex-col"
                        >
                            <div className="flex justify-between items-center p-6 border-b border-platinum/10 bg-thermal-cold/10">
                                <h2 className="text-4xl font-bold text-platinum uppercase tracking-widest">
                                    {activeSection?.title}
                                </h2>
                                <button
                                    onClick={closeModal}
                                    className="text-platinum hover:text-thermal-hot transition-colors"
                                    aria-label="Cerrar modal"
                                >
                                    <X size={32} />
                                </button>
                            </div>

                            <div className="flex-1 p-8 overflow-y-auto text-platinum font-mono">
                                {activeModal === "playlist" && (
                                    <div className="space-y-4">
                                        <p className="text-thermal-mid">CARGANDO MÓDULO DE AUDIO...</p>
                                        <div className="h-4 bg-gray-800 w-full animate-pulse rounded" />
                                        <div className="h-4 bg-gray-800 w-2/3 animate-pulse rounded" />
                                        <p className="text-platinum/30 text-xs mt-8">
                                            Integración con catálogo Odoo próximamente.
                                        </p>
                                    </div>
                                )}
                                {activeModal === "merch" && (
                                    <div className="grid grid-cols-3 gap-4">
                                        <p className="col-span-3 text-thermal-mid">ESCANEANDO INVENTARIO...</p>
                                        {[1, 2, 3].map((i) => (
                                            <div
                                                key={i}
                                                className="aspect-square bg-white/5 border border-white/10 hover:border-thermal-core transition-colors"
                                            />
                                        ))}
                                        <p className="col-span-3 text-platinum/30 text-xs mt-4">
                                            Integración con tienda Odoo próximamente.
                                        </p>
                                    </div>
                                )}
                                {activeModal === "about" && (
                                    <div className="space-y-8 max-w-2xl">
                                        <div className="space-y-2">
                                            <p className="text-thermal-hot text-xs tracking-widest">ECOSISTEMA</p>
                                            <h3 className="text-2xl text-platinum">ZORAKODE</h3>
                                            <p className="text-platinum/60 leading-relaxed">
                                                Forbidden Voices es un sello discográfico independiente construido para artistas
                                                que operan fuera de los límites convencionales. Distribución, management y
                                                merchandise bajo un mismo ecosistema.
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <p className="text-thermal-mid text-xs tracking-widest">AFILIACIÓN</p>
                                            <p className="text-platinum/60 leading-relaxed">
                                                ¿Eres artista? La plataforma de afiliación está en construcción.
                                                Pronto podrás subir tu música, gestionar tu merch y tener tu página propia.
                                            </p>
                                        </div>
                                        <div className="border-t border-platinum/10 pt-6">
                                            <p className="text-platinum/30 text-xs">FV-SYSTEM v1.0 — ZORAKODE © 2026</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="h-2 w-full bg-gradient-to-r from-thermal-cold via-thermal-mid to-thermal-hot" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
