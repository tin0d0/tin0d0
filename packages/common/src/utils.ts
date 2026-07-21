// Snowflake ID generation
// Epoch: 2024-01-01T00:00:00.000Z
const EPOCH = 1704067200000n;
const WORKER_BITS = 5n;
const PROCESS_BITS = 5n;
const SEQUENCE_BITS = 12n;

const MAX_SEQUENCE = (1n << SEQUENCE_BITS) - 1n;

let sequence = 0n;
let lastTimestamp = -1n;

const workerId = BigInt(process.env.WORKER_ID ?? '1');
const processId = BigInt(process.pid % 32);

export const snowflake = (): string => {
    let timestamp = BigInt(Date.now()) - EPOCH;

    if (timestamp === lastTimestamp) {
        sequence = (sequence + 1n) & MAX_SEQUENCE;
        if (sequence === 0n) {
            while (timestamp <= lastTimestamp) {
                timestamp = BigInt(Date.now()) - EPOCH;
            }
        }
    } else {
        sequence = 0n;
    }

    lastTimestamp = timestamp;

    const id =
        (timestamp << (WORKER_BITS + PROCESS_BITS + SEQUENCE_BITS)) |
        (workerId << (PROCESS_BITS + SEQUENCE_BITS)) |
        (processId << SEQUENCE_BITS) |
        sequence;

    return id.toString();
};
