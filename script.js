import { SubnetCalculator } from './calculator.js';

const calculator = new SubnetCalculator();

// DOM Elements
const ipInput = document.getElementById('ip-address');
const cidrInput = document.getElementById('cidr-mask');
const cidrSlider = document.getElementById('cidr-slider');
const cidrDisplay = document.getElementById('cidr-display');
const subnetMaskDisplay = document.getElementById('subnet-mask');

// Results DOM Elements
const resNetwork = document.getElementById('res-network');
const resBroadcast = document.getElementById('res-broadcast');
const resMask = document.getElementById('res-mask');
const resHosts = document.getElementById('res-hosts');
const resRange = document.getElementById('res-range');
const resBinMask = document.getElementById('res-bin-mask');
const resType = document.getElementById('res-type');

function updateCalculator() {
    const ip = ipInput.value.trim();
    const cidr = parseInt(cidrInput.value, 10);

    // Sync slider and number input
    cidrSlider.value = cidr;
    cidrDisplay.innerText = cidr;

    // Validate IP
    if (!isValidIp(ip)) {
        // Optional: show error state
        return;
    }

    try {
        const result = calculator.calculate(ip, cidr);
        updateUI(result);
    } catch (e) {
        console.error("Calculation error", e);
    }
}

function updateUI(data) {
    resNetwork.textContent = data.networkAddress;
    resBroadcast.textContent = data.broadcastAddress;
    resMask.textContent = data.maskString;
    subnetMaskDisplay.value = data.maskString;

    // Formatting hosts with commas
    resHosts.textContent = data.usableHosts.toLocaleString();

    if (data.usableHosts > 0) {
        resRange.textContent = `${data.firstHost} - ${data.lastHost}`;
    } else {
        resRange.textContent = "N/A";
    }

    resBinMask.textContent = data.maskBinary;

    // Determine Class (Simple Basic Check)
    const firstOctet = parseInt(data.ip.split('.')[0], 10);
    let type = "Classless / CIDR";
    if (firstOctet >= 1 && firstOctet <= 126) type = "Class A";
    else if (firstOctet >= 128 && firstOctet <= 191) type = "Class B";
    else if (firstOctet >= 192 && firstOctet <= 223) type = "Class C";
    else if (firstOctet >= 224 && firstOctet <= 239) type = "Class D (Multicast)";
    else if (firstOctet >= 240 && firstOctet <= 255) type = "Class E (Experimental)";

    // Private IP check
    if (isPrivate(data.ip)) {
        type += " (Private)";
    } else {
        type += " (Public)";
    }

    resType.textContent = type;
}

function isValidIp(ip) {
    const pattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    return pattern.test(ip);
}

function isPrivate(ip) {
    const parts = ip.split('.').map(Number);
    // 10.0.0.0/8
    if (parts[0] === 10) return true;
    // 172.16.0.0/12
    if (parts[0] === 172 && (parts[1] >= 16 && parts[1] <= 31)) return true;
    // 192.168.0.0/16
    if (parts[0] === 192 && parts[1] === 168) return true;
    return false;
}

// Event Listeners
ipInput.addEventListener('input', updateCalculator);
cidrInput.addEventListener('input', () => {
    // clamp value
    if (cidrInput.value > 32) cidrInput.value = 32;
    if (cidrInput.value < 0) cidrInput.value = 0;
    updateCalculator();
});
cidrSlider.addEventListener('input', () => {
    cidrInput.value = cidrSlider.value;
    updateCalculator();
});

// Initial Run
updateCalculator();
