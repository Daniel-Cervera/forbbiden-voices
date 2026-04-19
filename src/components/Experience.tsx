"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { X, Music, ShoppingBag, Info } from "lucide-react";
import AsciiWalker from "./AsciiHorse";

// --- DATOS MOCKUP (Secciones del "Mapa") ---
const SECTIONS = [
    { id: "start", title: "LABEL", offset: 0 },
    { id: "playlist", title: "MUSIC", offset: 1000, icon: <Music /> },
    { id: "merch", title: "INVENTORY", offset: 2000, icon: <ShoppingBag /> },
    { id: "about", title: "LABEL", offset: 3000, icon: <Info /> },
];

export default function Experience() {
    const targetRef = useRef<HTMLDivElement>(null);
    const [activeModal, setActiveModal] = useState<string | null>(null);

    // 1. SCROLL LOGIC: Capturamos el scroll vertical total del contenedor
    const { scrollYProgress } = useScroll({
        target: targetRef,
    });

    // 2. TRANSFORM: Mapeamos el scroll vertical (0 a 1) a movimiento horizontal
    // El valor "-75%" depende de cuántas "pantallas" de ancho tenga tu contenido.
    const x = useTransform(scrollYProgress, [0, 1], ["0%", "-75%"]);

    // 3. WIZARD / MODAL HANDLER
    const openModal = (sectionId: string) => {
        setActiveModal(sectionId);
        // Aquí podrías pausar música o bloquear scroll
        document.body.style.overflow = "hidden";
    };

    const closeModal = () => {
        setActiveModal(null);
        document.body.style.overflow = "auto";
    };

    return (
        <>
            {/* CONTENEDOR DE SCROLL (Invisible, solo da altura para hacer scroll) */}
            <div ref={targetRef} className="h-[400vh] bg-black">

                {/* VIEWPORT FIJO (Lo que ve el usuario) */}
                <div className="sticky top-0 h-screen w-screen overflow-hidden flex items-center">

                    {/* --- LAYER 1: FONDO / AMBIENTE --- */}
                    {/* Aquí irán las partículas térmicas más adelante */}
                    <div className="absolute inset-0 bg-black z-0 pointer-events-none" />

                    {/* --- LAYER 2: EL MUNDO QUE SE MUEVE (Horizontal) --- */}
                    <motion.div style={{ x }} className="flex h-full w-[400vw] relative z-10">

                        {/* SECCIÓN 1: INICIO */}
                        <section className="w-screen h-full flex flex-col justify-center items-center border-r border-white/5 relative">
                            <h1 className="text-8xl font-bold text-platinum tracking-tighter mix-blend-difference">
                                FORBIDD3N VOICES
                            </h1>
                            <p className="text-thermal-mid mt-4 font-mono text-sm tracking-[0.5em] animate-pulse">
                                SCROLL TO WALK
                            </p>
                        </section>

                        {/* SECCIÓN 2: PLAYLIST */}
                        <section className="w-screen h-full flex justify-center items-center border-r border-white/5 relative">
                            {/* Objeto interactivo */}
                            <button
                                onClick={() => openModal("playlist")}
                                className="group relative"
                            >
                                <div className="w-64 h-96 border border-platinum/20 bg-black/50 backdrop-blur-sm flex items-center justify-center group-hover:border-thermal-hot transition-colors duration-500">
                                    <Music className="text-platinum w-12 h-12 opacity-50 group-hover:opacity-100 group-hover:text-thermal-hot" />
                                </div>
                                <span className="absolute -bottom-10 left-0 text-xs font-mono text-platinum/50 group-hover:text-thermal-hot">
                                    INTERACT [CLICK]
                                </span>
                            </button>
                        </section>

                        {/* SECCIÓN 3: MERCH */}
                        <section className="w-screen h-full flex justify-center items-center border-r border-white/5 relative">
                            <button onClick={() => openModal("merch")} className="group relative">
                                <div className="w-64 h-64 bg-thermal-cold/20 border border-thermal-mid animate-pulse flex items-center justify-center">
                                    <ShoppingBag className="text-platinum w-12 h-12" />
                                </div>
                                <div className="absolute inset-0 bg-thermal-hot blur-2xl opacity-0 group-hover:opacity-20 transition-opacity" />
                            </button>
                        </section>

                        {/* SECCIÓN 4: FINAL */}
                        <section className="w-screen h-full flex justify-center items-center relative">
                            <h2 className="text-6xl text-platinum font-mono">FIN DE TRANSMISIÓN</h2>
                        </section>

                    </motion.div>

                    {/* --- LAYER 3: EL PERSONAJE (Estático en pantalla, el mundo se mueve) --- */}
                    <div className="absolute left-1/2 bottom-32 -translate-x-1/2 z-20 pointer-events-none">
                        {/* Simulación del personaje + Rastro Térmico básico */}
                        <motion.div
                            className="relative"
                            animate={{ y: [0, -10, 0] }} // Animación de caminar (bounce)
                            transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
                        >
                            {/* Rastro (Trail) */}
                            <div className="absolute top-1/2 left-[-40px] w-20 h-1 bg-gradient-to-l from-thermal-hot via-thermal-mid to-transparent blur-md" />
                            {/* Cuerpo del personaje */}
                            <AsciiWalker></AsciiWalker>
                        </motion.div>
                    </div>

                    {/* --- LAYER 4: UI FIJA (NAVBAR) --- */}
                    <nav className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-50 mix-blend-difference">
                        <span className="font-mono text-xs text-platinum">FV-SYSTEM v1.0</span>
                        <div className="flex gap-4">
                            {SECTIONS.map((sec) => (
                                <button key={sec.id} onClick={() => openModal(sec.id)} className="text-xs text-platinum/50 hover:text-platinum font-mono uppercase">
                                    {sec.title}
                                </button>
                            ))}
                        </div>
                    </nav>

                </div>
            </div>

            {/* --- LAYER 5: EL WIZARD (MODALS) --- */}
            <AnimatePresence>
                {activeModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md"
                        onClick={closeModal} // Cerrar al hacer click fuera
                    >
                        {/* Contenedor del Modal */}
                        <motion.div
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 100, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()} // Evitar cierre al clickear dentro
                            className="w-[80vw] h-[80vh] bg-black border border-platinum/20 relative overflow-hidden flex flex-col"
                        >
                            {/* Header del Modal */}
                            <div className="flex justify-between items-center p-6 border-b border-platinum/10 bg-thermal-cold/10">
                                <h2 className="text-4xl font-bold text-platinum uppercase tracking-widest">
                                    {SECTIONS.find(s => s.id === activeModal)?.title}
                                </h2>
                                <button onClick={closeModal} className="text-platinum hover:text-thermal-hot transition-colors">
                                    <X size={32} />
                                </button>
                            </div>

                            {/* Contenido Dinámico del Modal */}
                            <div className="flex-1 p-8 overflow-y-auto text-platinum font-mono">
                                {activeModal === "playlist" && (
                                    <div className="space-y-4">
                                        <p className="text-thermal-mid">LOADING AUDIO MODULE...</p>
                                        {/* Aquí iría tu integración de reproductor */}
                                        <div className="h-4 bg-gray-800 w-full animate-pulse rounded"></div>
                                        <div className="h-4 bg-gray-800 w-2/3 animate-pulse rounded"></div>
                                    </div>
                                )}
                                {activeModal === "merch" && (
                                    <div className="grid grid-cols-3 gap-4">
                                        <p className="col-span-3 text-thermal-mid">SCANNING INVENTORY...</p>
                                        {/* Placeholder de productos */}
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="aspect-square bg-white/5 border border-white/10 hover:border-thermal-core transition-colors" />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Footer Decorativo */}
                            <div className="h-2 w-full bg-gradient-to-r from-thermal-cold via-thermal-mid to-thermal-hot" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}