import { SubnetCalculator } from './calculator.js';

const calc = new SubnetCalculator();

const tests = [
    { ip: '192.168.1.1', cidr: 24, expectedNetwork: '192.168.1.0', expectedBroadcast: '192.168.1.255', expectedHosts: 254 },
    { ip: '10.0.0.50', cidr: 8, expectedNetwork: '10.0.0.0', expectedBroadcast: '10.255.255.255', expectedHosts: 16777214 },
    { ip: '192.168.1.1', cidr: 30, expectedNetwork: '192.168.1.0', expectedBroadcast: '192.168.1.3', expectedHosts: 2 },
    { ip: '192.168.1.1', cidr: 32, expectedNetwork: '192.168.1.1', expectedBroadcast: '192.168.1.1', expectedHosts: 1 },
];

let failed = false;

tests.forEach(test => {
    const result = calc.calculate(test.ip, test.cidr);
    if (result.networkAddress !== test.expectedNetwork) {
        console.error(`[FAIL] ${test.ip}/${test.cidr} Network: Expected ${test.expectedNetwork}, Got ${result.networkAddress}`);
        failed = true;
    }
    if (result.broadcastAddress !== test.expectedBroadcast) {
        console.error(`[FAIL] ${test.ip}/${test.cidr} Broadcast: Expected ${test.expectedBroadcast}, Got ${result.broadcastAddress}`);
        failed = true;
    }
    if (result.usableHosts !== test.expectedHosts) {
        console.error(`[FAIL] ${test.ip}/${test.cidr} Hosts: Expected ${test.expectedHosts}, Got ${result.usableHosts}`);
        failed = true;
    }
});

if (!failed) {
    console.log("All tests passed!");
} else {
    console.error("Some tests failed.");
    process.exit(1);
}
