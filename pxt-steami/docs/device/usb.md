# Transferring programs to your @boardname@

Try your program in the [simulator](/device/simulator) first. Then send it to the board: with a click from the editor, or as a file.

## With a click #webusb

Chrome and Edge, on a computer, can write the program on the board directly.

1. Connect the board to the computer with a USB cable.
2. Click the **...** button next to **Download**, then **Connect Device**.
3. In the window of the browser, choose **STeaMi CMSIS-DAP**, then **Connect**.
4. Click **Download**. The program starts on the board at the end of the download.

The browser remembers the board: next time, **Download** is enough.

Once the board is connected, **Show data Device** gives the text and the graphs that the program sends with the ``||console:console||`` blocks.

## As a file

With another browser, or if the board cannot be connected:

1. Click **Download** to save the program: its name ends with `.hex`.
2. Copy this file to the **STeaMi** drive, which appears when the board is plugged in.

The drive goes away then comes back: this is normal, the program is starting.

## Troubleshooting #troubleshoot

* **The board is not in the window of the browser.** Try another USB cable: some of them only charge.
* **The board may be in use by another application.** Close the other tabs and programs that use the board: the Python editor, the wiki, the Arduino IDE. Then try again.
* **The download fails.** Unplug the board, plug it back, then try again. When the download fails, the editor saves the program: copy the file to the **STeaMi** drive.
