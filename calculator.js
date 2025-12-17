/**
 * Subnet Calculator Core Logic
 */

export class SubnetCalculator {
    constructor() { }

    /**
     * Convert IP string to integer
     * @param {string} ip - IP address string (e.g., "192.168.1.1")
     * @returns {number} - 32-bit integer representation of IP
     */
    ipToInt(ip) {
        return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
    }

    /**
     * Convert integer to IP string
     * @param {number} int - 32-bit integer representation of IP
     * @returns {string} - IP address string
     */
    intToIp(int) {
        return [
            (int >>> 24) & 255,
            (int >>> 16) & 255,
            (int >>> 8) & 255,
            int & 255
        ].join('.');
    }

    /**
     * Calculate subnet mask from CIDR
     * @param {number} cidr - CIDR prefix length (0-32)
     * @returns {number} - 32-bit integer mask
     */
    cidrToMask(cidr) {
        if (cidr === 0) return 0;
        return (-1 << (32 - cidr)) >>> 0;
    }

    /**
     * Get main network info
     * @param {string} ipVal - IP address
     * @param {number} cidrVal - CIDR
     */
    calculate(ipVal, cidrVal) {
        const ip = this.ipToInt(ipVal);
        const mask = this.cidrToMask(cidrVal);

        const network = (ip & mask) >>> 0;
        const broadcast = (network | (~mask >>> 0)) >>> 0;

        // Usable hosts
        // If /31 or /32, special cases exist, but for standard calc:
        // /32 -> 1 host (the IP itself), no network/broadcast distinction really
        // /31 -> 2 hosts (PtP links usually), but strictly speaking 0 usable in old standard. 
        // Modern networking often allows /31 for PtP. 
        // Let's stick to standard behavior: if (cidr > 30) hosts = 0; else total - 2

        let numberOfHosts = 0;
        let firstHost = 0;
        let lastHost = 0;

        if (cidrVal === 32) {
            numberOfHosts = 1;
            firstHost = network;
            lastHost = network;
        } else if (cidrVal === 31) {
            // RFC 3021
            numberOfHosts = 2;
            firstHost = network;
            lastHost = broadcast;
        } else {
            numberOfHosts = Math.pow(2, 32 - cidrVal) - 2;
            firstHost = network + 1;
            lastHost = broadcast - 1;
        }

        return {
            ip: ipVal,
            cidr: cidrVal,
            maskString: this.intToIp(mask),
            networkAddress: this.intToIp(network),
            broadcastAddress: this.intToIp(broadcast),
            firstHost: this.intToIp(firstHost),
            lastHost: this.intToIp(lastHost),
            totalHosts: Math.pow(2, 32 - cidrVal),
            usableHosts: numberOfHosts,
            maskBinary: this.toBinary(mask),
            networkBinary: this.toBinary(network)
        };
    }

    toBinary(int) {
        let bin = (int >>> 0).toString(2);
        while (bin.length < 32) bin = "0" + bin;
        return bin.match(/.{1,8}/g).join('.');
    }
}
