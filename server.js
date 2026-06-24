const express = require('express');

const app = express();
const PORT = process.env.PORT || 5900;

app.use(express.json());

let vpnStatus = {
    connected: false,
    country: null,
    ip: null,
    connectedAt: null
};

const countries = [
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'DE', name: 'Germany' },
    { code: 'FR', name: 'France' },
    { code: 'NL', name: 'Netherlands' },
    { code: 'CA', name: 'Canada' },
    { code: 'JP', name: 'Japan' },
    { code: 'SG', name: 'Singapore' }
];

function generateIp() {
    return [
        Math.floor(Math.random() * 223) + 1,
        Math.floor(Math.random() * 255),
        Math.floor(Math.random() * 255),
        Math.floor(Math.random() * 255)
    ].join('.');
}

app.get('/api/list.json', (req, res) => {
    res.json({
        success: true,
        countries
    });
});

app.post('/api/connect.json', (req, res) => {
    const country = req.body.country;

    if (!country) {
        return res.status(400).json({
            success: false,
            message: 'country is required'
        });
    }

    const found = countries.find(
        c =>
            c.code.toLowerCase() === country.toLowerCase() ||
            c.name.toLowerCase() === country.toLowerCase()
    );

    if (!found) {
        return res.status(404).json({
            success: false,
            message: 'country not found'
        });
    }

    vpnStatus.connected = true;
    vpnStatus.country = found;
    vpnStatus.ip = generateIp();
    vpnStatus.connectedAt = Date.now();

    res.json({
        success: true,
        message: 'vpn connected',
        country: found,
        ip: vpnStatus.ip
    });
});

app.post('/api/disconnect.json', (req, res) => {
    vpnStatus.connected = false;
    vpnStatus.country = null;
    vpnStatus.ip = null;
    vpnStatus.connectedAt = null;

    res.json({
        success: true,
        message: 'vpn disconnected'
    });
});

app.get('/api/status.json', (req, res) => {
    res.json({
        success: true,
        status: vpnStatus
    });
});

app.get('/api/get-ip.json', (req, res) => {
    res.json({
        success: true,
        connected: vpnStatus.connected,
        ip: vpnStatus.ip
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`server running on http://127.0.0.1:${PORT}`);
});
