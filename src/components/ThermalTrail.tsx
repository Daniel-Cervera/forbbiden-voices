"use client";

import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Cantidad de partículas en el rastro
const COUNT = 1000;

function Particles({ position }: { position: [number, number, number] }) {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    // Almacenamos datos de velocidad y "vida" de cada partícula
    const particlesData = useMemo(() => {
        return Array.from({ length: COUNT }, () => ({
            velocity: [Math.random() * 0.05 - 0.025, Math.random() * 0.05 - 0.025, Math.random() * 0.02 - 0.05],
            life: Math.random() * 100, // Para desfasar el inicio
        }));
    }, []);

    useFrame((state) => {
        if (!meshRef.current) return;

        particlesData.forEach((data, i) => {
            // 1. Reciclar partículas: Si la vida llega a 100, resetear al origen (posición del personaje)
            data.life += 1;
            if (data.life > 100) {
                data.life = 0;
                // Reiniciar en la posición del emisor con una ligera variación
                dummy.position.set(
                    position[0] + (Math.random() - 0.5) * 0.5,
                    position[1] + (Math.random() - 0.5) * 2, // Altura del personaje
                    position[2]
                );
            }

            // 2. Simulación de física (Aerodinámica simple)
            // Mover hacia atrás (relativo al avance) y añadir turbulencia sinusoidal
            dummy.position.x -= 0.05 + Math.sin(state.clock.elapsedTime + i) * 0.01; // Flujo hacia atrás
            dummy.position.y += Math.cos(state.clock.elapsedTime * 2 + i) * 0.02 * (data.life / 100); // Turbulencia vertical
            dummy.position.z += data.velocity[2]; // Ligera dispersión en profundidad

            // 3. Escala basada en la vida (se hacen más pequeñas al final)
            const scale = 1 - data.life / 120;
            dummy.scale.set(scale, scale, scale);

            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);

            // 4. Colores Térmicos (Basado en la "vida" o distancia al origen)
            // Rojo (joven) -> Azul (viejo)
            const color = new THREE.Color();
            // Un gradiente simple de HSL: Hue va de rojo (0) a azul (0.6)
            color.setHSL(data.life / 150, 1.0, 0.5);
            meshRef.current.setColorAt(i, color);
        });

        meshRef.current.instanceMatrix.needsUpdate = true;
        if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
            {/* La forma de la partícula (un pequeño plano cuadrado) */}
            <planeGeometry args={[0.1, 0.1]} />
            {/* Material básico que soporta colores por instancia */}
            <meshBasicMaterial transparent opacity={0.8} toneMapped={false} />
        </instancedMesh>
    );
}

// El componente contenedor que se usará en la app principal
export default function ThermalTrail() {
    return (
        // El Canvas debe estar detrás de todo (z-index negativo)
        <div className="fixed inset-0 -z-10 pointer-events-none">
            <Canvas camera={{ position: [0, 0, 10], fov: 50 }}>
                <color attach="background" args={["#000000"]} />
                {/* El emisor está en el centro (donde estará el personaje) */}
                <Particles position={[0, 0, 0]} />
            </Canvas>
        </div>
    );
}