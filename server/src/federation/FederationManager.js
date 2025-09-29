/**
 * FederationManager - Handles server-to-server federation
 * Enables decentralized network of VR servers
 * 
 * @author Volodymyr Stetsenko
 */

import { createLibp2p } from 'libp2p';
import { tcp } from '@libp2p/tcp';
import { noise } from '@libp2p/noise';
import { mplex } from '@libp2p/mplex';
import { kadDHT } from '@libp2p/kad-dht';
import { bootstrap } from '@libp2p/bootstrap';

export class FederationManager {
    constructor() {
        this.node = null;
        this.peers = new Map();
        this.isInitialized = false;
        this.messageHandlers = new Map();
    }

    async init() {
        console.log('Initializing Federation Manager...');
        
        try {
            // Create libp2p node for server-to-server communication
            this.node = await createLibp2p({
                addresses: {
                    listen: ['/ip4/0.0.0.0/tcp/0']
                },
                transports: [tcp()],
                connectionEncryption: [noise()],
                streamMuxers: [mplex()],
                services: {
                    dht: kadDHT(),
                    bootstrap: bootstrap({
                        list: [
                            // Add bootstrap nodes here if available
                            // '/ip4/104.131.131.82/tcp/4001/p2p/QmaCpDMGvV2BGHeYERUEnRQAwe3N8SzbUtfsmvsqQLuvuJ'
                        ]
                    })
                }
            });

            // Setup event listeners
            this.setupEventListeners();
            
            // Setup protocol handlers
            this.setupProtocolHandlers();
            
            // Start the node
            await this.node.start();
            
            this.isInitialized = true;
            console.log('Federation Manager initialized. Peer ID:', this.node.peerId.toString());
            
        } catch (error) {
            console.error('Failed to initialize Federation Manager:', error);
            throw error;
        }
    }

    setupEventListeners() {
        // Peer connection events
        this.node.addEventListener('peer:connect', (event) => {
            const peerId = event.detail.toString();
            console.log('Server peer connected:', peerId);
            this.peers.set(peerId, { 
                id: peerId, 
                connected: true, 
                connectedAt: Date.now() 
            });
        });

        this.node.addEventListener('peer:disconnect', (event) => {
            const peerId = event.detail.toString();
            console.log('Server peer disconnected:', peerId);
            this.peers.delete(peerId);
        });
    }

    setupProtocolHandlers() {
        // Room synchronization protocol
        this.node.handle('/decentralized-vr/room-sync/1.0.0', ({ stream }) => {
            this.handleRoomSync(stream);
        });
        
        // User migration protocol
        this.node.handle('/decentralized-vr/user-migration/1.0.0', ({ stream }) => {
            this.handleUserMigration(stream);
        });
        
        // Federation discovery protocol
        this.node.handle('/decentralized-vr/discovery/1.0.0', ({ stream }) => {
            this.handleDiscovery(stream);
        });
    }

    async handleRoomSync(stream) {
        console.log('Handling room sync request');
        
        try {
            const decoder = new TextDecoder();
            const encoder = new TextEncoder();
            
            // Read incoming data
            const chunks = [];
            for await (const chunk of stream.source) {
                chunks.push(chunk.subarray());
            }
            
            const data = decoder.decode(new Uint8Array(chunks.flat()));
            const message = JSON.parse(data);
            
            // Process room sync message
            const response = await this.processRoomSync(message);
            
            // Send response
            const responseData = encoder.encode(JSON.stringify(response));
            await stream.sink([responseData]);
            
        } catch (error) {
            console.error('Error handling room sync:', error);
        }
    }

    async handleUserMigration(stream) {
        console.log('Handling user migration request');
        
        try {
            const decoder = new TextDecoder();
            const encoder = new TextEncoder();
            
            // Read incoming data
            const chunks = [];
            for await (const chunk of stream.source) {
                chunks.push(chunk.subarray());
            }
            
            const data = decoder.decode(new Uint8Array(chunks.flat()));
            const message = JSON.parse(data);
            
            // Process user migration
            const response = await this.processUserMigration(message);
            
            // Send response
            const responseData = encoder.encode(JSON.stringify(response));
            await stream.sink([responseData]);
            
        } catch (error) {
            console.error('Error handling user migration:', error);
        }
    }

    async handleDiscovery(stream) {
        console.log('Handling discovery request');
        
        try {
            const decoder = new TextDecoder();
            const encoder = new TextEncoder();
            
            // Read incoming data
            const chunks = [];
            for await (const chunk of stream.source) {
                chunks.push(chunk.subarray());
            }
            
            const data = decoder.decode(new Uint8Array(chunks.flat()));
            const message = JSON.parse(data);
            
            // Process discovery request
            const response = await this.processDiscovery(message);
            
            // Send response
            const responseData = encoder.encode(JSON.stringify(response));
            await stream.sink([responseData]);
            
        } catch (error) {
            console.error('Error handling discovery:', error);
        }
    }

    async processRoomSync(message) {
        // Handle room synchronization between servers
        console.log('Processing room sync:', message);
        
        return {
            type: 'room-sync-response',
            success: true,
            timestamp: Date.now()
        };
    }

    async processUserMigration(message) {
        // Handle user migration between servers
        console.log('Processing user migration:', message);
        
        return {
            type: 'user-migration-response',
            success: true,
            timestamp: Date.now()
        };
    }

    async processDiscovery(message) {
        // Handle server discovery requests
        console.log('Processing discovery:', message);
        
        return {
            type: 'discovery-response',
            serverId: this.node.peerId.toString(),
            serverInfo: {
                name: 'DecentralizedVR Server',
                version: '0.1.0',
                capabilities: ['webxr', 'federation', 'rooms'],
                publicRooms: [] // Add public rooms list here
            },
            timestamp: Date.now()
        };
    }

    async connectToPeer(peerId) {
        if (!this.isInitialized) {
            throw new Error('Federation Manager not initialized');
        }
        
        try {
            console.log('Connecting to federation peer:', peerId);
            
            // Dial the peer
            const connection = await this.node.dial(`/p2p/${peerId}`);
            
            console.log('Connected to federation peer:', peerId);
            return connection;
            
        } catch (error) {
            console.error('Failed to connect to federation peer:', error);
            throw error;
        }
    }

    async sendMessage(peerId, protocol, message) {
        try {
            const stream = await this.node.dialProtocol(peerId, protocol);
            const encoder = new TextEncoder();
            const data = encoder.encode(JSON.stringify(message));
            
            await stream.sink([data]);
            await stream.close();
            
        } catch (error) {
            console.error('Failed to send federation message:', error);
            throw error;
        }
    }

    async broadcastMessage(protocol, message) {
        const promises = [];
        
        for (const [peerId] of this.peers) {
            promises.push(this.sendMessage(peerId, protocol, message));
        }
        
        await Promise.allSettled(promises);
    }

    async discoverPeers() {
        console.log('Discovering federation peers...');
        
        try {
            // Use DHT to discover peers
            const peers = [];
            for await (const peer of this.node.services.dht.getClosestPeers(this.node.peerId.toBytes())) {
                peers.push(peer.toString());
            }
            
            console.log('Discovered peers:', peers);
            return peers;
            
        } catch (error) {
            console.error('Error discovering peers:', error);
            return [];
        }
    }

    getPeerId() {
        return this.node ? this.node.peerId.toString() : null;
    }

    getConnectedPeers() {
        return Array.from(this.peers.values());
    }

    isConnectedToPeer(peerId) {
        return this.peers.has(peerId);
    }

    async stop() {
        if (this.node) {
            await this.node.stop();
            this.isInitialized = false;
            console.log('Federation Manager stopped');
        }
    }
}

