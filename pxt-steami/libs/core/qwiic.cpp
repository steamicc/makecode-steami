#include "pxt.h"

#include "STeaMi.h"

// The external I2C bus of the board: the two Qwiic connectors, and P19 and P20 of the edge connector.
// For the extensions of the sensors that people plug in. A transfer does not sleep: no other fiber can cut it.

namespace qwiic {

/**
 * Write bytes to a chip. False when it does not answer.
 */
//%
bool _write(int address, Buffer data) {
    // CODAL counts the direction bit in the address.
    return codal::default_device_instance->i2cExt.write(address << 1, data->data, data->length) == DEVICE_OK;
}

/**
 * Read bytes from a chip. Empty when it does not answer.
 */
//%
Buffer _read(int address, int size) {
    size = size < 1 ? 1 : size > 255 ? 255 : size;
    auto data = mkBuffer(NULL, size);
    if (codal::default_device_instance->i2cExt.read(address << 1, data->data, size) != DEVICE_OK)
        data->length = 0;
    return data;
}

} // namespace qwiic
