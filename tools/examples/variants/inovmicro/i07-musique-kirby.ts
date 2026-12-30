// Written by hand from the program with this sum: ef79a8036447
let DO_5 = 523
let RE_5 = 587
let MI_5 = 659
let FA_5 = 698
let SOL_5 = 784
let LA_5 = 880
let SI_5 = 988
let CROCHE = 250
let NOIRE = 500
let partition = [[DO_5, CROCHE], [MI_5, CROCHE], [SOL_5, CROCHE], [MI_5, CROCHE], [DO_5, CROCHE], [MI_5, CROCHE], [SOL_5, NOIRE], [DO_5, CROCHE], [FA_5, CROCHE], [LA_5, CROCHE], [FA_5, CROCHE], [DO_5, CROCHE], [FA_5, CROCHE], [LA_5, NOIRE], [RE_5, CROCHE], [SOL_5, CROCHE], [SI_5, CROCHE], [SOL_5, CROCHE], [RE_5, CROCHE], [SOL_5, CROCHE], [SI_5, NOIRE]]
forever(function () {
    for (let note_ of partition) {
        music.playTone(note_[0], note_[1])
        pause(30)
    }
})
