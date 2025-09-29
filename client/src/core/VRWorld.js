/**
 * VRWorld - Core virtual world management
 * Handles WebXR session, 3D scene, and user interactions
 * 
 * @author Volodymyr Stetsenko
 */

import * as THREE from 'three';
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js';
import { XRControllerModelFactory } from 'three/examples/jsm/webxr/XRControllerModelFactory.js';

export class VRWorld extends EventTarget {
    constructor(networkManager) {
        super();
        this.network = networkManager;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controllers = [];
        this.users = new Map();
        this.isVRActive = false;
        this.clock = new THREE.Clock();
    }

    async init() {
        console.log('Initializing VR World...');
        
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x505050);
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 1.6, 3);
        
        // Create renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.xr.enabled = true;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        document.body.appendChild(this.renderer.domElement);
        
        // Setup lighting
        this.setupLighting();
        
        // Create environment
        this.createEnvironment();
        
        // Setup VR controllers
        this.setupVRControllers();
        
        // Setup resize handler
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Start render loop
        this.renderer.setAnimationLoop(() => this.render());
        
        console.log('VR World initialized');
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        this.scene.add(directionalLight);
    }

    createEnvironment() {
        // Ground plane
        const groundGeometry = new THREE.PlaneGeometry(20, 20);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x00aa00,
            side: THREE.DoubleSide 
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Some basic objects
        this.createBasicObjects();
        
        // Skybox
        this.createSkybox();
    }

    createBasicObjects() {
        // Cube
        const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
        const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
        cube.position.set(-2, 0.5, -2);
        cube.castShadow = true;
        this.scene.add(cube);
        
        // Sphere
        const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
        const sphereMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff });
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        sphere.position.set(2, 0.5, -2);
        sphere.castShadow = true;
        this.scene.add(sphere);
        
        // Cylinder
        const cylinderGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 32);
        const cylinderMaterial = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
        const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
        cylinder.position.set(0, 1, -4);
        cylinder.castShadow = true;
        this.scene.add(cylinder);
    }

    createSkybox() {
        const skyGeometry = new THREE.SphereGeometry(100, 32, 32);
        const skyMaterial = new THREE.MeshBasicMaterial({
            color: 0x87CEEB,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(sky);
    }

    setupVRControllers() {
        const controllerModelFactory = new XRControllerModelFactory();
        
        // Controller 1
        const controller1 = this.renderer.xr.getController(0);
        controller1.addEventListener('selectstart', () => this.onSelectStart(controller1));
        controller1.addEventListener('selectend', () => this.onSelectEnd(controller1));
        this.scene.add(controller1);
        
        const controllerGrip1 = this.renderer.xr.getControllerGrip(0);
        controllerGrip1.add(controllerModelFactory.createControllerModel(controllerGrip1));
        this.scene.add(controllerGrip1);
        
        // Controller 2
        const controller2 = this.renderer.xr.getController(1);
        controller2.addEventListener('selectstart', () => this.onSelectStart(controller2));
        controller2.addEventListener('selectend', () => this.onSelectEnd(controller2));
        this.scene.add(controller2);
        
        const controllerGrip2 = this.renderer.xr.getControllerGrip(1);
        controllerGrip2.add(controllerModelFactory.createControllerModel(controllerGrip2));
        this.scene.add(controllerGrip2);
        
        this.controllers = [controller1, controller2];
        
        // Add ray visualization
        this.addControllerRays();
    }

    addControllerRays() {
        const geometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 0, -1)
        ]);
        
        const material = new THREE.LineBasicMaterial({ color: 0xffffff });
        
        this.controllers.forEach(controller => {
            const line = new THREE.Line(geometry, material);
            line.name = 'ray';
            line.scale.z = 5;
            controller.add(line);
        });
    }

    onSelectStart(controller) {
        console.log('Controller select start');
        // Handle controller selection
    }

    onSelectEnd(controller) {
        console.log('Controller select end');
        // Handle controller selection end
    }

    async enterVR() {
        if (!this.renderer.xr.isPresenting) {
            try {
                await this.renderer.xr.getSession();
                this.isVRActive = true;
                this.dispatchEvent(new CustomEvent('vrEntered'));
            } catch (error) {
                throw new Error('WebXR not supported or failed to start VR session');
            }
        }
    }

    exitVR() {
        if (this.renderer.xr.isPresenting) {
            this.renderer.xr.getSession().end();
            this.isVRActive = false;
            this.dispatchEvent(new CustomEvent('vrExited'));
        }
    }

    addUser(userId, userData) {
        console.log('Adding user:', userId, userData);
        
        // Create user avatar
        const avatar = this.createAvatar(userData);
        avatar.userData.userId = userId;
        
        this.users.set(userId, avatar);
        this.scene.add(avatar);
        
        this.dispatchEvent(new CustomEvent('userJoined', { detail: { userId, userData } }));
    }

    removeUser(userId) {
        const avatar = this.users.get(userId);
        if (avatar) {
            this.scene.remove(avatar);
            this.users.delete(userId);
            this.dispatchEvent(new CustomEvent('userLeft', { detail: { userId } }));
        }
    }

    createAvatar(userData) {
        const group = new THREE.Group();
        
        // Head
        const headGeometry = new THREE.SphereGeometry(0.1, 16, 16);
        const headMaterial = new THREE.MeshLambertMaterial({ color: 0xffdbac });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.7;
        group.add(head);
        
        // Body
        const bodyGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.6, 16);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x4169e1 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1.2;
        group.add(body);
        
        return group;
    }

    updateUserPosition(userId, position, rotation) {
        const avatar = this.users.get(userId);
        if (avatar) {
            avatar.position.copy(position);
            avatar.rotation.copy(rotation);
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    render() {
        const delta = this.clock.getDelta();
        
        // Update animations and physics here
        
        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        // Clean up resources
        this.scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(material => material.dispose());
                } else {
                    object.material.dispose();
                }
            }
        });
    }
}

