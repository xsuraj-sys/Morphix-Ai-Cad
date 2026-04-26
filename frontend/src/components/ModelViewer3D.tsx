'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Float, useGLTF, Environment, ContactShadows, Center, Grid, Lightformer, TransformControls } from '@react-three/drei';
import { Suspense, useState, useRef, useCallback, useEffect } from 'react';
import * as THREE from 'three';
import { useStore } from '../store/useStore';
import { RefreshCw, Download, Expand, Minimize, RotateCcw, Eye, Grid3x3, Loader2, Move, Maximize, MousePointer2, Camera, Ruler, Box } from 'lucide-react';

function LoadedModel({ url, onLoad, cadMode }: { url: string; onLoad?: (dims: { x: string; y: string; z: string }) => void, cadMode: boolean }) {
    const { scene } = useGLTF(url);

    useEffect(() => {
        // Calculate the physical dimensions of the bounding box
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        
        if (onLoad) {
            onLoad({
                x: size.x.toFixed(2),
                y: size.y.toFixed(2),
                z: size.z.toFixed(2),
            });
        }

        scene.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                
                // Store original material
                if (!mesh.userData.originalMaterial) {
                    mesh.userData.originalMaterial = mesh.material;
                }
                
                // Clean up old edges
                const oldEdges = mesh.children.filter(c => c.userData.isCadEdge);
                oldEdges.forEach(e => mesh.remove(e));
                
                // Also clean up old wireframes if any
                const oldWires = mesh.children.filter(c => c.userData.isCadWireframe);
                oldWires.forEach(w => mesh.remove(w));
                
                if (cadMode) {
                    // AutoCAD shaded look
                    mesh.material = new THREE.MeshStandardMaterial({
                        color: '#9095a0',
                        roughness: 0.5,
                        metalness: 0.3,
                        flatShading: true,
                        polygonOffset: true,
                        polygonOffsetFactor: 1,
                        polygonOffsetUnits: 1
                    });
                    
                    // AutoCAD wireframe / meshing look
                    const wireframeGeometry = new THREE.WireframeGeometry(mesh.geometry);
                    const wireframeMaterial = new THREE.LineBasicMaterial({ 
                        color: '#1a1a24', 
                        linewidth: 1,
                        transparent: true,
                        opacity: 0.6
                    });
                    const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
                    wireframe.userData.isCadWireframe = true;
                    mesh.add(wireframe);
                } else {
                    mesh.material = mesh.userData.originalMaterial;
                }
            }
        });
    }, [scene, url, onLoad, cadMode]);

    return <primitive object={scene} />;
}

function ViewerPlaceholder() {
    return (
        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.4}>
            <mesh>
                <icosahedronGeometry args={[1.2, 1]} />
                <meshStandardMaterial
                    wireframe
                    color="#4f46e5"
                    transparent
                    opacity={0.15}
                />
            </mesh>
            <mesh>
                <icosahedronGeometry args={[0.8, 2]} />
                <meshStandardMaterial
                    wireframe
                    color="#8b5cf6"
                    transparent
                    opacity={0.1}
                />
            </mesh>
        </Float>
    );
}

// Camera reset component
function CameraController({ viewTrigger, viewType }: { viewTrigger: number, viewType: string }) {
    const { camera, controls } = useThree();
    
    useEffect(() => {
        if (viewTrigger > 0) {
            const distance = 5.5; // Standard padding distance
            switch (viewType) {
                case 'top':
                    camera.position.set(0, distance, 0.01); // 0.01 offset prevents gimbal lock on exact Y axis
                    break;
                case 'bottom':
                    camera.position.set(0, -distance, 0.01);
                    break;
                case 'front':
                    camera.position.set(0, 0, distance);
                    break;
                case 'right': // Side
                    camera.position.set(distance, 0, 0);
                    break;
                default: // Reset / Default isometric-ish
                    camera.position.set(0, 0, 5);
            }
            
            camera.lookAt(0, 0, 0);
            
            if (controls) {
                (controls as any).target.set(0, 0, 0);
                (controls as any).update();
            }
        }
    }, [viewTrigger, viewType, camera, controls]);
    
    return null;
}

export default function ModelViewer3D() {
    const { currentJob, clearCurrentJob, setCurrentJob, setCurrentPrompt } = useStore();
    const [showGrid, setShowGrid] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [viewTrigger, setViewTrigger] = useState(0);
    const [cadMode, setCadMode] = useState(true);
    const [viewType, setViewType] = useState('default');
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [transformMode, setTransformMode] = useState<'translate' | 'rotate' | 'scale' | 'none'>('none');
    const [dimensions, setDimensions] = useState<{ x: string; y: string; z: string } | null>(null);
    const modelRef = useRef<THREE.Group>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const isCompleted = currentJob?.status === 'completed';

    const handleSetView = useCallback((type: string) => {
        setViewType(type);
        setViewTrigger(prev => prev + 1);
    }, []);

    const handleRegenerate = useCallback(() => {
        if (currentJob?.prompt) {
            const prompt = currentJob.prompt;
            clearCurrentJob();
            setCurrentPrompt(prompt);
        }
    }, [currentJob, clearCurrentJob, setCurrentPrompt]);

    const handleFullscreen = useCallback(() => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen().then(() => {
                setIsFullscreen(true);
            }).catch(() => { });
        } else {
            document.exitFullscreen().then(() => {
                setIsFullscreen(false);
            }).catch(() => { });
        }
    }, []);

    // Listen for fullscreen change
    useEffect(() => {
        const handler = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handler);
        return () => document.removeEventListener('fullscreenchange', handler);
    }, []);

    const handleExportClick = useCallback(() => {
        if (!currentJob?.id) return;
        const url = `${process.env.NEXT_PUBLIC_API_URL || ''}/models/${currentJob.id}.glb`;
        window.open(url, '_blank');
    }, [currentJob]);

    return (
        <div
            ref={containerRef}
            className={`w-full h-full relative group rounded-2xl overflow-hidden glass-card transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}
        >
            {/* Corner accents */}
            <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-indigo-500/20 rounded-tl-2xl z-10 pointer-events-none" />
            <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-indigo-500/20 rounded-tr-2xl z-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-indigo-500/20 rounded-bl-2xl z-10 pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-indigo-500/20 rounded-br-2xl z-10 pointer-events-none" />

            {/* Top label */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <div className="glassmorphism px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                        {isCompleted ? 'Model Preview' : '3D Viewport'}
                    </span>
                </div>
                {isModelLoading && (
                    <div className="glassmorphism px-3 py-1.5 rounded-lg flex items-center gap-2 animate-fade-in">
                        <Loader2 className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                        <span className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">Loading mesh...</span>
                    </div>
                )}
            </div>

            {/* Quick View Controls */}
            {isCompleted && (
                <div className="absolute top-16 left-4 z-20 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 glassmorphism p-1 rounded-xl shadow-lg border border-white/5">
                    {[
                        { id: 'top', label: 'Top' },
                        { id: 'bottom', label: 'Bot' },
                        { id: 'front', label: 'Front' },
                        { id: 'right', label: 'Side' },
                    ].map(view => (
                        <button
                            key={view.id}
                            onClick={() => handleSetView(view.id)}
                            className={`px-3 py-1.5 text-[10px] uppercase font-bold rounded-lg transition-all duration-200 active:scale-95 ${
                                viewType === view.id 
                                ? 'bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                                : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5 border border-transparent'
                            }`}
                            title={`${view.label} View`}
                        >
                            {view.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#08080a]/80 via-transparent to-transparent pointer-events-none z-10" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#08080a]/30 via-transparent to-transparent pointer-events-none z-10" />

            {/* Canvas */}
            <Canvas shadows={{ type: THREE.PCFShadowMap }} camera={{ position: [0, 0, 5], fov: 50 }}>
                <color attach="background" args={['#08080a']} />

                <Suspense fallback={null}>
                    <Environment resolution={512}>
                        {/* Custom studio lighting setup using Lightformers */}
                        <group rotation={[-Math.PI / 3, 0, 0]}>
                            <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} />
                            <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} />
                            <Lightformer intensity={2} rotation-y={-Math.PI / 2} position={[5, 1, -1]} scale={[10, 2, 1]} />
                        </group>
                    </Environment>

                    <ambientLight intensity={0.5} />
                    <spotLight position={[10, 10, 5]} angle={0.25} penumbra={1} intensity={2} castShadow />
                    <spotLight position={[-10, 10, -5]} angle={0.25} penumbra={1} intensity={1} color="#e0e7ff" />
                    <pointLight position={[0, 5, 0]} intensity={1.5} color="#a5b4fc" decay={2} distance={20} />

                    {isCompleted && currentJob?.modelUrl ? (
                        <group>
                            {transformMode !== 'none' && modelRef.current && (
                                <TransformControls mode={transformMode} object={modelRef.current} />
                            )}
                            <Float speed={transformMode === 'none' ? 1.5 : 0} rotationIntensity={transformMode === 'none' ? 0.25 : 0} floatIntensity={transformMode === 'none' ? 0.25 : 0}>
                                <Center>
                                    <group ref={modelRef}>
                                        <LoadedModel key={currentJob.modelUrl + (cadMode ? 'cad' : 'normal')} url={currentJob.modelUrl} onLoad={setDimensions} cadMode={cadMode} />
                                    </group>
                                </Center>
                            </Float>
                            <ContactShadows resolution={1024} scale={15} position={[0, -1.5, 0]} blur={2} opacity={0.8} far={6} color="#000000" />
                        </group>
                    ) : (
                        <group>
                            <Center>
                                <ViewerPlaceholder />
                            </Center>
                            <ContactShadows resolution={1024} scale={15} position={[0, -1.5, 0]} blur={2} opacity={0.8} far={6} color="#000000" />
                        </group>
                    )}

                    {showGrid && (
                        <Grid
                            position={[0, -1.51, 0]}
                            args={[20, 20]}
                            cellSize={1}
                            cellThickness={1}
                            cellColor="#1e1b4b"
                            sectionSize={5}
                            sectionThickness={1.5}
                            sectionColor="#3730a3"
                            fadeDistance={15}
                            fadeStrength={1.5}
                        />
                    )}

                    <CameraController viewTrigger={viewTrigger} viewType={viewType} />
                    <OrbitControls makeDefault autoRotate={isCompleted && transformMode === 'none'} autoRotateSpeed={0.8} />
                </Suspense>
            </Canvas>

            {/* Side toolbar */}
            <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {[
                    { icon: MousePointer2, label: 'Orbit View', active: transformMode === 'none', onClick: () => setTransformMode('none'), show: isCompleted },
                    { icon: Move, label: 'Translate', active: transformMode === 'translate', onClick: () => setTransformMode('translate'), show: isCompleted },
                    { icon: RefreshCw, label: 'Rotate Model', active: transformMode === 'rotate', onClick: () => setTransformMode('rotate'), show: isCompleted },
                    { icon: Maximize, label: 'Scale Model', active: transformMode === 'scale', onClick: () => setTransformMode('scale'), show: isCompleted },
                    { icon: Box, label: 'Toggle CAD View', active: cadMode, onClick: () => setCadMode(!cadMode), show: isCompleted },
                    { icon: Grid3x3, label: 'Toggle Grid', active: showGrid, onClick: () => setShowGrid(!showGrid), show: true },
                    { icon: Camera, label: 'Reset Camera', active: false, onClick: () => handleSetView('default'), show: true },
                ].filter(t => t.show).map((tool, idx) => (
                    <button
                        key={idx}
                        onClick={tool.onClick}
                        className={`p-2 rounded-xl transition-all duration-200 backdrop-blur-xl border active:scale-90 ${tool.active
                            ? 'bg-indigo-500/30 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                            : 'bg-black/40 border-white/10 text-zinc-400 hover:text-white hover:bg-black/60'
                            }`}
                        title={tool.label}
                    >
                        <tool.icon className="w-4 h-4" />
                    </button>
                ))}
            </div>

            {/* Bottom Toolbar */}
            {isCompleted && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 glassmorphism px-3 py-2 rounded-2xl animate-fade-in-up">
                    <button
                        onClick={() => handleSetView('default')}
                        className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-90"
                        title="Reset View"
                    >
                        <Camera className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleRegenerate}
                        className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-90"
                        title="Regenerate"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>

                    <div className="w-px h-6 bg-white/10 mx-0.5" />

                    <button
                        onClick={handleExportClick}
                        className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl text-white text-xs font-bold flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-indigo-500/25 active:scale-95 btn-glow"
                        title="Export"
                    >
                        <Download className="w-4 h-4" />
                        Export
                    </button>

                    <div className="w-px h-6 bg-white/10 mx-0.5" />

                    <button
                        onClick={handleFullscreen}
                        className="p-2.5 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-90"
                        title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                        {isFullscreen ? <Minimize className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
                    </button>
                </div>
            )}

            {/* Coordinates and Dimensions indicator */}
            <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {isCompleted && dimensions && (
                    <div className="glassmorphism backdrop-blur-xl bg-black/40 border border-white/10 px-3 py-2 rounded-xl flex flex-col gap-1.5 shadow-lg">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">
                            <Ruler className="w-3 h-3 text-indigo-400" /> Model Size (approx)
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-mono font-bold">
                            <span className="text-red-400 flex items-center gap-1"><span className="text-zinc-500 font-sans font-medium text-[9px]">W:</span> {dimensions.x}m</span>
                            <span className="text-green-400 flex items-center gap-1"><span className="text-zinc-500 font-sans font-medium text-[9px]">H:</span> {dimensions.y}m</span>
                            <span className="text-blue-400 flex items-center gap-1"><span className="text-zinc-500 font-sans font-medium text-[9px]">D:</span> {dimensions.z}m</span>
                        </div>
                    </div>
                )}
                
                <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold bg-black/20 px-2 py-1 rounded-md w-fit">
                    <span className="text-red-400">X-Axis</span>
                    <span className="text-zinc-600">|</span>
                    <span className="text-green-400">Y-Axis</span>
                    <span className="text-zinc-600">|</span>
                    <span className="text-blue-400">Z-Axis</span>
                </div>
            </div>
        </div>
    );
}
