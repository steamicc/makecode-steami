#include "pxt.h"

#include <SteamiAccelerometer.h>
#include <SteamiBattery.h>
#include <SteamiColor.h>
#include <SteamiCompass.h>
#include <SteamiDistance.h>
#include <SteamiGesture.h>
#include <SteamiGyroscope.h>
#include <SteamiHumidity.h>
#include <SteamiISM330DL.h>
#include <SteamiLight.h>
#include <SteamiMagnetometer.h>
#include <SteamiMicrophone.h>
#include <SteamiPressure.h>
#include <SteamiTemperature.h>

namespace sensors {

// The numbers of `Op`, `Sensor`, `BatteryValue` and `AxesOf` in sensors.ts.
enum class Op {
    Temperature,
    Humidity,
    DewPoint,
    Pressure,
    Altitude,
    Distance,
    ReadAxes,
    Axis,
    Orientation,
    Heading,
    Battery,
    Light,
    Color,
    Gesture,
    CalibrateCompass,
    CalibrateAndSaveCompass,
    Start,
    IsCalibrated,
    SoundLevel,
    SoundFrequency,
    SoundReady,
    SoundWindow
};

static SteamiTemperature temperature;
static SteamiHumidity humidity;
static SteamiPressure pressure;
static SteamiDistance distance;
static SteamiAccelerometer accelerometer;
static SteamiGyroscope gyroscope;
static SteamiMagnetometer magnetometer;
static SteamiCompass compass;
static SteamiBattery battery;
static SteamiLight light;
static SteamiColor color;
static SteamiGesture gesture;
static SteamiMicrophone microphone;

// The last three axes read: they belong to the same measurement.
static SteamiVector axes;

// A reading may sleep between two transfers, and each object belongs to one fiber: the others wait.
static codal::FiberLock lock;

static float axis(int i) {
    switch (i) {
    case 0:
        return axes.x;
    case 1:
        return axes.y;
    case 2:
        return axes.z;
    default:
        return sqrtf(axes.x * axes.x + axes.y * axes.y + axes.z * axes.z);
    }
}

static float orientation() {
    // The place in the list of names of the driver, which is the one of BoardPosition.
    const char *name = accelerometer.orientation();
    for (int i = 0; i <= static_cast<int>(SteamiISM330DL::Orientation::MOVING); i++)
        if (!strcmp(name, SteamiISM330DL::orientationToString(static_cast<SteamiISM330DL::Orientation>(i))))
            return i;
    return -1;
}

static float batteryValue(int i) {
    switch (i) {
    case 0:
        return battery.percent();
    case 1:
        return battery.voltage();
    case 2:
        return battery.current();
    case 3:
        return battery.capacity();
    case 4:
        return battery.fullCapacity();
    case 5:
        return battery.minutesLeft();
    case 6:
        return battery.health();
    case 7:
        return battery.temperature();
    }
    return NAN;
}

// Run `f` on the object of a sensor.
template <typename F> static void withSensor(int sensor, F f) {
    switch (sensor) {
    case 0:
        return f(temperature);
    case 1:
        return f(humidity);
    case 2:
        return f(pressure);
    case 3:
        return f(distance);
    case 4:
        return f(accelerometer);
    case 5:
        return f(gyroscope);
    case 6:
        return f(magnetometer);
    case 7:
        return f(compass);
    case 8:
        return f(battery);
    case 9:
        return f(light);
    case 10:
        return f(color);
    case 11:
        return f(gesture);
    case 12:
        return f(microphone);
    }
}

static bool isCalibrated(int sensor) {
    const char *name = "";
    withSensor(sensor, [&](auto &s) { name = s.begin() ? s.chip() : ""; });
    for (int i = 1; *name && i < static_cast<int>(SteamiChip::COUNT); i++) {
        const auto chip = static_cast<SteamiChip>(i);
        if (!strcmp(name, steamiChipName(chip)))
            return Steami.calibrated(chip);
    }
    return false;
}

static float read(Op op, float value) {
    const int i = static_cast<int>(value);
    switch (op) {
    case Op::Temperature:
        return temperature.read();
    case Op::Humidity:
        return humidity.read();
    case Op::DewPoint:
        return humidity.dewPoint();
    case Op::Pressure:
        return pressure.read();
    case Op::Altitude:
        return pressure.altitude(value);
    case Op::Distance:
        return distance.read();
    case Op::ReadAxes:
        axes = i == 0 ? accelerometer.read() : i == 1 ? gyroscope.read() : magnetometer.read();
        return 0;
    case Op::Axis:
        return axis(i);
    case Op::Orientation:
        return orientation();
    case Op::Heading:
        return i ? compass.headingTiltCompensated() : compass.heading();
    case Op::Battery:
        return batteryValue(i);
    case Op::Light:
        return light.read();
    case Op::Color: {
        if (i == 0)
            return color.red();
        if (i == 1)
            return color.green();
        if (i == 2)
            return color.blue();
        // 5, 6 and 5 bits to 8.
        const uint16_t c = color.rgb().rgb565();
        const int r = c >> 11, g = (c >> 5) & 63, b = c & 31;
        return ((r << 3 | r >> 2) << 16) | ((g << 2 | g >> 4) << 8) | (b << 3 | b >> 2);
    }
    case Op::Gesture:
        return static_cast<int>(gesture.read(value < 0 ? 0 : static_cast<uint32_t>(value)));
    case Op::CalibrateCompass:
    case Op::CalibrateAndSaveCompass:
        return compass.calibrate(i < 1 ? 1 : i > 600 ? 600 : i, op == Op::CalibrateAndSaveCompass);
    case Op::Start: {
        bool ready = false;
        withSensor(i, [&](auto &s) { ready = s.begin(); });
        return ready;
    }
    case Op::IsCalibrated:
        return isCalibrated(i);
    case Op::SoundLevel:
        return microphone.read();
    case Op::SoundFrequency:
        return microphone.frequency(value);
    case Op::SoundReady:
        return microphone.levelReady();
    case Op::SoundWindow:
        microphone.setWindow(i < 1 ? 1 : i > 4000 ? 4000 : i);
        return 0;
    }
    return NAN;
}

/**
 * The programs count with doubles: 22.88 as a float would show as 22.8799991607666. No sensor gives more
 * than four decimals.
 */
static TNumber measured(float value) {
    return fromDouble(round(static_cast<double>(value) * 10000) / 10000);
}

/**
 * Read a sensor. Other fibers may run meanwhile.
 */
//% async
TNumber _read(int op, TNumber value) {
    // Before sleeping: the garbage collector could take the number.
    const float number = toFloat(value);
    lock.wait();
    const float result = read(static_cast<Op>(op), number);
    lock.notify();
    return measured(result);
}

/**
 * Record `count` samples of the microphone, on 16 bits. Shorter when the microphone does not answer.
 */
//% async
Buffer _record(int count) {
    count = count < 0 ? 0 : count > 4000 ? 4000 : count;
    auto samples = mkBuffer(NULL, count * sizeof(int16_t));
    // The program knows nothing of it yet: keep it from the garbage collector while this sleeps.
    registerGCObj(samples);
    lock.wait();
    const size_t read = microphone.readInto(reinterpret_cast<int16_t *>(samples->data), count);
    lock.notify();
    samples->length = read * sizeof(int16_t);
    unregisterGCObj(samples);
    return samples;
}

/**
 * An axis of the last measurement, 0 to 2, or 3 for the strength. It does not sleep, so nobody can measure
 * something else between _read() and this.
 */
//%
TNumber _axis(int i) {
    return measured(axis(i));
}

/**
 * The name of the chip of a sensor, or what is wrong with it.
 */
//%
String _about(int sensor, bool chip) {
    const char *text = "";
    withSensor(sensor, [&](auto &s) { text = chip ? s.chip() : s.error(); });
    return mkString(text, -1);
}

} // namespace sensors
