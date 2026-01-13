"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateUuidV7 = generateUuidV7;
const node_crypto_1 = require("node:crypto");
function generateUuidV7() {
    const timestamp = Date.now();
    const timestampHex = timestamp.toString(16).padStart(12, '0');
    const randomValues = (0, node_crypto_1.randomBytes)(10);
    const randomHex = randomValues.toString('hex');
    const part1 = timestampHex.slice(0, 8);
    const part2 = timestampHex.slice(8, 12);
    const part3 = '7' + randomHex.slice(0, 3);
    const variantDigit = ((parseInt(randomHex.slice(3, 4), 16) & 0x3) |
        0x8).toString(16);
    const part4 = variantDigit + randomHex.slice(4, 7);
    const part5 = randomHex.slice(7, 19);
    return `${part1}-${part2}-${part3}-${part4}-${part5}`;
}
//# sourceMappingURL=uuid.util.js.map