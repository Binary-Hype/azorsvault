import * as THREE from 'three';
import { bookshelves, brushedSteel, cardBack, cardFace, glow, lightShaft, masonry, random } from './textures';

const DOOR_HEIGHT = 5.1;
const DOOR_RADIUS = 3.7;
const CHAMBER_Z = -19;

/** The seal is drawn on a 168-unit square, like seal.blade.php. */
const UNIT = DOOR_RADIUS / 84;
const sealX = (x) => (x - 84) * UNIT;
const sealY = (y) => (77 - y) * UNIT;

const stone = (repeatX, repeatY, rows = 6, columns = 4, brightness = 88) => {
    const map = masonry(rows, columns, brightness, repeatX, repeatY);

    return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 5, roughness: 0.82, metalness: 0.05 });
};

const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);

    return mesh;
};

const buildHall = (scene, floorMap, columnStone) => {
    const floor = new THREE.MeshStandardMaterial({ map: floorMap, bumpMap: floorMap, bumpScale: 3, roughness: 0.38, metalness: 0.25 });
    add(scene, new THREE.PlaneGeometry(14, 44), floor, 0, 0, 18).rotation.x = -Math.PI / 2;

    const sideStone = stone(8, 2.2);
    for (const side of [-1, 1]) {
        add(scene, new THREE.PlaneGeometry(44, 14), sideStone, side * 6.9, 7, 18).rotation.y = -side * Math.PI / 2;
    }

    /* The end wall, with a round opening for the door. */
    const wall = new THREE.Shape([[-7, 0], [7, 0], [7, 14], [-7, 14]].map(([x, y]) => new THREE.Vector2(x, y)));
    const opening = new THREE.Path();
    opening.absarc(0, DOOR_HEIGHT, DOOR_RADIUS + 0.08, 0, Math.PI * 2);
    wall.holes.push(opening);

    const wallStone = stone(0.16, 0.16, 6, 4, 96);
    add(scene, new THREE.ExtrudeGeometry(wall, { depth: 1.2, bevelEnabled: false, curveSegments: 64 }), wallStone, 0, 0, -1.2);
    add(scene, new THREE.TorusGeometry(DOOR_RADIUS + 0.42, 0.3, 14, 90), stone(20, 1, 4, 2, 120), 0, DOOR_HEIGHT, 0.02);

    for (let i = 0; i < 26; i++) {
        const angle = i / 26 * Math.PI * 2;
        const radius = DOOR_RADIUS + 1.02;
        add(scene, new THREE.BoxGeometry(0.72, 0.62, 0.5), wallStone, Math.cos(angle) * radius, DOOR_HEIGHT + Math.sin(angle) * radius, 0.06).rotation.z = angle;
    }

    const stepStone = stone(3, 0.3, 2, 4, 100);
    for (let i = 0; i < 5; i++) {
        add(scene, new THREE.BoxGeometry(9.4 - i * 0.6, 0.28, 3.4 - i * 0.62), stepStone, 0, 0.14 + i * 0.28, 1.7 - i * 0.31);
    }

    const ribStone = stone(6, 0.4, 2, 3, 100);
    for (let i = 0; i < 7; i++) {
        const z = 3.4 + i * 4.6;
        const point = (x, y) => new THREE.Vector3(x, y, z);
        const arch = new THREE.CurvePath();
        arch.add(new THREE.QuadraticBezierCurve3(point(-5.6, 7.6), point(-5.2, 11.6), point(0, 13.4)));
        arch.add(new THREE.QuadraticBezierCurve3(point(0, 13.4), point(5.2, 11.6), point(5.6, 7.6)));
        add(scene, new THREE.TubeGeometry(arch, 40, 0.3, 8), ribStone);

        for (const side of [-1, 1]) {
            const x = side * 5.6;
            add(scene, new THREE.CylinderGeometry(0.42, 0.42, 6.8, 12), columnStone, x, 4, z);
            for (const [dx, dz] of [[0.3, 0.35], [-0.3, 0.35], [0.3, -0.35], [-0.3, -0.35]]) {
                add(scene, new THREE.CylinderGeometry(0.17, 0.17, 6.8, 8), columnStone, x + dx, 4, z + dz);
            }
            add(scene, new THREE.CylinderGeometry(0.62, 0.9, 0.6, 8), columnStone, x, 0.3, z);
            add(scene, new THREE.CylinderGeometry(0.95, 0.5, 0.6, 8), columnStone, x, 7.5, z);
        }
    }
};

/** The door is the seal itself: its rings are the lock. */
const buildDoor = (scene, gold, mana) => {
    const hinge = new THREE.Group();
    hinge.position.set(-DOOR_RADIUS, DOOR_HEIGHT, 0);
    scene.add(hinge);

    const door = new THREE.Group();
    door.position.x = DOOR_RADIUS;
    hinge.add(door);

    const steelMap = brushedSteel();
    const steel = new THREE.MeshStandardMaterial({ map: steelMap, bumpMap: steelMap, bumpScale: 2, metalness: 0.45, roughness: 0.45 });
    const rim = new THREE.MeshStandardMaterial({ color: '#5b4a22', metalness: 0.8, roughness: 0.4 });
    add(door, new THREE.CylinderGeometry(DOOR_RADIUS, DOOR_RADIUS, 0.9, 96), [rim, steel, steel], 0, 0, -0.45).rotation.x = Math.PI / 2;

    const rings = new THREE.Group();
    const dots = new THREE.Group();
    door.add(rings, dots);

    add(rings, new THREE.TorusGeometry(80 * UNIT, 0.075, 12, 128), gold, 0, 0, 0.05);
    add(rings, new THREE.TorusGeometry(72 * UNIT, 0.032, 12, 128), gold, 0, 0, 0.05);
    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        add(rings, new THREE.BoxGeometry(11 * UNIT, 0.09, 0.12), gold, Math.cos(angle) * 75 * UNIT, Math.sin(angle) * 75 * UNIT, 0.07).rotation.z = angle;
    }

    const dot = new THREE.MeshBasicMaterial({ color: '#7cc4ff' });
    for (let i = 0; i < 36; i++) {
        const angle = i / 36 * Math.PI * 2;
        add(dots, new THREE.SphereGeometry(0.034, 8, 8), dot, Math.cos(angle) * 56 * UNIT, Math.sin(angle) * 56 * UNIT, 0.05);
    }

    for (let i = 0; i < 16; i++) {
        const angle = (i + 0.5) / 16 * Math.PI * 2;
        const radius = DOOR_RADIUS - 0.1;
        add(door, new THREE.CylinderGeometry(0.2, 0.2, 0.7, 10), gold, Math.cos(angle) * radius, Math.sin(angle) * radius, -0.5).rotation.z = angle - Math.PI / 2;
    }

    const drop = new THREE.Shape();
    drop.moveTo(sealX(84), sealY(30));
    drop.bezierCurveTo(sealX(68), sealY(60), sealX(56), sealY(72), sealX(56), sealY(88));
    drop.absarc(0, sealY(88), 28 * UNIT, Math.PI, Math.PI * 2);
    drop.bezierCurveTo(sealX(112), sealY(72), sealX(100), sealY(60), sealX(84), sealY(30));
    add(door, new THREE.ExtrudeGeometry(drop, {
        depth: 0.14, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 6, curveSegments: 32,
    }), mana, 0, 0, 0.05);

    const shine = new THREE.CatmullRomCurve3([[70, 84], [71, 92], [75, 101], [84, 106]].map(([x, y]) => new THREE.Vector3(sealX(x), sealY(y), 0.36)));
    add(door, new THREE.TubeGeometry(shine, 20, 0.045, 8), new THREE.MeshBasicMaterial({ color: '#dff0ff' }));

    return { hinge, rings, dots };
};

/** Behind the door: a round library, a well of cards and the living drop. */
const buildChamber = (scene, floorMap, columnStone, gold, mana, compact) => {
    const chamber = new THREE.Group();
    chamber.position.z = CHAMBER_Z;
    scene.add(chamber);

    const books = bookshelves();
    add(chamber, new THREE.CylinderGeometry(16, 16, 60, 72, 1, true), new THREE.MeshStandardMaterial({
        map: books, side: THREE.BackSide, roughness: 0.8, emissive: '#ffffff', emissiveMap: books, emissiveIntensity: 0.16,
    }), 0, 24, 0);
    add(chamber, new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ map: floorMap, roughness: 0.3, metalness: 0.3 }), 0, 0.01, 0).rotation.x = -Math.PI / 2;

    const cards = new THREE.Group();
    chamber.add(cards);

    const cardShape = new THREE.PlaneGeometry(0.95, 1.32);
    const placement = new THREE.Object3D();
    const cardCount = compact ? 260 : 480;
    const cardMaps = [cardBack(), cardFace('#1d4a7a'), cardFace('#7a5a1c'), cardFace('#28466a')];

    cardMaps.forEach((map, set) => {
        const swarm = new THREE.InstancedMesh(cardShape, new THREE.MeshStandardMaterial({
            map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.1, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.6,
        }), cardCount);

        for (let i = 0; i < cardCount; i++) {
            /* Odd cards circle the drop, even ones drift along the shelves. */
            const inner = i % 2 === 1;
            const progress = (i + set / 4) / cardCount;
            const angle = progress * Math.PI * (inner ? 14 : 26) + (i % 3) * Math.PI * 2 / 3 + random() * 0.5;
            const radius = inner ? 3.6 + random() * 2.2 : 13.6 + random() * 1.8;

            placement.position.set(Math.cos(angle) * radius, (inner ? 8 : 1) + progress * 42 + random() * 1.6, Math.sin(angle) * radius);
            placement.rotation.set((random() - 0.5) * 0.8, -angle + Math.PI / 2 + (random() - 0.5) * 1.1, (random() - 0.5) * 0.7);
            placement.scale.setScalar(0.75 + random() * 0.7);
            placement.updateMatrix();
            swarm.setMatrixAt(i, placement.matrix);
        }

        swarm.frustumCulled = false;
        cards.add(swarm);
    });

    add(chamber, new THREE.CylinderGeometry(2, 2.6, 0.5, 8), columnStone, 0, 0.25, 0);
    add(chamber, new THREE.CylinderGeometry(1.1, 1.5, 1.1, 8), columnStone, 0, 1, 0);
    add(chamber, new THREE.TorusGeometry(1.25, 0.07, 10, 64), gold, 0, 1.6, 0).rotation.x = Math.PI / 2;

    const profile = Array.from({ length: 41 }, (_, i) => {
        const angle = i / 40 * Math.PI;

        return new THREE.Vector2(Math.sin(angle) * Math.sin(angle / 2) ** 1.6 * 1.05, Math.cos(angle) * 1.35);
    });
    const heartMaterial = mana.clone();
    heartMaterial.emissiveIntensity = 0.45;
    const heart = add(chamber, new THREE.LatheGeometry(profile, 48), heartMaterial, 0, 3.7, 0);

    const shaft = new THREE.MeshBasicMaterial({
        map: lightShaft(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.2, fog: false,
    });
    for (let i = 0; i < 3; i++) {
        add(chamber, new THREE.PlaneGeometry(4.6, 50), shaft, 0, 26, 0).rotation.y = i * Math.PI / 3;
    }

    return { cards, heart };
};

const buildCandles = (scene, glowMap) => {
    const candles = [];
    for (let i = 0; i < 64; i++) {
        const side = i % 2 ? 1 : -1;
        const z = 1.6 + random() * 22;
        candles.push([side * (4.2 + random() * 0.9), 0, z, 0.25 + random() * 0.7]);
    }
    for (let i = 0; i < 10; i++) {
        const side = i % 2 ? 1 : -1;
        candles.push([side * (3.1 + random() * 1.3), 0.28 + (i % 3) * 0.02, 2.6 + random() * 0.5, 0.3 + random() * 0.5]);
    }
    for (let i = 0; i < 26; i++) {
        const angle = i / 26 * Math.PI * 2;
        candles.push([Math.cos(angle) * 3.4, 0, CHAMBER_Z + Math.sin(angle) * 3.4, 0.2 + random() * 0.4]);
    }

    const wax = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.09, 0.1, 1, 8),
        new THREE.MeshStandardMaterial({ color: '#eadfc0', emissive: '#8a5a20', emissiveIntensity: 0.5 }),
        candles.length,
    );
    const fire = new THREE.SpriteMaterial({ map: glowMap, color: '#ffca70', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    const placement = new THREE.Object3D();

    const flames = candles.map(([x, y, z, height], i) => {
        placement.position.set(x, y + height / 2, z);
        placement.scale.set(1, height, 1);
        placement.updateMatrix();
        wax.setMatrixAt(i, placement.matrix);

        const flame = new THREE.Sprite(fire);
        flame.position.set(x, y + height + 0.12, z);
        flame.scale.set(0.34, 0.6, 1);
        scene.add(flame);

        return flame;
    });

    wax.frustumCulled = false;
    scene.add(wax);

    return flames;
};

const buildDust = (scene, glowMap) => {
    const positions = new Float32Array(700 * 3);
    for (let i = 0; i < positions.length; i += 3) {
        positions[i] = (random() - 0.5) * 13;
        positions[i + 1] = random() * 13;
        positions[i + 2] = -32 + random() * 56;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dust = new THREE.Points(geometry, new THREE.PointsMaterial({
        map: glowMap, color: '#ffe2a8', size: 0.09, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    scene.add(dust);

    return dust;
};

const buildLights = (scene) => {
    const light = (color, intensity, distance, x, y, z) => {
        const point = new THREE.PointLight(color, intensity, distance, 1.6);
        point.position.set(x, y, z);
        scene.add(point);

        return point;
    };

    scene.add(new THREE.HemisphereLight('#5c7fc0', '#1c1408', 0.5));
    light('#8fcbff', 70, 50, 0, 22, CHAMBER_Z);
    light('#ffb860', 30, 20, 0, 2, -13);

    return {
        candles: [
            light('#ffa646', 30, 13, -4, 2.2, 3.2),
            light('#ffa646', 30, 13, 4, 2.2, 3.2),
            light('#ff9a38', 20, 13, -4.2, 1.8, 11),
            light('#ff9a38', 20, 13, 4.2, 1.8, 11),
        ],
        hall: light('#9fd0ff', 46, 20, 0, 8.5, 8),
        chamber: light('#7cc4ff', 20, 46, 0, 5, CHAMBER_Z),
    };
};

/** Builds the whole vault and returns the parts that move. */
export const buildVault = ({ compact }) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04081a');
    scene.fog = new THREE.FogExp2('#071026', 0.03);

    const gold = new THREE.MeshStandardMaterial({ color: '#d9b25a', metalness: 0.75, roughness: 0.32, emissive: '#6b4a10', emissiveIntensity: 0.45 });
    const mana = new THREE.MeshStandardMaterial({ color: '#7cc4ff', emissive: '#2f8ae0', emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.1 });
    const columnStone = stone(2, 3, 8, 3, 92);
    const floorMap = masonry(8, 8, 70, 3, 9);
    const glowMap = glow();

    buildHall(scene, floorMap, columnStone);

    return {
        scene,
        door: buildDoor(scene, gold, mana),
        ...buildChamber(scene, floorMap, columnStone, gold, mana, compact),
        flames: buildCandles(scene, glowMap),
        dust: buildDust(scene, glowMap),
        lights: buildLights(scene),
    };
};
