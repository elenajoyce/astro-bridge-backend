import { OrderStatus, SwapOrder } from '../types';
export declare class OrderStateMachine {
    private static readonly VALID_TRANSITIONS;
    /**
     * Validates if a state transition is allowed.
     */
    static isValidTransition(from: OrderStatus, to: OrderStatus): boolean;
    /**
     * Returns the next state of a swap order after applying a transition.
     */
    static transition(order: SwapOrder, nextStatus: OrderStatus): SwapOrder;
    /**
     * Helper to check if an order can be refunded based on current time.
     */
    static isRefundable(order: SwapOrder, currentTimeSec: number): boolean;
}
