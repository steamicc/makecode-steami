// Auto-generated. Do not edit.


    declare const enum NumberFormat {
    Int8LE = 1,
    UInt8LE = 2,
    Int16LE = 3,
    UInt16LE = 4,
    Int32LE = 5,
    Int8BE = 6,
    UInt8BE = 7,
    Int16BE = 8,
    UInt16BE = 9,
    Int32BE = 10,

    UInt32LE = 11,
    UInt32BE = 12,
    Float32LE = 13,
    Float64LE = 14,
    Float32BE = 15,
    Float64BE = 16,
    }


    declare const enum PerfCounters {
    GC = 0,
    }


    declare const enum ScreenOp {
    Clear = 0,
    Title = 1,
    Subtitle = 2,
    Text = 3,
    TextAt = 4,
    Value = 5,
    Gauge = 7,
    Bar = 8,
    Graph = 9,
    Menu = 10,
    Compass = 11,
    Watch = 12,
    Face = 13,
    CustomFace = 14,
    Pixel = 15,
    Line = 16,
    Circle = 17,
    Rectangle = 18,
    Triangle = 19,
    Arc = 20,
    Decimals = 21,
    Info = 22,
    TextWidth = 23,
    TextHeight = 24,
    ToPixels = 25,
    }


    declare const enum EventFlags {
    //%
    QueueIfBusy = 16,  // MESSAGE_BUS_LISTENER_QUEUE_IF_BUSY
    //%
    DropIfBusy = 32,  // MESSAGE_BUS_LISTENER_DROP_IF_BUSY
    //%
    Reentrant = 8,  // MESSAGE_BUS_LISTENER_REENTRANT
    }


    declare const enum PinPullMode {
    //% block="down"
    PullDown = 0,
    //% block="up"
    PullUp = 1,
    //% block="none"
    PullNone = 2,
    }


    declare const enum LedColor {
    //% block="red"
    Red = 0,
    //% block="green"
    Green = 1,
    //% block="blue"
    Blue = 2,
    }


    declare const enum AllColors {
    //% block="red" color=#ff0000
    Red = 0,
    //% block="green" color=#00ff00
    Green = 1,
    //% block="blue" color=#0000ff
    Blue = 2,
    //% block="yellow" color=#ffff00
    Yellow = 3,
    //% block="magenta" color=#ff00ff
    Magenta = 4,
    //% block="cyan" color=#00ffff
    Cyan = 5,
    //% block="white" color=#ffffff
    White = 6,
    }
declare namespace leds {
}


    declare const enum BoardButton {
    //% block="A"
    A = 1,
    //% block="B"
    B = 2,
    //% block="MENU"
    Menu = 3,
    //% block="up"
    Up = 4,
    //% block="down"
    Down = 5,
    //% block="left"
    Left = 6,
    //% block="right"
    Right = 7,
    }


    declare const enum ButtonState {
    //% block="is pressed"
    IsPressed = 0,
    //% block="was pressed"
    WasPressed = 1,
    //% block="was released"
    WasReleased = 2,
    }


    declare const enum ButtonEvent {
    //% block="pressed"
    Pressed = 1,  // DEVICE_BUTTON_EVT_DOWN
    //% block="released"
    Released = 2,  // DEVICE_BUTTON_EVT_UP
    }
declare namespace buttons {
}


    declare const enum Op {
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
    SoundWindow = 21,
    }

// Auto-generated. Do not edit. Really.
