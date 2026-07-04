"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderStateMachine = void 0;
class OrderStateMachine {
    static VALID_TRANSITIONS = {
        PENDING: ['LOCKED', 'FAILED'],
        LOCKED: ['RESOLVER_LOCKED', 'REFUNDED', 'FAILED'],
        RESOLVER_LOCKED: ['CLAIMED', 'REFUNDED'],
        CLAIMED: ['SETTLED', 'REFUNDED'],
        SETTLED: [],
        REFUNDED: [],
        FAILED: [],
    };
    /**
     * Validates if a state transition is allowed.
     */
    static isValidTransition(from, to) {
        const allowed = this.VALID_TRANSITIONS[from];
        return allowed ? allowed.includes(to) : false;
    }
    /**
     * Returns the next state of a swap order after applying a transition.
     */
    static transition(order, nextStatus) {
        if (!this.isValidTransition(order.status, nextStatus)) {
            throw new Error(`Invalid order state transition from ${order.status} to ${nextStatus}`);
        }
        return {
            ...order,
            status: nextStatus,
        };
    }
    /**
     * Helper to check if an order can be refunded based on current time.
     */
    static isRefundable(order, currentTimeSec) {
        if (order.status !== 'LOCKED' && order.status !== 'RESOLVER_LOCKED') {
            return false;
        }
        return currentTimeSec >= order.timelock;
    }
}
exports.OrderStateMachine = OrderStateMachine;
