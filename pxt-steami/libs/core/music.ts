// The frequencies of the notes, for the piano of the blocks.
enum Note {
    //% blockIdentity=music.noteFrequency enumval=262
    C = 262,
    //% block="C#"
    //% blockIdentity=music.noteFrequency enumval=277
    CSharp = 277,
    //% blockIdentity=music.noteFrequency enumval=294
    D = 294,
    //% blockIdentity=music.noteFrequency enumval=311
    Eb = 311,
    //% blockIdentity=music.noteFrequency enumval=330
    E = 330,
    //% blockIdentity=music.noteFrequency enumval=349
    F = 349,
    //% block="F#"
    //% blockIdentity=music.noteFrequency enumval=370
    FSharp = 370,
    //% blockIdentity=music.noteFrequency enumval=392
    G = 392,
    //% block="G#"
    //% blockIdentity=music.noteFrequency enumval=415
    GSharp = 415,
    //% blockIdentity=music.noteFrequency enumval=440
    A = 440,
    //% blockIdentity=music.noteFrequency enumval=466
    Bb = 466,
    //% blockIdentity=music.noteFrequency enumval=494
    B = 494,
    //% blockIdentity=music.noteFrequency enumval=131
    C3 = 131,
    //% block="C#3"
    //% blockIdentity=music.noteFrequency enumval=139
    CSharp3 = 139,
    //% blockIdentity=music.noteFrequency enumval=147
    D3 = 147,
    //% blockIdentity=music.noteFrequency enumval=156
    Eb3 = 156,
    //% blockIdentity=music.noteFrequency enumval=165
    E3 = 165,
    //% blockIdentity=music.noteFrequency enumval=175
    F3 = 175,
    //% block="F#3"
    //% blockIdentity=music.noteFrequency enumval=185
    FSharp3 = 185,
    //% blockIdentity=music.noteFrequency enumval=196
    G3 = 196,
    //% block="G#3"
    //% blockIdentity=music.noteFrequency enumval=208
    GSharp3 = 208,
    //% blockIdentity=music.noteFrequency enumval=220
    A3 = 220,
    //% blockIdentity=music.noteFrequency enumval=233
    Bb3 = 233,
    //% blockIdentity=music.noteFrequency enumval=247
    B3 = 247,
    //% blockIdentity=music.noteFrequency enumval=262
    C4 = 262,
    //% block="C#4"
    //% blockIdentity=music.noteFrequency enumval=277
    CSharp4 = 277,
    //% blockIdentity=music.noteFrequency enumval=294
    D4 = 294,
    //% blockIdentity=music.noteFrequency enumval=311
    Eb4 = 311,
    //% blockIdentity=music.noteFrequency enumval=330
    E4 = 330,
    //% blockIdentity=music.noteFrequency enumval=349
    F4 = 349,
    //% block="F#4"
    //% blockIdentity=music.noteFrequency enumval=370
    FSharp4 = 370,
    //% blockIdentity=music.noteFrequency enumval=392
    G4 = 392,
    //% block="G#4"
    //% blockIdentity=music.noteFrequency enumval=415
    GSharp4 = 415,
    //% blockIdentity=music.noteFrequency enumval=440
    A4 = 440,
    //% blockIdentity=music.noteFrequency enumval=466
    Bb4 = 466,
    //% blockIdentity=music.noteFrequency enumval=494
    B4 = 494,
    //% blockIdentity=music.noteFrequency enumval=523
    C5 = 523,
    //% block="C#5"
    //% blockIdentity=music.noteFrequency enumval=554
    CSharp5 = 554,
    //% blockIdentity=music.noteFrequency enumval=587
    D5 = 587,
    //% blockIdentity=music.noteFrequency enumval=622
    Eb5 = 622,
    //% blockIdentity=music.noteFrequency enumval=659
    E5 = 659,
    //% blockIdentity=music.noteFrequency enumval=698
    F5 = 698,
    //% block="F#5"
    //% blockIdentity=music.noteFrequency enumval=740
    FSharp5 = 740,
    //% blockIdentity=music.noteFrequency enumval=784
    G5 = 784,
    //% block="G#5"
    //% blockIdentity=music.noteFrequency enumval=831
    GSharp5 = 831,
    //% blockIdentity=music.noteFrequency enumval=880
    A5 = 880,
    //% blockIdentity=music.noteFrequency enumval=932
    Bb5 = 932,
    //% blockIdentity=music.noteFrequency enumval=988
    B5 = 988
}

enum BeatFraction {
    //% block="1"
    Whole = 1,
    //% block="1/2"
    Half = 2,
    //% block="1/4"
    Quarter = 4,
    //% block="1/8"
    Eighth = 8,
    //% block="1/16"
    Sixteenth = 16,
    //% block="2"
    Double = 32,
    //% block="4"
    Breve = 64
}

enum Tune {
    //% block="scale"
    Scale,
    //% block="Ode to Joy"
    OdeToJoy,
    //% block="Frère Jacques"
    FrereJacques,
    //% block="Au clair de la lune"
    AuClairDeLaLune,
    //% block="Twinkle, Twinkle, Little Star"
    Twinkle,
    //% block="Happy Birthday"
    HappyBirthday,
    //% block="Für Elise"
    FurElise,
    //% block="won"
    Won,
    //% block="lost"
    Lost,
    //% block="jump up"
    JumpUp,
    //% block="jump down"
    JumpDown,
    //% block="siren"
    Siren,
    //% block="alarm"
    Alarm
}

enum PlayMode {
    //% block="until done"
    UntilDone,
    //% block="in the background"
    Background,
    //% block="in a loop"
    Loop
}

/**
 * Play sounds on the buzzer of the board. It plays one sound at a time: a new one silences the last one.
 */
//% weight=97 color=#d83b01 icon="\uf001" block="Sound"
//% groups='["Notes", "Melodies", "Tempo and volume"]'
namespace music {
    let bpm = 120;
    let loudness = 100;
    let frequencyNow = 0;
    // The number of the last sound: a fiber that plays an older one has to stop.
    let turn = 0;

    function buzz(frequency: number): void {
        frequencyNow = frequency > 0 ? frequency : 0;
        _buzzer(frequencyNow, loudness);
    }

    /**
     * Play a sound for some time. The program goes on during the sound.
     * @param frequency how high the sound is, in hertz, eg: 440
     * @param ms how long it lasts, in milliseconds; 0 to play until the next sound, eg: 500
     */
    //% blockId=music_tone block="play $frequency Hz for $ms ms"
    //% frequency.min=20 frequency.max=20000 ms.shadow=timePicker
    //% help=music group="Notes" weight=100 blockGap=8
    export function tone(frequency: number, ms: number): void {
        const mine = ++turn;
        buzz(frequency);
        if (ms > 0)
            control.runInParallel(() => {
                pause(ms);
                if (mine === turn) buzz(0);
            });
    }

    /**
     * Play a note, and wait until it is done.
     * @param frequency the note, or how high the sound is in hertz, eg: Note.C
     * @param ms how long it lasts, in milliseconds, eg: 500
     */
    //% blockId=music_play_note block="play note $frequency for $ms"
    //% frequency.shadow=device_note ms.shadow=device_beat
    //% help=music group="Notes" weight=95 blockGap=8
    export function playTone(frequency: number, ms: number): void {
        note(++turn, frequency, control.millis() + ms, ms);
    }

    /**
     * Play a note until the next sound.
     * @param frequency the note, or how high the sound is in hertz, eg: Note.C
     */
    //% blockId=music_ring block="play note $frequency without end"
    //% frequency.shadow=device_note
    //% help=music group="Notes" weight=90 blockGap=8
    export function ringTone(frequency: number): void {
        tone(frequency, 0);
    }

    /**
     * Make no sound for some time.
     * @param ms how long it lasts, in milliseconds, eg: 500
     */
    //% blockId=music_rest block="silence for $ms"
    //% ms.shadow=device_beat
    //% help=music group="Notes" weight=85 blockGap=8
    export function rest(ms: number): void {
        playTone(0, ms);
    }

    /**
     * Stop the sound.
     */
    //% blockId=music_stop_all_sounds block="stop the sound"
    //% help=music group="Notes" weight=80
    export function stopAllSounds(): void {
        ++turn;
        buzz(0);
    }

    /**
     * True while the board plays a sound.
     */
    //% blockId=music_is_playing block="a sound is playing"
    //% help=music group="Notes" weight=75 blockGap=8
    export function isPlaying(): boolean {
        return frequencyNow > 0;
    }

    /**
     * The frequency of a note, in hertz.
     * @param name the note, eg: Note.C
     */
    //% blockId=device_note block="$name"
    //% shim=TD_ID
    //% color="#FFFFFF" colorSecondary="#FFFFFF" colorTertiary="#D83B01"
    //% name.fieldEditor="note" name.defl="262"
    //% name.fieldOptions.decompileLiterals=true
    //% useEnumVal=1
    //% help=music group="Notes" weight=70
    export function noteFrequency(name: Note): number {
        return name;
    }

    /**
     * Play a melody of eight notes. Each one lasts a beat.
     * @param melody the notes
     * @param tempo the number of beats per minute, eg: 120
     * @param mode wait for the end of the melody, or go on
     */
    //% blockId=music_play_melody block="play melody $melody at tempo $tempo bpm||$mode"
    //% melody.shadow=melody_editor tempo.min=40 tempo.max=500 tempo.defl=120
    //% inlineInputMode=inline
    //% help=music group="Melodies" weight=100 blockGap=8
    export function playMelody(melody: string, tempo: number, mode?: PlayMode): void {
        // The editor writes the octave of the high C only: the other notes are in the middle one.
        play(
            melody
                .split(" ")
                .filter(word => !!word)
                .map(word => (word.length > 1 || word === "-" ? word : word + "4") + ":4")
                .join(" "),
            mode,
            tempo
        );
    }

    /**
     * Play a tune.
     * @param tune the tune
     * @param mode wait for the end of the tune, or go on
     */
    //% blockId=music_play_tune block="play tune $tune||$mode"
    //% help=music group="Melodies" weight=95 blockGap=8
    export function playTune(tune: Tune, mode?: PlayMode): void {
        play(notes(tune), mode, 0);
    }

    /**
     * Play the notes of a text, as C4:4 D E:2 R G5. After the letter of the note, the octave and the length
     * in quarters of a beat are kept for the next notes when they are not written. R is a silence.
     * @param notes the notes, eg: "C4:4 E G C5:8"
     * @param mode wait for the end of the notes, or go on
     */
    //% blockId=music_play_notes block="play notes $notes||$mode"
    //% notes.shadow=text notes.defl="C4:4 E G C5:8"
    //% help=music group="Melodies" weight=90
    export function playNotes(notes: string, mode?: PlayMode): void {
        play(notes, mode, 0);
    }

    /**
     * Draw a melody.
     */
    //% blockId=melody_editor block="$melody" blockHidden=true
    //% duplicateShadowOnDrag
    //% melody.fieldEditor="melody" melody.defl="C D E F G A B C5 "
    //% melody.fieldOptions.decompileLiterals=true
    //% melody.fieldOptions.decompileIndirectFixedInstances="true"
    //% melody.fieldOptions.decompileArgumentAsString="true"
    //% shim=TD_ID
    export function melodyEditor(melody: string): string {
        return melody;
    }

    /**
     * Choose the number of beats per minute.
     * @param value the beats per minute, eg: 120
     */
    //% blockId=device_set_tempo block="set tempo to $value bpm"
    //% value.min=40 value.max=500
    //% help=music group="Tempo and volume" weight=100 blockGap=8
    export function setTempo(value: number): void {
        if (value > 0) bpm = value;
    }

    /**
     * Go faster, or slower with a negative number.
     * @param value the beats per minute to add, eg: 20
     */
    //% blockId=device_change_tempo block="change tempo by $value bpm"
    //% help=music group="Tempo and volume" weight=95 blockGap=8
    export function changeTempoBy(value: number): void {
        setTempo(bpm + value);
    }

    /**
     * Choose how loud the buzzer is.
     * @param volume from 0, silent, to 100, eg: 50
     */
    //% blockId=music_set_volume block="set volume to $volume \\%"
    //% volume.min=0 volume.max=100
    //% help=music group="Tempo and volume" weight=90 blockGap=8
    export function setVolume(volume: number): void {
        loudness = Math.max(0, Math.min(100, volume));
        buzz(frequencyNow);
    }

    /**
     * The number of beats per minute.
     */
    //% blockId=device_tempo block="tempo (bpm)"
    //% help=music group="Tempo and volume" weight=85 blockGap=8
    export function tempo(): number {
        return bpm;
    }

    /**
     * How long a part of a beat lasts, in milliseconds.
     * @param fraction the part of a beat, eg: BeatFraction.Whole
     */
    //% blockId=device_beat block="$fraction beat"
    //% help=music group="Tempo and volume" weight=80
    export function beat(fraction?: BeatFraction): number {
        const whole = 60000 / bpm;
        if (fraction === BeatFraction.Double) return Math.round(whole * 2);
        if (fraction === BeatFraction.Breve) return Math.round(whole * 4);
        return Math.round(whole / (fraction || 1));
    }

    // Play until the time `end`. A short silence comes after, to hear two notes when they are the same.
    function note(mine: number, frequency: number, end: number, ms: number): void {
        const gap = Math.min(20, ms / 4);
        buzz(frequency);
        pause(Math.max(0, end - gap - control.millis()));
        if (mine === turn) buzz(0);
        pause(Math.max(0, end - control.millis()));
    }

    // `speed` in beats per minute, or 0 to follow the tempo of the program.
    function play(text: string, mode: PlayMode, speed: number): void {
        const mine = ++turn;
        const words = text.split(" ").filter(word => !!word);
        if (!words.length) {
            buzz(0);
            return;
        }
        const run = () => {
            // The end of each note counts from the start, for a tempo that does not drift.
            let end = control.millis();
            do {
                let octave = 4;
                let length = 4;
                for (const word of words) {
                    if (mine !== turn) return;
                    const colon = word.indexOf(":");
                    const name = colon < 0 ? word : word.substr(0, colon);
                    if (colon >= 0) length = Math.max(1, parseInt(word.substr(colon + 1)) || 1);
                    const letter = "C D EF G A B".indexOf(name.charAt(0).toUpperCase());
                    let place = 1;
                    let half = 0;
                    if (name.charAt(1) === "#") half = 1;
                    else if (name.charAt(1) === "b") half = -1;
                    if (half) place++;
                    if (name.length > place) octave = parseInt(name.substr(place)) || 0;
                    const ms = (length * 15000) / (speed > 0 ? speed : bpm);
                    end += ms;
                    note(mine, letter < 0 ? 0 : pitch(octave * 12 + letter + half), end, ms);
                }
            } while (mode === PlayMode.Loop);
        };
        if (mode === PlayMode.Background || mode === PlayMode.Loop) control.runInParallel(run);
        else run();
    }

    // The frequency of a note, counted in half tones from C0. A4 is the 57th.
    function pitch(halfTones: number): number {
        return Math.round(440 * Math.pow(2, (halfTones - 57) / 12));
    }

    // Tunes that belong to everyone.
    function notes(tune: Tune): string {
        switch (tune) {
            case Tune.Scale:
                return "C4:2 D E F G A B C5:4";
            case Tune.OdeToJoy:
                return "E4:4 E F G G F E D C C D E E:6 D:2 D:8 E:4 E F G G F E D C C D E D:6 C:2 C:8";
            case Tune.FrereJacques:
                return "C4:4 D E C C D E C E F G:8 E:4 F G:8 G:2 A G F E:4 C G:2 A G F E:4 C C G3 C4:8 C:4 G3 C4:8";
            case Tune.AuClairDeLaLune:
                return "C4:4 C C D E:8 D C:4 E D D C:16 C:4 C C D E:8 D C:4 E D D C:16";
            case Tune.Twinkle:
                return "C4:4 C G G A A G:8 F:4 F E E D D C:8 G:4 G F F E E D:8 G:4 G F F E E D:8 C:4 C G G A A G:8 F:4 F E E D D C:8";
            case Tune.HappyBirthday:
                return "C4:3 C:1 D:4 C F E:8 C:3 C:1 D:4 C G F:8 C:3 C:1 C5:4 A4 F E D Bb:3 Bb:1 A:4 F G F:8";
            case Tune.FurElise:
                return "E5:2 D# E D# E B4 D5 C A4:4 R:2 C E A B:4 R:2 E G# B C5:4 R:2 E4 E5 D# E D# E B4 D5 C A4:4 R:2 C E A B:4 R:2 E C5 B4 A:8";
            case Tune.Won:
                return "G4:1 C5 E G:2 E:1 G:4";
            case Tune.Lost:
                return "E4:3 Eb D C#:8";
            case Tune.JumpUp:
                return "C5:1 D E F G";
            case Tune.JumpDown:
                return "G5:1 F E D C";
            case Tune.Siren:
                return "A4:4 D5 A4 D5 A4 D5";
            case Tune.Alarm:
                return "C6:1 R C R C R:3 C:1 R C R C R:3";
        }
        return "";
    }
}
