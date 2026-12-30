// Written by hand from the program with this sum: c787a07091d0
let SILENCE = 0
let SOL_4 = 392
let DO_5 = 523
let MI_5 = 659
let SOL_5 = 784
let CROCHE = 120
let NOIRE = 270
let partition = [[MI_5, CROCHE], [MI_5, CROCHE], [SILENCE, CROCHE], [MI_5, CROCHE], [SILENCE, CROCHE], [DO_5, CROCHE], [MI_5, CROCHE], [SILENCE, CROCHE], [SOL_5, NOIRE], [SILENCE, NOIRE], [SOL_4, NOIRE], [SILENCE, NOIRE]]
forever(function () {
    for (let note_ of partition) {
        music.playTone(note_[0], note_[1])
        pause(30)
    }
})
