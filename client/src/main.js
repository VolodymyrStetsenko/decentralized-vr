/**
 * DecentralizedVR Client
 * Main entry point for the WebXR virtual world client
 * 
 * @author Volodymyr Stetsenko
 * @license MIT
 */

import { VRWorld } from './core/VRWorld.js';
import { NetworkManager } from './networking/NetworkManager.js';
import { UIManager } from './ui/UIManager.js';

class DecentralizedVRClient {
    constructor() {
        this.world = null;
        this.network = null;
        this.ui = null;
        this.isInitialized = false;
    }

    async init() {
        try {
            console.log('Initializing DecentralizedVR Client...');
            
            // Initialize UI manager
            this.ui = new UIManager();
            await this.ui.init();
            
            // Initialize network manager
            this.network = new NetworkManager();
            await this.network.init();
            
            // Initialize VR world
            this.world = new VRWorld(this.network);
            await this.world.init();
            
            // Setup event listeners
            this.setupEventListeners();
            
            this.isInitialized = true;
            this.ui.setStatus('Ready - Click Enter VR to start');
            
            console.log('DecentralizedVR Client initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize DecentralizedVR Client:', error);
            this.ui.setStatus('Initialization failed: ' + error.message);
        }
    }

    setupEventListeners() {
        // VR entry
        document.getElementById('enterVR').addEventListener('click', () => {
            this.enterVR();
        });
        
        // Peer connection
        document.getElementById('connectPeer').addEventListener('click', () => {
            this.connectToPeer();
        });
        
        // Room creation
        document.getElementById('createRoom').addEventListener('click', () => {
            this.createRoom();
        });
        
        // Network events
        this.network.on('peerConnected', (peerId) => {
            this.ui.setStatus(`Connected to peer: ${peerId}`);
        });
        
        this.network.on('peerDisconnected', (peerId) => {
            this.ui.setStatus(`Peer disconnected: ${peerId}`);
        });
        
        // World events
        this.world.on('userJoined', (user) => {
            console.log('User joined:', user);
        });
        
        this.world.on('userLeft', (user) => {
            console.log('User left:', user);
        });
    }

    async enterVR() {
        if (!this.isInitialized) {
            console.warn('Client not initialized');
            return;
        }
        
        try {
            await this.world.enterVR();
            this.ui.setStatus('VR session active');
        } catch (error) {
            console.error('Failed to enter VR:', error);
            this.ui.setStatus('VR not supported or failed to start');
        }
    }

    async connectToPeer() {
        if (!this.isInitialized) {
            console.warn('Client not initialized');
            return;
        }
        
        const peerId = prompt('Enter peer ID to connect:');
        if (peerId) {
            try {
                await this.network.connectToPeer(peerId);
                this.ui.setStatus(`Connecting to ${peerId}...`);
            } catch (error) {
                console.error('Failed to connect to peer:', error);
                this.ui.setStatus('Failed to connect to peer');
            }
        }
    }

    async createRoom() {
        if (!this.isInitialized) {
            console.warn('Client not initialized');
            return;
        }
        
        try {
            const roomId = await this.network.createRoom();
            this.ui.setStatus(`Room created: ${roomId}`);
            console.log('Share this room ID with others:', roomId);
        } catch (error) {
            console.error('Failed to create room:', error);
            this.ui.setStatus('Failed to create room');
        }
    }
}

// Initialize the client when the page loads
window.addEventListener('load', async () => {
    const client = new DecentralizedVRClient();
    await client.init();
    
    // Hide loading screen
    document.getElementById('loading').style.display = 'none';
    document.getElementById('ui').style.display = 'block';
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (window.client && window.client.network) {
        window.client.network.disconnect();
    }
});

