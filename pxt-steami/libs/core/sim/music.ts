namespace pxsim.music {
    // As in ../music.cpp.
    export function _buzzer(frequency: number, volume: number): void {
        if (frequency <= 0 || volume <= 0) AudioContextManager.stop();
        else AudioContextManager.tone(frequency, Math.min(100, volume) / 100);
    }
}
