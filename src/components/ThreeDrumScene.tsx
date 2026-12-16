"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

export type DrumPhase = "mixing" | "accelerating" | "slowmo";

interface ThreeDrumSceneProps {
  phase: DrumPhase;
  tierColor: string; // "#cd7f32" | "#e2e8f0" | "#ffd700"
  winningLabel: string;
  ticketNumbers?: string[];
}

function createTicketTexture(ticketNo: string, accentColor: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 136;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Rich gold/dark ticket background
    const bg = ctx.createLinearGradient(0, 0, 256, 136);
    bg.addColorStop(0, "#ffd700");
    bg.addColorStop(0.5, "#fff1a8");
    bg.addColorStop(1, "#f5b301");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 136);

    // Inner dark midnight ticket body
    ctx.fillStyle = "#080d1c";
    ctx.fillRect(8, 8, 240, 120);

    // Accent border
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 12, 232, 112);

    // Dashed perforation line
    ctx.strokeStyle = "rgba(255, 215, 0, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(16, 46);
    ctx.lineTo(240, 46);
    ctx.stroke();
    ctx.setLineDash([]);

    // Brand label
    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 14px monospace";
    ctx.textAlign = "center";
    ctx.fillText("SLRJ DIGITAL · 2027", 128, 34);

    // Ticket Number
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px monospace";
    ctx.fillText(ticketNo, 128, 86);

    ctx.fillStyle = "rgba(255, 215, 0, 0.8)";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("GOLDEN TICKET", 128, 110);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function ThreeDrumScene({
  phase,
  tierColor,
  winningLabel,
  ticketNumbers,
}: ThreeDrumSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<DrumPhase>(phase);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const spotLightRef = useRef<THREE.PointLight | null>(null);
  const heroTicketRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
    const cam = cameraRef.current;
    const spot = spotLightRef.current;
    const heroTicket = heroTicketRef.current;

    if (cam && phase === "accelerating") {
      gsap.to(cam.position, { z: 4.65, y: 0.45, duration: 2.6, ease: "power2.inOut" });
      if (spot) gsap.to(spot, { intensity: 8, duration: 2.2, yoyo: true, repeat: 1 });
    } else if (cam && phase === "slowmo") {
      gsap.to(cam.position, { z: 5.2, y: 1.15, duration: 1.2, ease: "power3.out" });
      if (heroTicket) {
        heroTicket.visible = true;
        heroTicket.position.set(0, 0.15, 0);
        heroTicket.rotation.set(0, 0, 0);
        gsap.fromTo(
          heroTicket.position,
          { y: 0.15 },
          { y: 3.15, duration: 1.6, ease: "power3.inOut" }
        );
        gsap.to(heroTicket.rotation, {
          y: Math.PI * 2,
          duration: 1.6,
          ease: "power2.out",
        });
      }
    } else if (cam && phase === "mixing") {
      gsap.to(cam.position, { z: 5.9, y: 0.3, duration: 0.8, ease: "power2.out" });
      if (heroTicket) {
        heroTicket.visible = false;
        heroTicket.position.set(0, 0, 0);
      }
    }
  }, [phase]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 5.9);
    cameraRef.current = camera;

    const ambient = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambient);

    const goldLight = new THREE.PointLight(0xffd700, 5.0, 22);
    goldLight.position.set(2.5, 3, 4);
    scene.add(goldLight);
    spotLightRef.current = goldLight;

    const violetLight = new THREE.PointLight(0xa63dff, 3.8, 22);
    violetLight.position.set(-3, -2, 3);
    scene.add(violetLight);

    // Glass Drum Group
    const drumGroup = new THREE.Group();
    scene.add(drumGroup);

    const drumRadius = 1.72;
    const glassGeo = new THREE.SphereGeometry(drumRadius, 40, 32);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d1736,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.65,
      side: THREE.DoubleSide,
    });
    drumGroup.add(new THREE.Mesh(glassGeo, glassMat));

    const ringGeo = new THREE.TorusGeometry(drumRadius + 0.02, 0.032, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x4a3500,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.rotation.y = Math.PI / 2;
    const ring3 = new THREE.Mesh(ringGeo, ringMat);
    ring3.rotation.x = Math.PI / 2;
    drumGroup.add(ring1, ring2, ring3);

    // Vertical extraction chute
    const tubeGeo = new THREE.CylinderGeometry(0.36, 0.36, 2.3, 24, 1, true);
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.05,
      side: THREE.DoubleSide,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    tube.position.set(0, drumRadius + 0.95, 0);
    scene.add(tube);

    // 3D Golden Ticket cards tumbling & mixing inside the drum
    const ticketGeo = new THREE.BoxGeometry(0.66, 0.35, 0.024);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.8,
      roughness: 0.25,
    });

    const poolNumbers =
      ticketNumbers && ticketNumbers.length >= 6
        ? ticketNumbers
        : Array.from({ length: 20 }, (_, i) => `SLRJ-2027-${String(i * 13 + 101).padStart(5, "0")}`);

    const textures: THREE.CanvasTexture[] = [];
    const materials: THREE.Material[] = [edgeMat];

    interface SimTicket {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      rotVel: THREE.Vector3;
    }
    const simTickets: SimTicket[] = [];

    const count = 20;
    for (let i = 0; i < count; i++) {
      const numLabel = poolNumbers[i % poolNumbers.length];
      const tex = createTicketTexture(numLabel, "#ffd700");
      textures.push(tex);
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.28,
        metalness: 0.35,
        emissive: new THREE.Color("#ffd700"),
        emissiveIntensity: 0.12,
      });
      materials.push(faceMat);

      const mesh = new THREE.Mesh(ticketGeo, [
        edgeMat,
        edgeMat,
        edgeMat,
        edgeMat,
        faceMat,
        faceMat,
      ]);
      mesh.position.set(
        (Math.random() - 0.5) * 1.9,
        (Math.random() - 0.5) * 1.9,
        (Math.random() - 0.5) * 1.9
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(mesh);

      simTickets.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.055,
          (Math.random() - 0.5) * 0.055,
          (Math.random() - 0.5) * 0.055
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.06,
          (Math.random() - 0.5) * 0.07,
          (Math.random() - 0.5) * 0.05
        ),
      });
    }

    // Winning Golden Ticket that shoots up the tube in slow-mo
    const heroTex = createTicketTexture(winningLabel, tierColor);
    textures.push(heroTex);
    const heroFaceMat = new THREE.MeshStandardMaterial({
      map: heroTex,
      roughness: 0.18,
      metalness: 0.45,
      emissive: new THREE.Color(tierColor),
      emissiveIntensity: 0.35,
    });
    materials.push(heroFaceMat);
    const heroTicket = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.41, 0.03), [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      heroFaceMat,
      heroFaceMat,
    ]);
    heroTicket.visible = false;
    scene.add(heroTicket);
    heroTicketRef.current = heroTicket;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const maxR = drumRadius - 0.42;

    const animate = () => {
      const p = phaseRef.current;
      const speed = p === "accelerating" ? 2.7 : p === "slowmo" ? 0.07 : 1.0;

      drumGroup.rotation.y += 0.014 * speed;
      drumGroup.rotation.x += 0.005 * speed;

      for (let i = 0; i < simTickets.length; i++) {
        const t = simTickets[i];
        t.mesh.position.addScaledVector(t.vel, speed);
        t.mesh.rotation.x += t.rotVel.x * speed;
        t.mesh.rotation.y += t.rotVel.y * speed;
        t.mesh.rotation.z += t.rotVel.z * speed;

        if (p === "accelerating") {
          t.vel.x += -t.mesh.position.z * 0.0025;
          t.vel.z += t.mesh.position.x * 0.0025;
          t.vel.clampLength(0.03, 0.14);
        }

        const len = t.mesh.position.length();
        if (len > maxR && len > 0) {
          const normal = t.mesh.position.clone().normalize();
          t.mesh.position.copy(normal.clone().multiplyScalar(maxR));
          t.vel.reflect(normal);
        }

        for (let j = i + 1; j < simTickets.length; j++) {
          const t2 = simTickets[j];
          const diff = t.mesh.position.clone().sub(t2.mesh.position);
          const dist = diff.length();
          if (dist < 0.48 && dist > 0.001) {
            const push = diff.normalize().multiplyScalar((0.48 - dist) * 0.45);
            t.mesh.position.add(push);
            t2.mesh.position.sub(push);
            const tmp = t.vel.clone();
            t.vel.copy(t2.vel);
            t2.vel.copy(tmp);
          }
        }
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      glassGeo.dispose();
      glassMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      tubeGeo.dispose();
      tubeMat.dispose();
      ticketGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [tierColor, winningLabel, ticketNumbers]);

  return <div ref={containerRef} className="h-[310px] w-full max-w-[460px] sm:h-[370px]" />;
}
