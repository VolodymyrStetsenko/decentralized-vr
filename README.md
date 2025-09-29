# DecentralizedVR

A federated, open-source virtual world platform that enables privacy-preserving, interoperable virtual experiences without centralized control.

## Overview

DecentralizedVR is a revolutionary virtual reality platform that puts users in control of their virtual experiences. Unlike traditional VR platforms that rely on centralized servers and proprietary technologies, DecentralizedVR uses a federated architecture that allows users to host their own virtual worlds while seamlessly connecting with others.

## Key Features

- **🌐 Federated Architecture**: Connect multiple self-hosted servers in a decentralized network
- **🔒 Privacy-First**: No central authority collecting your data - you control your information
- **🌍 WebXR Compatible**: Works in any modern browser with VR/AR support
- **🔗 Interoperable**: Open standards ensure compatibility across different implementations
- **🎮 Cross-Platform**: Supports VR headsets, desktop, and mobile devices
- **🛠️ Self-Hostable**: Run your own server or join existing communities
- **📱 Progressive Web App**: No installation required - works directly in your browser

## Technology Stack

### Client
- **WebXR**: Universal VR/AR support across devices
- **Three.js**: 3D graphics and rendering
- **libp2p**: Peer-to-peer networking and communication
- **Vite**: Fast development and building

### Server
- **Node.js**: Server runtime
- **Express**: Web framework
- **Socket.IO**: Real-time communication
- **libp2p**: Federated server networking

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern browser with WebXR support (Chrome, Firefox, Edge)
- HTTPS connection (required for WebXR)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/vstetsenko/decentralized-vr.git
cd decentralized-vr
```

2. Install dependencies:
```bash
npm run install:all
```

3. Start development servers:
```bash
npm run dev
```

4. Open your browser and navigate to `https://localhost:3000`

### Production Deployment

1. Build the project:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Architecture

DecentralizedVR uses a federated architecture where multiple servers can connect to form a larger virtual world network. Each server can host multiple virtual rooms, and users can seamlessly move between servers while maintaining their identity and assets.

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Server A      │◄──►│   Server B      │◄──►│   Server C      │
│                 │    │                 │    │                 │
│ ┌─────┐ ┌─────┐ │    │ ┌─────┐ ┌─────┐ │    │ ┌─────┐ ┌─────┐ │
│ │Room1│ │Room2│ │    │ │Room3│ │Room4│ │    │ │Room5│ │Room6│ │
│ └─────┘ └─────┘ │    │ └─────┘ └─────┘ │    │ └─────┘ └─────┘ │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        ▲                       ▲                       ▲
        │                       │                       │
   ┌─────────┐             ┌─────────┐             ┌─────────┐
   │ Users   │             │ Users   │             │ Users   │
   └─────────┘             └─────────┘             └─────────┘
```

## Usage

### Creating a Virtual Room

1. Click "Create Room" in the interface
2. Share the room ID with others
3. Users can join using the room ID

### Connecting to Other Servers

1. Click "Connect to Peer"
2. Enter the peer ID of another server
3. Explore federated virtual worlds

### VR Mode

1. Connect a WebXR-compatible VR headset
2. Click "Enter VR"
3. Use hand controllers to interact with the virtual world

## Development

### Project Structure

```
decentralized-vr/
├── client/                 # WebXR client application
│   ├── src/
│   │   ├── core/          # Core VR world management
│   │   ├── networking/    # P2P networking
│   │   ├── rendering/     # 3D rendering
│   │   └── ui/           # User interface
│   └── public/           # Static assets
├── server/                # Federated server
│   ├── src/
│   │   ├── federation/   # Server-to-server communication
│   │   ├── rooms/        # Room management
│   │   └── users/        # User management
│   └── index.js          # Server entry point
├── docs/                 # Documentation
└── tests/               # Test suites
```

### Running Tests

```bash
# Run all tests
npm test

# Run client tests
npm run client:test

# Run server tests
npm run server:test
```

### Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## Privacy & Security

DecentralizedVR is designed with privacy as a core principle:

- **No Central Data Collection**: Your data stays on your chosen server
- **End-to-End Encryption**: Communications are encrypted between peers
- **User-Controlled Identity**: You own and control your virtual identity
- **GDPR Compliant**: Built with European privacy standards in mind

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Roadmap

- [x] Basic WebXR client
- [x] Federated server architecture
- [x] Real-time communication
- [ ] Asset management system
- [ ] Advanced avatar customization
- [ ] Voice chat integration
- [ ] Mobile app support
- [ ] Blockchain integration for asset ownership

## Support

- **Documentation**: [docs/](docs/)
- **Issues**: [GitHub Issues](https://github.com/vstetsenko/decentralized-vr/issues)
- **Discussions**: [GitHub Discussions](https://github.com/vstetsenko/decentralized-vr/discussions)

## Acknowledgments

This project is developed as part of the NGI Zero Commons Fund initiative, supporting the development of open internet commons and digital sovereignty.

---

**Author**: Volodymyr Stetsenko  
**License**: MIT  
**Version**: 0.1.0

