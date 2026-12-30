# Radio

### @description Échanger des messages entre cartes, sans câble.

Les cartes se parlent par radio, jusqu'à une dizaine de mètres.
Une STeaMi programmée en MicroPython ou en Arduino comprend les mêmes messages.

## Dans le simulateur

Un programme qui envoie et qui reçoit ouvre une seconde carte à son premier message. Elle a le même programme, et les deux cartes s'entendent.

Tant que la carte est seule, une ligne joue le rôle d'une autre carte : écrire `Hello`, `12` ou `x=12`, puis appuyer sur le bouton.

Pour deux programmes différents, ouvrir la [page à deux éditeurs](https://makecode.steami.cc/multi).

## Les messages

Toutes les cartes du même groupe reçoivent un message. Donner à chaque équipe son numéro, de 0 à 255.

```blocks
radio.setGroup(1)
buttons.onEvent(BoardButton.A, ButtonEvent.Pressed, function () {
    radio.sendText("Hello")
})
radio.onReceivedText(function (receivedText) {
    screen.clear()
    screen.title(receivedText)
})
```

Un envoi prend environ une demi-seconde, et la carte n'entend rien pendant ce temps : laisser une pause entre deux messages.

Un nombre voyage seul ou avec un nom. Une carte peut envoyer la température d'une autre pièce :

```blocks
radio.setGroup(1)
forever(function () {
    radio.sendValue("temp", sensors.temperature())
    pause(5000)
})
```

```blocks
radio.setGroup(1)
radio.onReceivedValue(function (name, value) {
    if (name == "temp") {
        screen.gauge(value, 0, 40)
    }
})
```

Un texte peut aussi avoir un nom, pour une question et sa réponse : ``||radio:envoyer par radio le texte question = ...||``.

## Les annonces

Une annonce se répète tout le temps, et les cartes proches lisent la dernière.
L'utiliser pour une valeur qui change souvent : personne n'attend, et le programme ne s'arrête pas.

```blocks
forever(function () {
    radio.announceNumber(sensors.soundLevel())
    pause(200)
})
```

``||radio:annoncer Porte = 1||`` annonce sous un nom choisi : une autre carte le lit avec ``||radio:nombre annoncé par Porte||``.

## Les cartes proches

``||radio:signal de||`` mesure la force du signal d'une autre carte : environ -40 dBm tout près, -90 dBm au loin.
De quoi jouer à « chaud ou froid ». ``||radio:nom de cette carte à la radio||`` donne le nom à chercher.

```blocks
forever(function () {
    screen.gauge(radio.signal("STeaMi-51A0"), -100, -30)
    pause(300)
})
```
