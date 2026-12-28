enum DistanceUnit {
    //% block="mm"
    Millimeters,
    //% block="cm"
    Centimeters,
    //% block="m"
    Meters
}

enum Measure {
    //% block="temperature (°C)"
    Temperature,
    //% block="humidity (%)"
    Humidity,
    //% block="distance (mm)"
    Distance,
    //% block="light (V1a and V1b)"
    Light
}

enum Crossing {
    //% block="goes above"
    Above,
    //% block="goes below"
    Below
}

enum BoardAxis {
    //% block="x"
    X,
    //% block="y"
    Y,
    //% block="z"
    Z,
    //% block="strength"
    Strength
}

enum AxesOf {
    //% block="acceleration"
    Acceleration,
    //% block="rotation"
    Rotation,
    //% block="magnetic field"
    MagneticField
}

// In the order of SteamiISM330DL::Orientation.
enum BoardPosition {
    //% block="screen up"
    ScreenUp = 1,
    //% block="screen down"
    ScreenDown = 0,
    //% block="top edge down"
    TopDown = 2,
    //% block="bottom edge down"
    BottomDown = 3,
    //% block="left edge down"
    LeftDown = 5,
    //% block="right edge down"
    RightDown = 4,
    //% block="moving"
    Moving = 6
}

enum BoardMove {
    //% block="shaken"
    Shaken = 10,
    //% block="falling"
    Falling = 11,
    //% block="screen up"
    ScreenUp = 1,
    //% block="screen down"
    ScreenDown = 0,
    //% block="top edge down"
    TopDown = 2,
    //% block="bottom edge down"
    BottomDown = 3,
    //% block="left edge down"
    LeftDown = 5,
    //% block="right edge down"
    RightDown = 4
}

enum BatteryValue {
    //% block="charge (%)"
    Charge,
    //% block="voltage (V)"
    Voltage,
    //% block="current (mA)"
    Current,
    //% block="remaining capacity (mAh)"
    Capacity,
    //% block="full capacity (mAh)"
    FullCapacity,
    //% block="time left (min)"
    MinutesLeft,
    //% block="health (%)"
    Health,
    //% block="temperature (°C)"
    Temperature
}

enum LightChannel {
    //% block="red"
    Red,
    //% block="green"
    Green,
    //% block="blue"
    Blue
}

// In the order of SteamiGesture::Direction.
enum HandGesture {
    //% block="none"
    None,
    //% block="left"
    Left,
    //% block="right"
    Right,
    //% block="up"
    Up,
    //% block="down"
    Down,
    //% block="near"
    Near,
    //% block="far"
    Far
}

enum BoardSensor {
    //% block="thermometer"
    Thermometer,
    //% block="humidity sensor"
    Humidity,
    //% block="pressure sensor"
    Pressure,
    //% block="distance sensor"
    Distance,
    //% block="accelerometer"
    Accelerometer,
    //% block="gyroscope"
    Gyroscope,
    //% block="magnetometer"
    Magnetometer,
    //% block="compass"
    Compass,
    //% block="battery"
    Battery,
    //% block="light sensor"
    Light,
    //% block="color sensor"
    Color,
    //% block="gesture sensor"
    Gesture,
    //% block="microphone"
    Microphone
}

enum SensorDetail {
    //% block="state"
    State,
    //% block="chip"
    Chip
}

/**
 * Measure with the sensors of the board. A block starts its sensor by itself the first time.
 */
//% weight=96 color=#2f7d32 icon="\uf2c9" block="Sensors"
//% groups='["React to a limit", "Climate", "Distance", "Movement", "Compass", "Sound", "Battery", "Light, color and gesture (V1a and V1b)", "Microphone in detail", "Check the sensors"]'
namespace sensors {
    // The numbers of Op in sensors.cpp.
    const enum Op {
        Temperature = 0,
        Humidity = 1,
        DewPoint = 2,
        Pressure = 3,
        Altitude = 4,
        Distance = 5,
        ReadAxes = 6,
        Axis = 7,
        Orientation = 8,
        Heading = 9,
        Battery = 10,
        Light = 11,
        Color = 12,
        Gesture = 13,
        CalibrateCompass = 14,
        CalibrateAndSaveCompass = 15,
        Start = 16,
        IsCalibrated = 17,
        SoundLevel = 18,
        SoundFrequency = 19,
        SoundReady = 20,
        SoundWindow = 21
    }

    // One measurement for the event below, or NaN when there is none.
    function measure(what: Measure): number {
        if (what === Measure.Temperature) return temperature();
        if (what === Measure.Humidity) return humidity();
        // A V1c board has no light sensor: its light, always 0, is not a measurement.
        if (what === Measure.Light) return isReady(BoardSensor.Light) ? light() : NaN;
        const mm = distance(DistanceUnit.Millimeters);
        if (mm >= 0) return mm;
        // Nothing in front of the sensor is further than any limit.
        return isReady(BoardSensor.Distance) ? 100000 : NaN;
    }

    /**
     * Run code when a measurement goes over a limit, or at the start when it is already over it.
     * The code runs once, and again only after the measurement came back a little behind the limit.
     * @param what what to measure
     * @param side above or below the limit
     * @param limit the limit, in the unit of the measurement, eg: 25
     */
    //% blockId=sensors_on_crossing block="when $what $side $limit"
    //% limit.defl=25
    //% help=sensors group="React to a limit" weight=100
    export function onCrossing(what: Measure, side: Crossing, limit: number, handler: () => void): void {
        // How far the measurement must come back: more than the small changes of a sensor at rest.
        // The temperature of a V1b board moves by 0.28 °C, the distance by 6 mm.
        let margin = 0.5;
        if (what === Measure.Humidity) margin = 2;
        else if (what === Measure.Distance) margin = 10;
        else if (what === Measure.Light) margin = Math.max(5, limit * 0.05);
        let over = false;
        control.runInParallel(() => {
            while (true) {
                const value = measure(what);
                const beyond = side === Crossing.Above ? value - limit : limit - value;
                if (!over && beyond > 0) {
                    over = true;
                    handler();
                } else if (over && beyond < -margin) {
                    over = false;
                }
                pause(100);
            }
        });
    }

    /**
     * The temperature in degrees Celsius. The board warms its own sensor by a few degrees.
     */
    //% blockId=sensors_temperature block="temperature (°C)"
    //% help=sensors group="Climate" weight=100 blockGap=8
    export function temperature(): number {
        return _read(Op.Temperature, 0);
    }

    /**
     * How much water the air holds, in percent of what it could hold.
     */
    //% blockId=sensors_humidity block="relative humidity (\\%)"
    //% help=sensors group="Climate" weight=95 blockGap=8
    export function humidity(): number {
        return _read(Op.Humidity, 0);
    }

    /**
     * The pressure of the air in hectopascals.
     */
    //% blockId=sensors_pressure block="pressure (hPa)"
    //% help=sensors group="Climate" weight=90 blockGap=8
    export function pressure(): number {
        return _read(Op.Pressure, 0);
    }

    /**
     * The temperature at which the water of the air becomes dew.
     */
    //% blockId=sensors_dew_point block="dew point (°C)"
    //% help=sensors group="Climate" weight=85 blockGap=8
    export function dewPoint(): number {
        return _read(Op.DewPoint, 0);
    }

    /**
     * The altitude, computed from the pressure of the air.
     * @param seaLevel the pressure at the level of the sea, that the weather changes, eg: 1013.25
     */
    //% blockId=sensors_altitude block="altitude (m)||for $seaLevel hPa at sea level"
    //% seaLevel.defl=1013.25
    //% help=sensors group="Climate" weight=80
    export function altitude(seaLevel?: number): number {
        return _read(Op.Altitude, seaLevel || 1013.25);
    }

    /**
     * How far the thing in front of the board is, or -1 when the sensor sees nothing.
     * @param unit the unit
     */
    //% blockId=sensors_distance block="distance ($unit)"
    //% help=sensors group="Distance" weight=100 blockGap=8
    export function distance(unit: DistanceUnit): number {
        const mm = _read(Op.Distance, 0);
        if (!(mm >= 0)) return -1;
        return unit === DistanceUnit.Centimeters ? mm / 10 : unit === DistanceUnit.Meters ? mm / 1000 : mm;
    }

    /**
     * True when something is nearer than a distance.
     * @param limit the distance in millimeters, eg: 100
     */
    //% blockId=sensors_is_near block="something nearer than $limit mm"
    //% limit.defl=100
    //% help=sensors group="Distance" weight=95
    export function isNear(limit: number): boolean {
        const mm = distance(DistanceUnit.Millimeters);
        return mm >= 0 && mm < limit;
    }

    /**
     * Run code when the board moves, or when it takes a position.
     * @param move the movement or the position
     */
    //% blockId=sensors_on_move block="on board $move"
    //% help=sensors group="Movement" weight=100 blockGap=8
    export function onMove(move: BoardMove, handler: () => void): void {
        let before = true;
        const now = () => {
            if (move === BoardMove.Shaken) return isShaken();
            if (move === BoardMove.Falling) return isFalling();
            return position() === (move as number);
        };
        control.runInParallel(() => {
            before = now();
            while (true) {
                pause(50);
                const is = now();
                if (is && !before) handler();
                before = is;
            }
        });
    }

    /**
     * The acceleration, in g. A board at rest measures the gravity: 1 g.
     * @param axis the axis, or the strength of the three together
     */
    //% blockId=sensors_acceleration block="acceleration $axis (g)"
    //% help=sensors group="Movement" weight=95 blockGap=8
    export function acceleration(axis: BoardAxis): number {
        return axisOf(AxesOf.Acceleration, axis);
    }

    /**
     * How fast the board turns, in degrees per second.
     * @param axis the axis, or the strength of the three together
     */
    //% blockId=sensors_rotation block="rotation speed $axis (°/s)"
    //% help=sensors group="Movement" weight=90 blockGap=8
    export function rotation(axis: BoardAxis): number {
        return axisOf(AxesOf.Rotation, axis);
    }

    /**
     * True when someone shakes the board.
     * @param limit the acceleration to go over, in g, eg: 2
     */
    //% blockId=sensors_is_shaken block="board shaken||more than $limit g"
    //% limit.defl=2
    //% help=sensors group="Movement" weight=85 blockGap=8
    export function isShaken(limit?: number): boolean {
        return acceleration(BoardAxis.Strength) > (limit || 2);
    }

    /**
     * True when the board falls: it does not feel its weight any more.
     * @param limit the acceleration to go under, in g, eg: 0.3
     */
    //% blockId=sensors_is_falling block="board falling||less than $limit g"
    //% limit.defl=0.3
    //% help=sensors group="Movement" weight=80 blockGap=8
    export function isFalling(limit?: number): boolean {
        return acceleration(BoardAxis.Strength) < (limit || 0.3);
    }

    /**
     * True when the board is in a position.
     * @param place the position
     */
    //% blockId=sensors_is_position block="board has $place"
    //% help=sensors group="Movement" weight=75 blockGap=8
    export function isPosition(place: BoardPosition): boolean {
        return position() === place;
    }

    /**
     * The position of the board, or -1 when the sensor does not answer.
     */
    //% blockId=sensors_position block="position of the board"
    //% help=sensors group="Movement" weight=70 blockGap=8
    export function position(): number {
        return _read(Op.Orientation, 0);
    }

    /**
     * A position, to compare with the position of the board.
     * @param place the position
     */
    //% blockId=sensors_position_value block="position $place"
    //% help=sensors group="Movement" weight=69 blockGap=8
    export function positionValue(place: BoardPosition): number {
        return place;
    }

    /**
     * The name of a position, to show it: "SCREEN_UP", for example. The same names as in MicroPython.
     * @param position the position
     */
    //% blockId=sensors_position_name block="name of $position"
    //% position.shadow=sensors_position
    //% help=sensors group="Movement" weight=68 blockGap=8
    export function positionName(position: number): string {
        const names = ["SCREEN_DOWN", "SCREEN_UP", "TOP_EDGE_DOWN", "BOTTOM_EDGE_DOWN", "RIGHT_EDGE_DOWN", "LEFT_EDGE_DOWN", "MOVING"];
        return names[position] || "";
    }

    /**
     * The three axes x, y and z of one measurement, in a list.
     * @param what what to measure
     */
    //% blockId=sensors_axes block="x, y and z of $what"
    //% help=sensors group="Movement" weight=65
    export function axes(what: AxesOf): number[] {
        _read(Op.ReadAxes, what);
        return [_axis(0), _axis(1), _axis(2)];
    }

    /**
     * Where the top of the board points, in degrees from the north, clockwise. Calibrate the compass first.
     * @param tilted false when the board is flat, true to correct the measurement when it leans
     */
    //% blockId=sensors_heading block="compass heading (°)||board leaning $tilted"
    //% tilted.shadow=toggleYesNo
    //% help=sensors group="Compass" weight=100 blockGap=8
    export function heading(tilted?: boolean): number {
        return _read(Op.Heading, tilted ? 1 : 0);
    }

    /**
     * Where the top of the board points: N, NE, E, SE, S, SW, W or NW. Hold the board flat.
     */
    //% blockId=sensors_direction block="compass direction"
    //% help=sensors group="Compass" weight=95 blockGap=8
    export function direction(): string {
        const angle = heading();
        if (!(angle >= 0)) return "";
        return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(angle / 45) % 8];
    }

    /**
     * The magnetic field, in microteslas. A magnet or iron nearby changes it.
     * @param axis the axis, or the strength of the three together
     */
    //% blockId=sensors_magnetic_field block="magnetic field $axis (µT)"
    //% help=sensors group="Compass" weight=90 blockGap=8
    export function magneticField(axis: BoardAxis): number {
        return axisOf(AxesOf.MagneticField, axis);
    }

    let calibrated = false;

    /**
     * Calibrate the compass: turn the board in every direction until the end.
     * @param seconds how long it lasts, eg: 12
     * @param save true to keep the result in the board after the program
     */
    //% blockId=sensors_calibrate_compass block="calibrate the compass for $seconds s||and save it $save"
    //% seconds.min=5 seconds.max=60 seconds.defl=12 save.shadow=toggleYesNo
    //% help=sensors group="Compass" weight=85 blockGap=8
    export function calibrateCompass(seconds: number, save?: boolean): void {
        calibrated = _read(save ? Op.CalibrateAndSaveCompass : Op.CalibrateCompass, seconds) === 1;
    }

    /**
     * True when the last calibration of the program worked. It fails when the board did not turn enough.
     */
    //% blockId=sensors_calibration_worked block="the calibration worked"
    //% help=sensors group="Compass" weight=80
    export function calibrationWorked(): boolean {
        return calibrated;
    }

    /**
     * How loud the sound is, in decibels. It is an estimate: the microphone is not calibrated.
     */
    //% blockId=sensors_sound_level block="sound level (dB)"
    //% help=sensors group="Sound" weight=100 blockGap=8
    export function soundLevel(): number {
        return _read(Op.SoundLevel, 0);
    }

    /**
     * Run code when a sound becomes louder than a level.
     * @param limit the level in decibels, eg: 70
     */
    //% blockId=sensors_on_loud_sound block="on sound louder than $limit dB"
    //% limit.min=30 limit.max=120 limit.defl=70
    //% help=sensors group="Sound" weight=95 blockGap=8
    export function onLoudSound(limit: number, handler: () => void): void {
        let before = false;
        control.runInParallel(() => {
            while (true) {
                const is = isLoud(limit);
                if (is && !before) handler();
                before = is;
                pause(50);
            }
        });
    }

    /**
     * True when the sound is louder than a level.
     * @param limit the level in decibels, eg: 70
     */
    //% blockId=sensors_is_loud block="sound louder than $limit dB"
    //% limit.min=30 limit.max=120 limit.defl=70
    //% help=sensors group="Sound" weight=90 blockGap=8
    export function isLoud(limit: number): boolean {
        return soundLevel() > limit;
    }

    /**
     * The frequency of the strongest note that the microphone hears, or 0 when the sound is too quiet.
     * @param limit the level under which the answer is 0, in decibels, eg: 50
     */
    //% blockId=sensors_sound_frequency block="sound frequency (Hz)||above $limit dB"
    //% limit.min=30 limit.max=120 limit.defl=50
    //% help=sensors group="Sound" weight=85
    export function soundFrequency(limit?: number): number {
        const hertz = _read(Op.SoundFrequency, limit || 50);
        return hertz > 0 ? hertz : 0;
    }

    /**
     * Choose how long each measurement of the sound level lasts.
     * @param ms the time in milliseconds, from 1 to 4000, eg: 100
     */
    //% blockId=sensors_set_sound_window block="measure the sound level over $ms ms"
    //% ms.min=1 ms.max=4000 ms.defl=100
    //% help=sensors group="Microphone in detail" weight=100 blockGap=8 advanced=true
    export function setSoundWindow(ms: number): void {
        _read(Op.SoundWindow, ms);
    }

    /**
     * True when a measurement of the sound level ended since the last time that the program read one.
     */
    //% blockId=sensors_is_sound_ready block="new sound level"
    //% help=sensors group="Microphone in detail" weight=95 blockGap=8 advanced=true
    export function isSoundReady(): boolean {
        return _read(Op.SoundReady, 0) === 1;
    }

    /**
     * Record the sound: a list of samples from -32768 to 32767, 16 for each millisecond.
     * @param count how many samples, up to 4000, eg: 160
     */
    //% blockId=sensors_sound_samples block="$count samples of sound"
    //% count.min=1 count.max=4000 count.defl=160
    //% help=sensors group="Microphone in detail" weight=90 advanced=true
    export function soundSamples(count: number): number[] {
        const record = _record(count);
        const list: number[] = [];
        for (let i = 0; i < record.length; i += 2) list.push(record.getNumber(NumberFormat.Int16LE, i));
        return list;
    }

    /**
     * A value of the battery. The time left is -1 when the battery does not lose its charge.
     * @param value what to read
     */
    //% blockId=sensors_battery block="battery $value"
    //% help=sensors group="Battery" weight=100 blockGap=8
    export function battery(value: BatteryValue): number {
        return _read(Op.Battery, value);
    }

    /**
     * True while the battery charges.
     */
    //% blockId=sensors_is_charging block="battery charging"
    //% help=sensors group="Battery" weight=95
    export function isCharging(): boolean {
        return battery(BatteryValue.Current) > 0;
    }

    /**
     * How much light the sensor receives, without unit. Always 0 on a V1c board, which has no light sensor.
     */
    //% blockId=sensors_light block="light"
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=100 blockGap=8 advanced=true
    export function light(): number {
        return _read(Op.Light, 0);
    }

    /**
     * How much light of a color the sensor receives, without unit. Always 0 on a V1c board.
     * @param channel the color
     */
    //% blockId=sensors_color_channel block="amount of $channel light"
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=95 blockGap=8 advanced=true
    export function colorChannel(channel: LightChannel): number {
        return _read(Op.Color, channel);
    }

    /**
     * The color in front of the sensor, for the blocks of the screen. Always black on a V1c board.
     */
    //% blockId=sensors_color block="color seen"
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=90 blockGap=8 advanced=true
    export function color(): number {
        return _read(Op.Color, 3);
    }

    /**
     * Wait for a gesture of the hand. Gives "none" at the end of the time, and at once on a V1c board.
     * @param ms how long to wait, in milliseconds, eg: 2000
     */
    //% blockId=sensors_wait_gesture block="gesture seen within $ms ms"
    //% ms.shadow=timePicker ms.defl=2000
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=85 blockGap=8 advanced=true
    export function waitForGesture(ms: number): number {
        return _read(Op.Gesture, ms);
    }

    /**
     * A gesture, to compare with the one that the sensor saw.
     */
    //% blockId=sensors_gesture block="gesture $name"
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=80 advanced=true
    export function gesture(name: HandGesture): number {
        return name;
    }

    /**
     * The name of a gesture, to show it: "LEFT", for example. The same names as in MicroPython.
     * @param gesture the gesture
     */
    //% blockId=sensors_gesture_name block="name of $gesture"
    //% gesture.shadow=sensors_wait_gesture
    //% help=sensors group="Light, color and gesture (V1a and V1b)" weight=75 advanced=true
    export function gestureName(gesture: number): string {
        const names = ["NONE", "LEFT", "RIGHT", "UP", "DOWN", "NEAR", "FAR"];
        return names[gesture] || "NONE";
    }

    /**
     * Start a sensor at the beginning of the program, instead of at its first measurement.
     * @param sensor the sensor
     */
    //% blockId=sensors_start block="start the $sensor"
    //% help=sensors group="Check the sensors" weight=100 blockGap=8 advanced=true
    export function start(sensor: BoardSensor): void {
        _read(Op.Start, sensor);
    }

    /**
     * Start a sensor, and tell if it answers.
     * @param sensor the sensor
     */
    //% blockId=sensors_is_ready block="$sensor ready"
    //% help=sensors group="Check the sensors" weight=95 blockGap=8 advanced=true
    export function isReady(sensor: BoardSensor): boolean {
        return _read(Op.Start, sensor) === 1;
    }

    /**
     * A text about a sensor: "ok" or what is wrong, or the name of its chip.
     * @param detail what to tell
     * @param sensor the sensor
     */
    //% blockId=sensors_about block="$detail of the $sensor"
    //% help=sensors group="Check the sensors" weight=90 blockGap=8 advanced=true
    export function about(detail: SensorDetail, sensor: BoardSensor): string {
        const ready = isReady(sensor);
        if (detail === SensorDetail.State && ready) return "ok";
        return _about(sensor, detail === SensorDetail.Chip);
    }

    /**
     * True when a sensor uses a calibration kept in the board.
     * @param sensor the sensor
     */
    //% blockId=sensors_is_calibrated block="calibration of the $sensor in use"
    //% help=sensors group="Check the sensors" weight=85 advanced=true
    export function isCalibrated(sensor: BoardSensor): boolean {
        return _read(Op.IsCalibrated, sensor) === 1;
    }

    function axisOf(what: AxesOf, axis: BoardAxis): number {
        _read(Op.ReadAxes, what);
        return _axis(axis);
    }
}
