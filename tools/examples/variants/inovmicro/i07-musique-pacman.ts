// Written by hand from the program with this sum: bb1db2a6e698
let SI_4 = 494
let DO_5 = 523
let RE_DIESE_5 = 622
let MI_5 = 659
let FA_DIESE_5 = 740
let SOL_5 = 784
let SI_5 = 988
let DO_6 = 1047
let CROCHE = 250
let NOIRE = 500
let partition = [[SI_4, CROCHE], [SI_5, CROCHE], [FA_DIESE_5, CROCHE], [RE_DIESE_5, CROCHE], [SI_5, CROCHE], [FA_DIESE_5, CROCHE], [RE_DIESE_5, NOIRE], [DO_5, CROCHE], [DO_6, CROCHE], [SOL_5, CROCHE], [MI_5, CROCHE], [DO_6, CROCHE], [SOL_5, CROCHE], [MI_5, NOIRE]]
forever(function () {
    for (let note_ of partition) {
        music.playTone(note_[0], note_[1])
        pause(30)
    }
})
