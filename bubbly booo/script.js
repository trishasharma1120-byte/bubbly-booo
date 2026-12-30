
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* LOADING */

const progressBar = document.getElementById('progressBar');
const loader = document.getElementById('loader');

let progress = 0;

const loading = setInterval(() => {
    progress += 5;
    progressBar.style.width = progress + '%';

    if (progress >= 100) {
        clearInterval(loading);

        setTimeout(() => {
            loader.classList.add('fade');

            setTimeout(() => loader.remove(), 900);
        }, 300);
    }
}, 45);


/* COUNTDOWN */

function updateCountdown() {

    const target = new Date('2027-01-01T00:00:00').getTime();
    const now = Date.now();

    const difference = target - now;

    const display = document.getElementById('countdown');

    if (difference <= 0) {
        display.textContent = 'HAPPY NEW YEAR 2027 ✨';
        return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference % 86400000) / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    display.textContent =
        `${days}D ${hours}H ${minutes}M ${seconds}S`;
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* THREE JS WORLD */

const scene = new THREE.Scene();

scene.background = new THREE.Color('#93869e');
scene.fog = new THREE.Fog('#93869e', 18, 70);

const camera = new THREE.PerspectiveCamera(
    60,
    innerWidth / innerHeight,
    .1,
    100
);

camera.position.set(12, 10, 17);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

document.getElementById('scene').appendChild(renderer.domElement);


/* LIGHTING */

scene.add(new THREE.HemisphereLight(
    0xffeaf3,
    0x637457,
    2
));

const sunlight = new THREE.DirectionalLight('#ffe1bd', 3);

sunlight.position.set(-8, 15, 8);
sunlight.castShadow = true;

scene.add(sunlight);


/* BLOCK MATERIALS */

function material(color, emissive = null) {

    return new THREE.MeshStandardMaterial({
        color,
        ...(emissive ? {
            emissive,
            emissiveIntensity: .6
        } : {})
    });
}

const materials = {
    grass: material('#82a879'),
    dirt: material('#795b50'),
    pink: material('#f0a9c7'),
    blossom: material('#ffc6dd'),
    wood: material('#936c5d'),
    gold: material('#ffe0a0'),
    stone: material('#8b919a')
};

function block(x,y,z,mat,sx=1,sy=1,sz=1) {

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(sx,sy,sz),
        typeof mat === 'string' ? material(mat) : mat
    );

    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);

    return mesh;
}


/* ISLAND */

for(let x=-9; x<=9; x++) {

    for(let z=-8; z<=8; z++) {

        if(x*x/90 + z*z/65 < 1.1) {

            block(x,-.5,z,materials.grass);
            block(x,-1.5,z,materials.dirt);

        }
    }
}


/* STONE PATH */

for(let i=0; i<8; i++) {

    block(
        -1+i*.6,
        .05,
        5-i*.8,
        materials.stone,
        .85,.15,.85
    );

}


/* CHERRY BLOSSOM TREES */

function tree(x,z) {

    for(let y=0; y<4; y++) {

        block(
            x,y,z,
            materials.wood,
            .5,1,.5
        );

    }

    const positions = [
        [0,4,0],
        [1,4,0],
        [-1,4,0],
        [0,4,1],
        [0,4,-1],
        [1,5,0],
        [-1,5,0],
        [0,5,1],
        [0,5,-1],
        [0,6,0]
    ];

    positions.forEach(([dx,dy,dz],i) => {

        block(
            x+dx,
            dy,
            z+dz,
            i%3 ? materials.blossom : materials.pink
        );

    });

}

tree(-6,-3);
tree(6,-3);
tree(-7,4);
tree(7,5);


/* PINK BLOCK HOUSE */

for(let x=-5; x<=-2; x++) {

    for(let z=-4; z<=-1; z++) {

        block(x,0,z,materials.wood);
        block(x,1,z,materials.pink);
        block(x,2,z,materials.pink);
        block(x,3,z,materials.pink);

    }
}

block(-3.5,1.1,-.85,'#624453',.8,1.7,.15);
block(-4.5,2,-.85,materials.gold,.6,.6,.15);
block(-2.5,2,-.85,materials.gold,.6,.6,.15);


/* LANTERNS */

function lantern(x,z) {

    block(x,1,z,materials.wood,.15,2,.15);

    block(x,2.1,z,materials.gold,.5,.5,.5);

    const glow = new THREE.PointLight(
        '#ffca91',
        2,
        7
    );

    glow.position.set(x,2.2,z);
    scene.add(glow);

}

lantern(-1,2);
lantern(4,4);
lantern(-7,-1);
lantern(7,-5);


/* TWO MINECRAFT CHARACTERS */

function character(x,z,shirt,skin,hair) {

    const group = new THREE.Group();

    group.position.set(x,0,z);
    scene.add(group);

    function part(w,h,d,color,px,py,pz) {

        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w,h,d),
            material(color)
        );

        mesh.position.set(px,py,pz);
        mesh.castShadow = true;

        group.add(mesh);

        return mesh;
    }

    // Body and head
    part(.8,1,.5,shirt,0,1,0);
    part(.8,.8,.7,skin,0,2,0);
    part(.85,.2,.75,hair,0,2.45,0);

    // Eyes and smile
    part(.12,.12,.07,'#292334',-.2,2,.37);
    part(.12,.12,.07,'#292334',.2,2,.37);
    part(.25,.07,.06,'#b65e7d',0,1.78,.39);

    // Arms
    part(.3,.85,.35,shirt,-.55,1,0);
    part(.3,.85,.35,shirt,.55,1,0);

    // Legs
    part(.35,.7,.4,'#4e536b',-.22,.3,0);
    part(.35,.7,.4,'#4e536b',.22,.3,0);

    return group;
}

const player1 = character(
    -.8,1,'#f2a8c7','#edc29f','#44344b'
);

const player2 = character(
    .8,1,'#a1cdb0','#d5a27f','#45374e'
);


/* FLOATING PIXEL HEART */

const heart = new THREE.Group();

heart.position.set(0,5.5,-3);
scene.add(heart);

const heartMaterial = material('#ff85b5','#a92d66');

const heartPixels = [
    [-1,1],[0,1],[1,1],
    [-2,0],[-1,0],[0,0],[1,0],[2,0],
    [-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],
    [-1,-2],[0,-2],[1,-2],[0,-3]
];

heartPixels.forEach(([x,y]) => {

    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(.5,.5,.5),
        heartMaterial
    );

    cube.position.set(x*.5,y*.5,0);
    heart.add(cube);

});


/* TREASURE CHEST */

const chest = new THREE.Group();

chest.position.set(3,0,2);
scene.add(chest);

block(0,.45,0,materials.wood,1.6,.9,1.2).position.x = 3;
scene.remove(scene.children[scene.children.length-1]);

// Chest parts
const chestBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.6,.9,1.2),
    materials.wood
);

chestBase.position.set(3,.45,2);
scene.add(chestBase);

const lidPivot = new THREE.Group();
lidPivot.position.set(3,.9,2.6);
scene.add(lidPivot);

const chestLid = new THREE.Mesh(
    new THREE.BoxGeometry(1.6,.35,1.2),
    materials.pink
);

chestLid.position.set(0,.17,-.6);
lidPivot.add(chestLid);

const chestBand = new THREE.Mesh(
    new THREE.BoxGeometry(.2,1.1,1.25),
    materials.gold
);

chestBand.position.set(3,.55,2);
scene.add(chestBand);


// Diamond
const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(.5,0),
    new THREE.MeshStandardMaterial({
        color:'#8de9ff',
        emissive:'#249bd4',
        emissiveIntensity:1.3,
        metalness:.3,
        roughness:.2
    })
);

diamond.position.set(3,1.7,2);
diamond.visible = false;
scene.add(diamond);


/* FLOATING FLOWERS AND PARTICLES */

const particles = [];

for(let i=0; i<100; i++) {

    const p = new THREE.Mesh(
        new THREE.BoxGeometry(.09,.09,.09),
        i%2 ? materials.gold : materials.blossom
    );

    p.position.set(
        (Math.random()-.5)*20,
        Math.random()*9,
        (Math.random()-.5)*20
    );

    scene.add(p);

    particles.push(p);

}


/* FIREWORKS */

const fireworks = [];

function celebrate() {

    for(let i=0; i<75; i++) {

        const cube = new THREE.Mesh(
            new THREE.BoxGeometry(.12,.12,.12),
            material(i%2 ? '#ffafd0' : '#ffe0a0')
        );

        cube.position.set(
            (Math.random()-.5)*2,
            4+Math.random()*2,
            -2
        );

        scene.add(cube);

        fireworks.push({
            mesh:cube,
            vx:(Math.random()-.5)*.15,
            vy:Math.random()*.18,
            vz:(Math.random()-.5)*.15,
            life:100
        });

    }

}


/* CAMERA MOVEMENT */

let mouseX = 0;
let mouseY = 0;
let entered = false;

window.addEventListener('mousemove',e => {

    mouseX = (e.clientX/innerWidth-.5)*2;
    mouseY = (e.clientY/innerHeight-.5)*2;

});


/* UI ELEMENTS */

const welcome = document.getElementById('welcome');
const proposal = document.getElementById('proposal');
const accepted = document.getElementById('accepted');
const treasure = document.getElementById('treasure');
const letter = document.getElementById('letter');
const gallery = document.getElementById('gallery');


function show(element) {
    element.classList.remove('hidden');
}

function hide(element) {
    element.classList.add('hidden');
}


/* ENTER WORLD */

document.getElementById('startBtn').onclick = () => {

    entered = true;

    hide(welcome);
    show(proposal);

};


/* YES */

document.getElementById('yesBtn').onclick = () => {

    hide(proposal);
    show(accepted);

    celebrate();

};


/* EXPLORE FIRST */

document.getElementById('laterBtn').onclick = () => {

    hide(proposal);
    show(welcome);

};


/* TREASURE CHEST */

let chestOpened = false;

document.getElementById('chestBtn').onclick = () => {

    hide(accepted);
    show(treasure);

    chestOpened = true;

};


/* OPEN LETTER */

document.getElementById('letterBtn').onclick = () => {

    hide(treasure);
    show(letter);

};


/* BACK */

document.getElementById('backBtn').onclick = () => {

    hide(letter);
    show(treasure);

};


/* PHOTO GALLERY */

document.querySelectorAll('.photo-card img').forEach(img => {

    img.addEventListener('error', () => {

        img.style.display = 'none';

        img.parentElement.classList.add('empty');

    });

});

document.getElementById('galleryBtn').onclick = () => {

    hide(treasure);
    show(gallery);

};

document.getElementById('closeGallery').onclick = () => {

    hide(gallery);
    show(treasure);

};


/* MUSIC CONTROL */

const music = document.getElementById('music');
const musicBtn = document.getElementById('musicBtn');

let musicPlaying = false;

music.addEventListener('error', () => {

    musicPlaying = false;
    musicBtn.textContent = '♫ ADD MUSIC FILE';

});

musicBtn.onclick = async () => {

    if(musicPlaying) {

        music.pause();
        musicPlaying = false;
        musicBtn.textContent = '♫ MUSIC OFF';

    } else {

        try {

            await music.play();

            musicPlaying = true;
            musicBtn.textContent = '♫ MUSIC ON';

        } catch(error) {

            musicBtn.textContent = '♫ ADD MUSIC FILE';

            console.log('Music file is not available yet.');

        }

    }

};


/* ANIMATION LOOP */

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    // Floating heart
    heart.position.y = 5.5 + Math.sin(t)*.3;
    heart.rotation.y = Math.sin(t*.5)*.2;

    // Character movement
    player1.position.y = Math.abs(Math.sin(t*2))*.07;
    player2.position.y = Math.abs(Math.sin(t*2+1))*.07;

    // Floating particles
    particles.forEach(p => {

        p.position.y -= .008;

        if(p.position.y < 0) {
            p.position.y = 9;
        }

    });

    // Chest and diamond
    if(chestOpened) {

        lidPivot.rotation.x = THREE.MathUtils.lerp(
            lidPivot.rotation.x,
            -.9,
            .04
        );

        diamond.visible = true;
        diamond.position.y = 1.7 + Math.sin(t*2)*.2;
        diamond.rotation.y += .025;

    }

    // Fireworks
    for(let i=fireworks.length-1; i>=0; i--) {

        const f = fireworks[i];

        f.mesh.position.x += f.vx;
        f.mesh.position.y += f.vy;
        f.mesh.position.z += f.vz;

        f.vy -= .003;
        f.life--;

        if(f.life <= 0) {

            scene.remove(f.mesh);
            fireworks.splice(i,1);

        }

    }

    // Camera
    if(entered) {

        camera.position.x +=
            (4+mouseX*1.5-camera.position.x)*.015;

        camera.position.y +=
            (6-mouseY*.5-camera.position.y)*.015;

        camera.position.z +=
            (13-camera.position.z)*.015;

        camera.lookAt(0,2,0);

    } else {

        camera.position.x +=
            (12+mouseX-camera.position.x)*.02;

        camera.position.y +=
            (10-mouseY*.5-camera.position.y)*.02;

        camera.lookAt(0,1,0);

    }

    renderer.render(scene,camera);

}

animate();


/* RESPONSIVE */

window.addEventListener('resize',() => {

    camera.aspect = innerWidth/innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(innerWidth,innerHeight);

});
