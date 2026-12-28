# Envoyer un programme à la carte

Essayer d'abord le programme dans le [simulateur](/device/simulator). L'envoyer ensuite à la carte : d'un clic depuis l'éditeur, ou comme un fichier.

## D'un clic #webusb

Chrome et Edge, sur un ordinateur, écrivent le programme directement sur la carte.

1. Brancher la carte à l'ordinateur avec un câble USB.
2. Ouvrir le menu **…**, à droite de **Télécharger**, et choisir **Connecter l'appareil**.
3. Suivre les étapes. Dans la fenêtre du navigateur, choisir **STeaMi CMSIS-DAP**, puis **Connexion**.
4. Cliquer sur **Télécharger**. Le programme démarre sur la carte à la fin du téléchargement.

Le navigateur se souvient de la carte : la fois suivante, **Télécharger** suffit.

Une fois la carte connectée, un second bouton **Afficher données** montre les textes et les courbes que le programme envoie avec les blocs ``||console:Données||``.

## Comme un fichier

Avec un autre navigateur, ou si la carte ne se connecte pas :

1. Cliquer sur **Télécharger** pour enregistrer le programme : son nom se termine par `.hex`.
2. Copier ce fichier sur le lecteur **STeaMi**, qui apparaît quand la carte est branchée.

Le lecteur disparaît puis revient : c'est normal, le programme démarre.

## En cas de problème #troubleshoot

* **La carte n'est pas dans la fenêtre du navigateur.** Essayer un autre câble USB : certains servent seulement à charger.
* **La carte est peut-être utilisée par une autre application.** Fermer les autres onglets et logiciels qui utilisent la carte : l'éditeur Python, le wiki, l'IDE Arduino. Recommencer ensuite.
* **Le téléchargement échoue.** Débrancher la carte, la rebrancher, puis recommencer. Quand le téléchargement échoue, l'éditeur enregistre le programme : copier le fichier sur le lecteur **STeaMi**.
