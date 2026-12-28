// In the order of the picture list: three rows, as on the screen.
enum ScreenPlace {
    //% block="top left" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0zLjggNi4waDYiIHN0cm9rZT0iI2ZmMCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4="
    TopLeft = 7,
    //% block="top" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik05LjAgNC41aDYiIHN0cm9rZT0iI2ZmMCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4="
    Top = 0,
    //% block="top right" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0xNC4yIDYuMGg2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+"
    TopRight = 1,
    //% block="left" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0yLjUgMTIuMGg2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+"
    Left = 6,
    //% block="center" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik05LjAgMTIuMGg2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+"
    Center = 8,
    //% block="right" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0xNS41IDEyLjBoNiIgc3Ryb2tlPSIjZmYwIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg=="
    Right = 2,
    //% block="bottom left" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0zLjggMTguMGg2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+"
    BottomLeft = 5,
    //% block="bottom" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik05LjAgMTkuNWg2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+"
    Bottom = 4,
    //% block="bottom right" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0Ij48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMiIvPjxwYXRoIGQ9Ik0xNC4yIDE4LjBoNiIgc3Ryb2tlPSIjZmYwIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg=="
    BottomRight = 3
}

enum ScreenFace {
    //% block="happy" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTEzNCAxMTZBNDYgNDYgMCAwIDEgMjI0IDExNkwyMTAgMTE5QTMyIDMyIDAgMCAwIDE0OCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTE2OSAxNzBBNjIgNjIgMCAwIDEgNzEgMTcwTDgyIDE2MkE0OCA0OCAwIDAgMCAxNTggMTYyWiIgZmlsbD0iI2ZmMCIvPjwvc3ZnPg=="
    Happy,
    //% block="sad" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSA3NyA4NEw3MiA5N0EzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTE2MyA4NEE0NiA0NiAwIDAgMSAyMjQgMTE2TDIxMCAxMTlBMzIgMzIgMCAwIDAgMTY4IDk3WiIgZmlsbD0iI2ZmMCIvPjxwYXRoIGQ9Ik04MiAxODNBNjIgNjIgMCAwIDEgMTU4IDE4M0wxNTAgMTk0QTQ4IDQ4IDAgMCAwIDkwIDE5NFoiIGZpbGw9IiNmZjAiLz48L3N2Zz4="
    Sad,
    //% block="surprised" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PGNpcmNsZSBjeD0iNjEiIGN5PSIxMTIiIHI9IjI3IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48Y2lyY2xlIGN4PSIxNzkiIGN5PSIxMTIiIHI9IjI3IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48Y2lyY2xlIGN4PSIxMjAiIGN5PSIxODYiIHI9IjE1IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48L3N2Zz4="
    Surprised,
    //% block="sleeping" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTEwMSAxMTVBNDYgNDYgMCAwIDEgMjEgMTE1TDMzIDEwOEEzMiAzMiAwIDAgMCA4OSAxMDhaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTIxOSAxMTVBNDYgNDYgMCAwIDEgMTM5IDExNUwxNTEgMTA4QTMyIDMyIDAgMCAwIDIwNyAxMDhaIiBmaWxsPSIjZmYwIi8+PGNpcmNsZSBjeD0iMTIwIiBjeT0iMTgyIiByPSIxMCIgZmlsbD0iI2ZmMCIvPjwvc3ZnPg=="
    Sleeping,
    //% block="angry" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTU1IDgxQTQ2IDQ2IDAgMCAxIDEwNiAxMTZMOTIgMTE5QTMyIDMyIDAgMCAwIDU3IDk1WiIgZmlsbD0iI2ZmMCIvPjxwYXRoIGQ9Ik0xMzQgMTE2QTQ2IDQ2IDAgMCAxIDE4NSA4MUwxODMgOTVBMzIgMzIgMCAwIDAgMTQ4IDExOVoiIGZpbGw9IiNmZjAiLz48Y2lyY2xlIGN4PSI4MCIgY3k9IjE0MCIgcj0iMTEiIGZpbGw9IiNmZjAiLz48Y2lyY2xlIGN4PSIxNjAiIGN5PSIxNDAiIHI9IjExIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTgyIDE4M0E2MiA2MiAwIDAgMSAxNTggMTgzTDE1MCAxOTRBNDggNDggMCAwIDAgOTAgMTk0WiIgZmlsbD0iI2ZmMCIvPjwvc3ZnPg=="
    Angry,
    //% block="love" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PGNpcmNsZSBjeD0iNDUiIGN5PSIxMDYiIHI9IjE4IiBmaWxsPSIjZmYwIi8+PGNpcmNsZSBjeD0iNzciIGN5PSIxMDYiIHI9IjE4IiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTMzIDExOUE0MSA0MSAwIDAgMSA4OSAxMTlMNjEgMTQ4WiIgZmlsbD0iI2ZmMCIvPjxjaXJjbGUgY3g9IjE2MyIgY3k9IjEwNiIgcj0iMTgiIGZpbGw9IiNmZjAiLz48Y2lyY2xlIGN4PSIxOTUiIGN5PSIxMDYiIHI9IjE4IiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTE1MSAxMTlBNDEgNDEgMCAwIDEgMjA3IDExOUwxNzkgMTQ4WiIgZmlsbD0iI2ZmMCIvPjxwYXRoIGQ9Ik0xNjkgMTcwQTYyIDYyIDAgMCAxIDcxIDE3MEw4MiAxNjJBNDggNDggMCAwIDAgMTU4IDE2MloiIGZpbGw9IiNmZjAiLz48L3N2Zz4="
    Love,
    //% block="skull" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PGNpcmNsZSBjeD0iMTIwIiBjeT0iMTAyIiByPSI2NiIgZmlsbD0iI2ZmMCIvPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjE1MiIgcj0iNDIiIGZpbGw9IiNmZjAiLz48Y2lyY2xlIGN4PSI5MyIgY3k9IjEwNiIgcj0iMjAiIGZpbGw9IiMwMDAiLz48Y2lyY2xlIGN4PSIxNDciIGN5PSIxMDYiIHI9IjIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTEyOSAxNDJBMjAgMjAgMCAwIDEgMTExIDE0MkwxMjAgMTI0WiIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0xNDkgMTkxQTk0IDk0IDAgMCAxIDE0MyAxOTNMMTM3IDE3MEE3MCA3MCAwIDAgMCAxNDIgMTY5WiIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik0xMjMgMTk2QTk0IDk0IDAgMCAxIDExNyAxOTZMMTE4IDE3MkE3MCA3MCAwIDAgMCAxMjIgMTcyWiIgZmlsbD0iIzAwMCIvPjxwYXRoIGQ9Ik05NyAxOTNBOTQgOTQgMCAwIDEgOTEgMTkxTDk4IDE2OUE3MCA3MCAwIDAgMCAxMDMgMTcwWiIgZmlsbD0iIzAwMCIvPjwvc3ZnPg=="
    Skull,
    //% block="neutral" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTEzNCAxMTZBNDYgNDYgMCAwIDEgMjI0IDExNkwyMTAgMTE5QTMyIDMyIDAgMCAwIDE0OCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTg0IDE3N0wxNTYgMTc3IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48L3N2Zz4="
    Neutral,
    //% block="wink" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTIxOSA5N0E0NiA0NiAwIDAgMSAxMzkgOTdMMTUxIDkwQTMyIDMyIDAgMCAwIDIwNyA5MFoiIGZpbGw9IiNmZjAiLz48cGF0aCBkPSJNMTY5IDE3MEE2MiA2MiAwIDAgMSA3MSAxNzBMODIgMTYyQTQ4IDQ4IDAgMCAwIDE1OCAxNjJaIiBmaWxsPSIjZmYwIi8+PC9zdmc+"
    Wink,
    //% block="joy" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTEzNCAxMTZBNDYgNDYgMCAwIDEgMjI0IDExNkwyMTAgMTE5QTMyIDMyIDAgMCAwIDE0OCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTE2NiAxNTBBNDYgNDYgMCAwIDEgNzQgMTUwTDEyMCAxNTBaIiBmaWxsPSIjZmYwIi8+PC9zdmc+"
    Joy,
    //% block="silly" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTEzNCAxMTZBNDYgNDYgMCAwIDEgMjI0IDExNkwyMTAgMTE5QTMyIDMyIDAgMCAwIDE0OCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTc4IDE2NUwxNjIgMTY1IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48cGF0aCBkPSJNMTYxIDE3MUEyMyAyMyAwIDAgMSAxMTUgMTcxTDEzOCAxNzFaIiBmaWxsPSIjZmYwIi8+PC9zdmc+"
    Silly,
    //% block="confused" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE2IDExNkE0NiA0NiAwIDAgMSAxMDYgMTE2TDkyIDExOUEzMiAzMiAwIDAgMCAzMCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTEzNCAxMTZBNDYgNDYgMCAwIDEgMjI0IDExNkwyMTAgMTE5QTMyIDMyIDAgMCAwIDE0OCAxMTlaIiBmaWxsPSIjZmYwIi8+PHBhdGggZD0iTTg2IDE4OEwxNTQgMTY2IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48L3N2Zz4="
    Confused,
    //% block="cool" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTE4IDEwMEwyMjIgMTAwIiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMTQiLz48cGF0aCBkPSJNMTAxIDEwNEE0MCA0MCAwIDAgMSAyMSAxMDRMNjEgMTA0WiIgZmlsbD0iI2ZmMCIvPjxwYXRoIGQ9Ik0yMTkgMTA0QTQwIDQwIDAgMCAxIDEzOSAxMDRMMTc5IDEwNFoiIGZpbGw9IiNmZjAiLz48cGF0aCBkPSJNMTYwIDE3OUE2MiA2MiAwIDAgMSA4MCAxNzlMODkgMTY5QTQ4IDQ4IDAgMCAwIDE1MSAxNjlaIiBmaWxsPSIjZmYwIi8+PC9zdmc+"
    Cool,
    //% block="yes" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTcwIDEyNEwxMDQgMTU4IiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMjAiLz48cGF0aCBkPSJNMTA0IDE1OEwxNzYgODIiIHN0cm9rZT0iI2ZmMCIgc3Ryb2tlLXdpZHRoPSIyMCIvPjxjaXJjbGUgY3g9IjEwNCIgY3k9IjE1OCIgcj0iMTAiIGZpbGw9IiNmZjAiLz48L3N2Zz4="
    Yes,
    //% block="no" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PHBhdGggZD0iTTc4IDc4TDE2MiAxNjIiIHN0cm9rZT0iI2ZmMCIgc3Ryb2tlLXdpZHRoPSIyMCIvPjxwYXRoIGQ9Ik0xNjIgNzhMNzggMTYyIiBzdHJva2U9IiNmZjAiIHN0cm9rZS13aWR0aD0iMjAiLz48L3N2Zz4="
    No,
    //% block="heart" iconURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0MCAyNDAiPjxjaXJjbGUgY3g9IjEyMCIgY3k9IjEyMCIgcj0iMTIwIiBmaWxsPSIjMDAwIi8+PGNpcmNsZSBjeD0iOTAiIGN5PSIxMDAiIHI9IjM0IiBmaWxsPSIjZmYwIi8+PGNpcmNsZSBjeD0iMTUwIiBjeT0iMTAwIiByPSIzNCIgZmlsbD0iI2ZmMCIvPjxwYXRoIGQ9Ik02NCAxMjFBODcgODcgMCAwIDEgMTc2IDEyMUwxMjAgMTg4WiIgZmlsbD0iI2ZmMCIvPjwvc3ZnPg=="
    Heart
}

enum ScreenSize {
    //% block="big"
    Big,
    //% block="small"
    Small
}

enum ScreenUnit {
    //% block="grid of 128"
    Grid,
    //% block="pixels"
    Pixels
}

enum ScreenShape {
    //% block="outline"
    Outline,
    //% block="filled"
    Filled
}

enum ScreenInfo {
    //% block="width"
    Width,
    //% block="height"
    Height,
    //% block="x of the center"
    CenterX,
    //% block="y of the center"
    CenterY,
    //% block="radius"
    Radius,
    //% block="letters per line"
    Letters
}

/**
 * Write and draw on the screen of the board. The drawings show by themselves when the program pauses.
 */
//% weight=98 color=#0e8c8c icon="\uf26c" block="Screen"
//% groups='["Screen", "Faces", "Text", "Widgets", "Shapes", "Colors and sizes"]'
namespace screen {
    // The numbers of ScreenOp in screenops.h.
    const enum Op {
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
        ToPixels = 25
    }

    const WHITE = 0xffffff;
    const LIGHT = 0xbbbbbb;
    const GRAY = 0x999999;
    const DARK = 0x666666;
    const YELLOW = 0xffff00;

    let started = false;

    function run(op: Op, numbers: number[], s?: string, t?: string): number {
        begin();
        return _run(op, numbers, s || "", t || "");
    }

    function begin() {
        if (!started) {
            _begin();
            started = true;
        }
    }

    // A default value for a colour that the block does not show: black is a colour too.
    function or(color: number, usual: number): number {
        return color === undefined ? usual : color;
    }

    // Without a place, the compiler gives NaN: it reads `place.defl`, a name, as a number.
    function placeOr(place: ScreenPlace): ScreenPlace {
        return place === undefined || isNaN(place) ? ScreenPlace.Center : place;
    }

    /**
     * Erase the screen.
     */
    //% blockId=screen_clear block="clear the screen"
    //% help=screen group="Screen" weight=100 blockGap=8
    export function clear(): void {
        run(Op.Clear, [0]);
    }

    /**
     * Give one color to the whole screen.
     * @param color the color
     */
    //% blockId=screen_fill block="fill the screen with $color"
    //% color.shadow=screen_color
    //% help=screen group="Screen" weight=95 blockGap=8
    export function fill(color: number): void {
        run(Op.Clear, [color]);
    }

    /**
     * Show the drawings now, without waiting for the program to pause.
     */
    //% blockId=screen_show block="refresh the screen now"
    //% help=screen group="Screen" weight=90 advanced=true
    export function show(): void {
        begin();
        _show();
    }

    /**
     * Write a title at the top of the screen.
     * @param text the title
     */
    //% blockId=screen_title block="show title $text||color $color"
    //% text.shadow=text text.defl="STeaMi" color.shadow=screen_color
    //% help=screen group="Text" weight=100 blockGap=8
    export function title(text: string, color?: number): void {
        run(Op.Title, [or(color, GRAY)], text);
    }

    /**
     * Write one or more lines at the bottom of the screen. A line feed starts the next line.
     * @param text the lines
     */
    //% blockId=screen_subtitle block="show subtitle $text||color $color"
    //% text.shadow=text text.defl="Hello" color.shadow=screen_color
    //% help=screen group="Text" weight=95 blockGap=8
    export function subtitle(text: string, color?: number): void {
        run(Op.Subtitle, [or(color, DARK)], text);
    }

    /**
     * Write a text at a place of the screen.
     * @param text the text
     * @param place where to write
     * @param size how many times bigger, eg: 1
     */
    //% place.fieldEditor="screenplace" place.fieldOptions.columns="3"
    //% place.fieldOptions.width="240" place.fieldOptions.maxRows="3" place.defl=ScreenPlace.Center
    //% blockId=screen_text block="show text $text||at the $place size $size color $color"
    //% text.shadow=text text.defl="Hello" size.min=1 size.max=4 size.defl=1 color.shadow=screen_color
    //% expandableArgumentMode="toggle" inlineInputMode=inline
    //% help=screen group="Text" weight=90 blockGap=8
    export function text(text: string, place?: ScreenPlace, size?: number, color?: number): void {
        run(Op.Text, [or(color, WHITE), placeOr(place), size || 1], text);
    }

    /**
     * Write a text from a point of the screen, its top left corner.
     * @param text the text
     * @param x from left to right, eg: 30
     * @param y from top to bottom, eg: 60
     * @param size how many times bigger, eg: 1
     */
    //% blockId=screen_text_at block="show text $text at x $x y $y||size $size color $color unit $unit"
    //% text.shadow=text text.defl="Hello" size.min=1 size.max=4 size.defl=1 color.shadow=screen_color
    //% expandableArgumentMode="toggle" inlineInputMode=inline
    //% help=screen group="Text" weight=85 blockGap=8
    export function textAt(text: string, x: number, y: number, size?: number, color?: number, unit?: ScreenUnit): void {
        run(Op.TextAt, [or(color, WHITE), x, y, size || 1, unit || 0], text);
    }

    /**
     * Move a text from right to left across the screen, and wait for the end.
     * @param text the text
     * @param ms the pause between two steps, in milliseconds, eg: 80
     */
    //% blockId=screen_scroll block="scroll text $text||pause $ms ms color $color"
    //% text.shadow=text text.defl="Hello" ms.defl=80 color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Text" weight=80
    export function scroll(text: string, ms?: number, color?: number): void {
        begin();
        _scroll(text, ms === undefined ? 80 : ms, or(color, WHITE));
    }

    /**
     * Show a number, with its unit and its name.
     * @param value the number
     * @param unit the unit, under the number, eg: "°C"
     * @param name the name, over the number
     * @param place where to write
     */
    //% place.fieldEditor="screenplace" place.fieldOptions.columns="3"
    //% place.fieldOptions.width="240" place.fieldOptions.maxRows="3" place.defl=ScreenPlace.Center
    //% blockId=screen_value block="`pictures.value` show value $value||unit $unit name $name at the $place color $color"
    //% unit.shadow=text name.shadow=text color.shadow=screen_color
    //% expandableArgumentMode="toggle" inlineInputMode=inline
    //% help=screen group="Widgets" weight=100 blockGap=8
    export function value(value: number, unit?: string, name?: string, place?: ScreenPlace, color?: number): void {
        run(Op.Value, [or(color, WHITE), value, placeOr(place)], unit, name);
    }

    /**
     * Show a number as a dial around the screen.
     * @param value the number
     * @param min the number at the start of the dial, eg: 0
     * @param max the number at the end of the dial, eg: 100
     * @param thickness the thickness of the dial, on the grid of 128
     */
    //% blockId=screen_gauge block="`pictures.gauge` show gauge $value from $min to $max||color $color thickness $thickness"
    //% max.defl=100 color.shadow=screen_color thickness.min=1 thickness.max=30 thickness.defl=8
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=95 blockGap=8
    export function gauge(value: number, min: number, max: number, color?: number, thickness?: number): void {
        run(Op.Gauge, [or(color, LIGHT), value, min, max, thickness || 0]);
    }

    /**
     * Show a number as a bar.
     * @param value the number
     * @param max the number of a full bar, eg: 100
     * @param down how much lower to draw the bar, eg: 0
     */
    //% blockId=screen_bar block="`pictures.bar` show bar $value up to $max||lower by $down color $color"
    //% max.defl=100 color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=90 blockGap=8
    export function bar(value: number, max: number, down?: number, color?: number): void {
        run(Op.Bar, [or(color, LIGHT), value, max, down || 0]);
    }

    /**
     * Draw the curve of a list of numbers.
     * @param values the numbers, the oldest first
     * @param min the number at the bottom, eg: 0
     * @param max the number at the top, eg: 100
     */
    //% blockId=screen_graph block="`pictures.graph` show graph of $values from $min to $max||color $color"
    //% values.shadow=lists_create_with values.defl=math_number max.defl=100 color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=85 blockGap=8
    export function graph(values: number[], min: number, max: number, color?: number): void {
        run(Op.Graph, [or(color, LIGHT), min, max].concat(values));
    }

    // As many points as the graph shows well.
    const HISTORY = 60;
    let history: number[] = [];

    /**
     * Add a number at the right of a curve, and show the curve of the last 60 numbers.
     * @param value the new number
     * @param min the number at the bottom, eg: 0
     * @param max the number at the top, eg: 100
     */
    //% blockId=screen_add_to_graph block="`pictures.graph` add $value to the graph from $min to $max||color $color"
    //% max.defl=100 color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=87 blockGap=8
    export function addToGraph(value: number, min: number, max: number, color?: number): void {
        history.push(value);
        if (history.length > HISTORY) history.shift();
        graph(history, min, max, color);
    }

    /**
     * Forget the numbers of the curve, to start another one.
     */
    //% blockId=screen_clear_graph block="empty the graph"
    //% help=screen group="Widgets" weight=86 blockGap=8
    export function clearGraph(): void {
        history = [];
    }

    /**
     * Show a list of texts with one of them selected.
     * @param items the texts
     * @param selected the number of the selected text, 0 for the first one, eg: 0
     */
    //% blockId=screen_menu block="`pictures.menu` show menu $items selected $selected||color $color"
    //% items.shadow=lists_create_with items.defl=text color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=80 blockGap=8
    export function menu(items: string[], selected: number, color?: number): void {
        if (items.length) run(Op.Menu, [or(color, WHITE), selected], items.join("\n"));
    }

    /**
     * Show a compass.
     * @param heading the direction, in degrees from the north, eg: 45
     */
    //% blockId=screen_compass block="`pictures.compass` show compass $heading °||color $color"
    //% color.shadow=screen_color
    //% help=screen group="Widgets" weight=75 blockGap=8
    export function compass(heading: number, color?: number): void {
        run(Op.Compass, [or(color, LIGHT), heading]);
    }

    /**
     * Show a watch with hands.
     * @param hours the hours, eg: 10
     * @param minutes the minutes, eg: 30
     * @param seconds the seconds, eg: 15
     */
    //% blockId=screen_watch block="`pictures.watch` show watch $hours h $minutes min $seconds s||color $color"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Widgets" weight=70 blockGap=8
    export function watch(hours: number, minutes: number, seconds: number, color?: number): void {
        run(Op.Watch, [or(color, LIGHT), hours, minutes, seconds]);
    }

    /**
     * Choose how many decimals the values show. Without this block, a whole number shows none and the
     * others show one.
     * @param count the number of decimals, eg: 1
     */
    //% blockId=screen_decimals block="show values with $count decimals"
    //% count.min=0 count.max=4 count.defl=1
    //% help=screen group="Widgets" weight=65
    export function setDecimals(count: number): void {
        run(Op.Decimals, [0, count]);
    }

    /**
     * Show a face.
     * @param face the face
     * @param size the whole screen, or a part of it that leaves room for texts
     */
    //% blockId=screen_face block="show face $face||$size color $color"
    //% face.fieldEditor="imagedropdown" face.fieldOptions.columns="4"
    //% face.fieldOptions.width="320" face.fieldOptions.maxRows="4"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Faces" weight=100 blockGap=8
    export function face(face: ScreenFace, size?: ScreenSize, color?: number): void {
        run(Op.Face, [or(color, YELLOW), face, size || 0]);
    }

    /**
     * A face, to keep in a variable or to give to a function.
     * @param face the face
     */
    //% blockId=screen_face_value block="face $face"
    //% face.fieldEditor="imagedropdown" face.fieldOptions.columns="4"
    //% face.fieldOptions.width="320" face.fieldOptions.maxRows="4"
    //% help=screen group="Faces" weight=60 blockGap=8 advanced=true
    export function faceValue(face: ScreenFace): number {
        return face;
    }

    /**
     * Show a face that a variable holds.
     * @param face the face
     * @param size the whole screen, or a part of it that leaves room for texts
     */
    //% blockId=screen_show_face block="show the chosen face $face||$size color $color"
    //% face.shadow=screen_face_value color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Faces" weight=55 advanced=true
    export function showFace(face: number, size?: ScreenSize, color?: number): void {
        run(Op.Face, [or(color, YELLOW), face, size || 0]);
    }

    /**
     * Light a point of the screen.
     * @param x from left to right, eg: 64
     * @param y from top to bottom, eg: 64
     */
    //% blockId=screen_pixel block="draw point x $x y $y color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=100 blockGap=8
    export function pixel(x: number, y: number, color: number, unit?: ScreenUnit): void {
        run(Op.Pixel, [color, x, y, unit || 0]);
    }

    /**
     * Draw a line between two points.
     * @param x1 the first point, eg: 30
     * @param y1 the first point, eg: 30
     * @param x2 the second point, eg: 98
     * @param y2 the second point, eg: 98
     */
    //% blockId=screen_line block="draw line x $x1 y $y1 to x $x2 y $y2 color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=95 blockGap=8
    export function line(x1: number, y1: number, x2: number, y2: number, color: number, unit?: ScreenUnit): void {
        run(Op.Line, [color, x1, y1, x2, y2, unit || 0]);
    }

    /**
     * Draw a circle.
     * @param x the center, eg: 64
     * @param y the center, eg: 64
     * @param radius the radius, eg: 30
     */
    //% blockId=screen_circle block="draw circle $shape center x $x y $y radius $radius color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=90 blockGap=8
    export function circle(shape: ScreenShape, x: number, y: number, radius: number, color: number, unit?: ScreenUnit): void {
        run(Op.Circle, [color, x, y, radius, shape, unit || 0]);
    }

    /**
     * Draw a rectangle.
     * @param x its top left corner, eg: 34
     * @param y its top left corner, eg: 44
     * @param width the width, eg: 60
     * @param height the height, eg: 40
     */
    //% blockId=screen_rectangle block="draw rectangle $shape x $x y $y width $width height $height color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=85 blockGap=8
    export function rectangle(shape: ScreenShape, x: number, y: number, width: number, height: number, color: number, unit?: ScreenUnit): void {
        run(Op.Rectangle, [color, x, y, width, height, shape, unit || 0]);
    }

    /**
     * Draw a triangle.
     * @param x1 the first corner, eg: 64
     * @param y1 the first corner, eg: 34
     * @param x2 the second corner, eg: 34
     * @param y2 the second corner, eg: 84
     * @param x3 the third corner, eg: 94
     * @param y3 the third corner, eg: 84
     */
    //% blockId=screen_triangle block="draw triangle $shape x $x1 y $y1 x $x2 y $y2 x $x3 y $y3 color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=80 blockGap=8
    export function triangle(shape: ScreenShape, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: number, unit?: ScreenUnit): void {
        run(Op.Triangle, [color, x1, y1, x2, y2, x3, y3, shape, unit || 0]);
    }

    /**
     * Draw a part of a circle.
     * @param x the center, eg: 64
     * @param y the center, eg: 64
     * @param radius the radius, eg: 40
     * @param start where it starts, in degrees, eg: 0
     * @param angle how far it goes, in degrees, eg: 90
     * @param thickness the thickness, eg: 4
     */
    //% blockId=screen_arc block="draw arc center x $x y $y radius $radius from $start ° over $angle ° thickness $thickness color $color||unit $unit"
    //% color.shadow=screen_color
    //% inlineInputMode=inline
    //% help=screen group="Shapes" weight=75
    export function arc(x: number, y: number, radius: number, start: number, angle: number, thickness: number, color: number, unit?: ScreenUnit): void {
        run(Op.Arc, [color, x, y, radius, start, angle, thickness, unit || 0]);
    }

    /**
     * A color to choose in a palette.
     */
    //% blockId=screen_color block="$color" shim=TD_ID
    //% color.fieldEditor="colornumber" color.defl=0xffffff
    //% color.fieldOptions.decompileLiterals=true color.fieldOptions.onParentBlock=true
    //% color.fieldOptions.colours='["#ffffff","#bbbbbb","#666666","#000000","#ff0000","#ff8000","#ffff00","#00ff00","#00ffff","#007fff","#0000ff","#ff00ff"]'
    //% color.fieldOptions.columns=4 color.fieldOptions.className='rgbColorPicker'
    //% help=screen group="Colors and sizes" weight=100 blockGap=8
    export function color(color: number): number {
        return color;
    }

    /**
     * A color made of red, green and blue.
     * @param red from 0 to 255, eg: 255
     * @param green from 0 to 255, eg: 128
     * @param blue from 0 to 255, eg: 0
     */
    //% blockId=screen_rgb block="color red $red green $green blue $blue"
    //% red.min=0 red.max=255 green.min=0 green.max=255 blue.min=0 blue.max=255
    //% inlineInputMode=inline
    //% help=screen group="Colors and sizes" weight=95 blockGap=8
    export function rgb(red: number, green: number, blue: number): number {
        const part = (x: number) => Math.max(0, Math.min(255, Math.round(x)));
        return part(red) * 65536 + part(green) * 256 + part(blue);
    }

    /**
     * A size of the screen, in pixels. The round screen has 240 x 240 pixels.
     * @param info the size
     */
    //% blockId=screen_info block="$info of the screen"
    //% help=screen group="Colors and sizes" weight=90 blockGap=8
    export function info(info: ScreenInfo): number {
        return run(Op.Info, [0, info]);
    }

    /**
     * The width of a text on the screen, in pixels.
     * @param text the text
     * @param size how many times bigger, eg: 1
     */
    //% blockId=screen_text_width block="width of text $text size $size"
    //% text.shadow=text text.defl="Hello" size.min=1 size.max=4
    //% help=screen group="Colors and sizes" weight=85 blockGap=8
    export function textWidth(text: string, size: number): number {
        return run(Op.TextWidth, [0, size], text);
    }

    /**
     * The height of a text on the screen, in pixels.
     * @param size how many times bigger, eg: 1
     */
    //% blockId=screen_text_height block="height of a text of size $size"
    //% size.min=1 size.max=4
    //% help=screen group="Colors and sizes" weight=80 blockGap=8
    export function textHeight(size: number): number {
        return run(Op.TextHeight, [0, size]);
    }

    /**
     * Change a length on the grid of 128 into pixels of this screen.
     * @param length the length, eg: 64
     */
    //% blockId=screen_to_pixels block="$length of the grid in pixels"
    //% help=screen group="Colors and sizes" weight=75
    export function toPixels(length: number): number {
        return run(Op.ToPixels, [0, length]);
    }
}
