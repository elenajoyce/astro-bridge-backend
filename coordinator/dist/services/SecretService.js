"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecretService = void 0;
class SecretService {
    persistence;
    constructor(persistence) {
        this.persistence = persistence;
    }
    async registerSecret(hashlock, secret) {
        const cleanHashlock = hashlock.toLowerCase().replace(/^0x/, '');
        const cleanSecret = secret.toLowerCase().replace(/^0x/, '');
        await this.persistence.storeSecret(cleanHashlock, cleanSecret);
    }
    async getSecret(hashlock) {
        const cleanHashlock = hashlock.toLowerCase().replace(/^0x/, '');
        return await this.persistence.getSecret(cleanHashlock);
    }
}
exports.SecretService = SecretService;
